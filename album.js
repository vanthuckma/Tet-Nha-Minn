'use strict';
/* Album kỷ niệm: ảnh gia đình thêm từ điện thoại, lưu trong IndexedDB trên máy (xem được khi offline). */
const AC=window.AlbumCore;
const albumDbName='tet-nha-minn-album-'+location.pathname.replace(/index\.html$/,'');
let albumDbPromise=null, albumItems=[], albumLoaded=false, albumBusy=false, albumUrls=[], albumViewIndex=-1, albumViewUrl=null, albumMigrated=false;

function openAlbumDB(){
    if(albumDbPromise)return albumDbPromise;
    albumDbPromise=new Promise((resolve,reject)=>{
        if(!('indexedDB'in window))return reject(Error('IndexedDB không có sẵn'));
        const req=indexedDB.open(albumDbName,1);
        req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'});
        req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();albumDbPromise=null};resolve(db)};
        req.onerror=()=>reject(req.error);
        req.onblocked=()=>reject(Error('Album đang mở ở tab khác'));
    });
    albumDbPromise.catch(()=>{albumDbPromise=null});
    return albumDbPromise;
}
async function albumTx(mode,operation){
    const db=await openAlbumDB();
    return new Promise((resolve,reject)=>{
        const tx=db.transaction('photos',mode);
        let req;
        try{req=operation(tx.objectStore('photos'))}catch(error){tx.abort();reject(error);return}
        tx.oncomplete=()=>resolve(req?.result);
        tx.onerror=()=>reject(tx.error||req?.error);
        tx.onabort=()=>reject(tx.error||Error('Không lưu được ảnh.'));
    });
}
async function albumAll(){return AC.sort(await albumTx('readonly',s=>s.getAll())||[])}

function albumScreen(){
    return head('Album kỷ niệm','Thêm ảnh từ điện thoại để lưu lại khoảnh khắc Tết của cả nhà. Ảnh lưu ngay trên máy và xem được cả khi không có mạng.')+
    `<section class="panel album-top">
        <div><h2>📷 Ảnh của nhà Minn</h2><p class="muted" id="album-usage">Đang mở album…</p></div>
        <label class="btn album-add" for="album-files">+ Thêm ảnh</label>
        <input id="album-files" class="album-file" type="file" accept="image/*" multiple>
        <p class="album-progress" id="album-progress" role="status" aria-live="polite"></p>
    </section>
    <section class="panel"><div id="album-grid" class="album-wall" aria-live="polite"><p class="muted">Đang tải ảnh…</p></div></section>
    <div class="notice album-note">Ảnh không gửi lên mạng, chỉ lưu trong app trên máy này (tối đa ${AC.MAX_PHOTOS} ảnh, mỗi ảnh được thu gọn còn khoảng 0,3 MB). Nếu xóa app khỏi màn hình chính hoặc xóa dữ liệu Safari thì ảnh trong app sẽ mất, nên hãy giữ ảnh gốc trong ứng dụng Ảnh. Bản sao lưu JSON không chứa ảnh.</div>`;
}
function albumRevoke(){albumUrls.forEach(u=>URL.revokeObjectURL(u));albumUrls=[]}
function albumThumbUrl(item){const u=URL.createObjectURL(item.thumb||item.blob);albumUrls.push(u);return u}
async function loadAlbum(){
    try{
        await albumMigrateLegacy();
        albumItems=await albumAll();albumLoaded=true;
    }catch(error){
        console.warn('Album:',error);
        const grid=document.querySelector('#album-grid');
        if(grid)grid.innerHTML='<p class="empty">Thiết bị này chưa cho phép lưu ảnh trong app. Trên iPhone, hãy mở app từ màn hình chính (không dùng chế độ riêng tư).</p>';
        return;
    }
    renderAlbumGrid();fillHomeAlbum();
}
function renderAlbumGrid(){
    const grid=document.querySelector('#album-grid');
    const usage=document.querySelector('#album-usage');
    if(usage){
        const bytes=albumItems.reduce((a,p)=>a+(p.blob?.size||0)+(p.thumb?.size||0),0);
        usage.textContent=albumItems.length?albumItems.length+' ảnh · '+AC.sizeLabel(bytes)+' trên máy':'Chưa có ảnh nào.';
    }
    if(!grid)return;
    albumRevoke();
    grid.innerHTML=albumItems.length?albumItems.map((p,i)=>`<button class="album-tile" data-action="album-open" data-id="${i}" aria-label="Xem ảnh ${i+1}${p.caption?': '+esc(p.caption):''}"><img src="${albumThumbUrl(p)}" alt="" loading="lazy"><span class="album-tile-cap">${p.caption?esc(p.caption):AC.dateLabel(p.takenAt)}</span></button>`).join('')
        :'<div class="album-empty"><span>🌸</span><p>Album đang chờ kỷ niệm đầu tiên.<br>Bấm “+ Thêm ảnh” để chọn ảnh từ điện thoại.</p></div>';
}
// Load an image file into a canvas-ready element (HEIC is converted by iOS when picked).
async function albumDecode(file){
    if('createImageBitmap'in window){try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch{}}
    const url=URL.createObjectURL(file);
    try{const img=new Image();img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
}
function albumCanvasBlob(src,w,h,max,quality){
    const size=AC.fit(w,h,max);
    const c=document.createElement('canvas');c.width=size.w;c.height=size.h;
    const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,size.w,size.h);
    return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve({blob:b,...size}):reject(Error('Không nén được ảnh')),'image/jpeg',quality));
}
async function albumAddFiles(files){
    if(albumBusy)return toast('Đang thêm ảnh, chờ một chút nhé.');
    const list=[...files];if(!list.length)return;
    albumBusy=true;
    const progress=document.querySelector('#album-progress');
    try{navigator.storage?.persist?.()}catch{}
    let added=0,skipped=0;
    try{
        if(!albumLoaded)albumItems=await albumAll();
        const n=AC.room(albumItems.length,list.length);
        if(n<list.length)toast('Album tối đa '+AC.MAX_PHOTOS+' ảnh, chỉ thêm được '+n+' ảnh.');
        for(let k=0;k<n;k++){
            const file=list[k];
            if(progress)progress.textContent='Đang thêm ảnh '+(k+1)+'/'+n+'…';
            if(AC.accept(file)){skipped++;continue}
            try{
                const src=await albumDecode(file);
                const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height;
                const full=await albumCanvasBlob(src,w,h,AC.FULL,.85);
                const thumb=await albumCanvasBlob(src,w,h,AC.THUMB,.78);
                src.close?.();
                const rec={...AC.makeRecord({takenAt:file.lastModified,w:full.w,h:full.h}),blob:full.blob,thumb:thumb.blob};
                await albumTx('readwrite',s=>s.put(rec));
                albumItems.push(rec);added++;
            }catch(error){console.warn('Album add:',error);skipped++;if(error?.name==='QuotaExceededError'){toast('Bộ nhớ máy đã đầy, không thêm được ảnh nữa.');break}}
        }
    }catch(error){console.warn(error);toast('Chưa mở được album trên máy này.')}
    finally{albumBusy=false}
    albumItems=AC.sort(albumItems);
    if(progress)progress.textContent=added?'Đã thêm '+added+' ảnh'+(skipped?', bỏ qua '+skipped+' tệp không đọc được':'')+'.':skipped?'Không đọc được ảnh đã chọn. Hãy thử ảnh khác.':'';
    if(added)toast('Đã lưu '+added+' ảnh vào Album kỷ niệm 📷');
    renderAlbumGrid();
}
// Ảnh cũ (tối đa 12 ảnh trong Góc gia đình, lưu ở LocalStorage) được chuyển sang album mới một lần.
async function albumMigrateLegacy(){
    if(albumMigrated||!Array.isArray(S.album)||!S.album.length){albumMigrated=true;return}
    albumMigrated=true;
    const now=Date.now();
    for(const [i,url] of S.album.entries()){
        try{
            const blob=await (await fetch(url)).blob();
            await albumTx('readwrite',s=>s.put({...AC.makeRecord({takenAt:now-i},now+i),blob,thumb:blob}));
        }catch(error){console.warn('Album migrate:',error);return}
    }
    save({...S,album:[]});
}
function albumOpen(i){
    const p=albumItems[i];if(!p)return;
    albumViewIndex=i;
    if(albumViewUrl)URL.revokeObjectURL(albumViewUrl);
    albumViewUrl=URL.createObjectURL(p.blob);
    modal('Album kỷ niệm',`<div class="album-viewer">
        <div class="album-stage" id="album-stage"><img src="${albumViewUrl}" alt="${esc(p.caption||'Ảnh kỷ niệm')}">
        ${albumItems.length>1?`<button class="album-nav prev" data-action="album-step" data-value="-1" aria-label="Ảnh trước">‹</button><button class="album-nav next" data-action="album-step" data-value="1" aria-label="Ảnh sau">›</button>`:''}</div>
        <div class="album-meta"><span>${i+1}/${albumItems.length}</span><span>${AC.dateLabel(p.takenAt)}</span></div>
        <div class="field"><label for="album-caption">Ghi chú kỷ niệm</label><input id="album-caption" maxlength="${AC.CAPTION}" value="${esc(p.caption||'')}" placeholder="Ví dụ: Gói bánh chưng ở nhà nội" autocomplete="off"></div>
        <div class="row album-actions">${btn('album-share','Lưu / chia sẻ','secondary small')}${btn('album-delete','Xóa ảnh','outline small danger')}</div>
    </div>`);
    const stage=document.querySelector('#album-stage');
    let x0=null;
    stage?.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
    stage?.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>45)albumStep(dx<0?1:-1)});
}
function albumStep(d){if(albumItems.length<2)return;albumSaveCaption();albumOpen((albumViewIndex+d+albumItems.length)%albumItems.length)}
async function albumSaveCaption(){
    const input=document.querySelector('#album-caption'),p=albumItems[albumViewIndex];
    if(!input||!p)return;
    const c=AC.caption(input.value);
    if(c===(p.caption||''))return;
    p.caption=c;
    try{await albumTx('readwrite',s=>s.put(p));renderAlbumGrid()}catch{toast('Chưa lưu được ghi chú.')}
}
async function albumAction(a,e){
    switch(a){
    case 'album-open':albumOpen(Number(e.dataset.id));break;
    case 'album-step':albumStep(Number(e.dataset.value)||1);break;
    case 'album-share':{
        const p=albumItems[albumViewIndex];if(!p)return;
        await albumSaveCaption();
        const name='TetNhaMinn-'+AC.dateLabel(p.takenAt).replace(/\//g,'-')+'-'+p.id.slice(-4)+'.jpg';
        const file=new File([p.blob],name,{type:'image/jpeg'});
        try{
            if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Tết Nhà Minn',text:p.caption||''});return}
        }catch(error){if(error?.name==='AbortError')return}
        download(p.blob,name);
        break;
    }
    case 'album-delete':{
        const p=albumItems[albumViewIndex];if(!p)return;
        if(!confirm('Xóa ảnh này khỏi album trong app? Ảnh gốc trong máy không bị ảnh hưởng.'))return;
        try{await albumTx('readwrite',s=>s.delete(p.id))}catch{return toast('Chưa xóa được ảnh.')}
        albumItems.splice(albumViewIndex,1);
        document.querySelector('#dialog')?.close();
        renderAlbumGrid();toast('Đã xóa ảnh');
        break;
    }
    case 'album-home':go('album');break;
    }
}
async function clearAlbum(){
    albumItems=[];albumRevoke();
    try{await albumTx('readwrite',s=>s.clear());return true}catch{return false}
}
// Dải ảnh mới nhất ở trang chủ.
function albumHomeCard(){return `<a class="album-home" href="#album"><div class="album-home-text"><b>📷 Album kỷ niệm</b><p id="album-home-count">Lưu lại khoảnh khắc Tết của cả nhà</p></div><div class="album-home-strip" id="album-home-strip"></div><span class="sv-home-go">→</span></a>`}
async function fillHomeAlbum(){
    const strip=document.querySelector('#album-home-strip');if(!strip)return;
    try{if(!albumLoaded){albumItems=await albumAll();albumLoaded=true}}catch{return}
    const count=document.querySelector('#album-home-count');
    if(count&&albumItems.length)count.textContent=albumItems.length+' ảnh kỷ niệm của cả nhà';
    if(route!=='home')return;
    albumRevoke();
    strip.innerHTML=albumItems.slice(0,4).map(p=>`<img src="${albumThumbUrl(p)}" alt="">`).join('');
}
document.addEventListener('change',e=>{
    if(e.target.id==='album-files'){const f=e.target.files;albumAddFiles(f).finally(()=>{e.target.value=''})}
    if(e.target.id==='album-caption')albumSaveCaption();
});
document.addEventListener('keydown',e=>{
    if(!document.querySelector('#dialog')?.open||albumViewIndex<0||!document.querySelector('.album-viewer'))return;
    if(e.target?.id==='album-caption'){if(e.key==='Enter'){e.preventDefault();albumSaveCaption();e.target.blur()}return}
    if(e.key==='ArrowRight')albumStep(1);
    if(e.key==='ArrowLeft')albumStep(-1);
});
