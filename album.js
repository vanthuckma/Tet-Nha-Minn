'use strict';
/* Album kỷ niệm: ảnh và video gia đình thêm từ điện thoại, lưu trong IndexedDB trên máy (xem được khi offline). */
const AC=window.AlbumCore;
const albumDbName='tet-nha-minn-album-'+location.pathname.replace(/index\.html$/,'');
let albumDbPromise=null, albumItems=[], albumLoaded=false, albumBusy=false, albumUrls=[], albumViewIndex=-1, albumViewUrl=null, albumMigrated=false, albumFilter='all', albumView=[], albumViewId=null, albumGroup=localStorage.getItem('tet-nha-minn-album-group')==='moment'?'moment':'day';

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
    return head('Album kỷ niệm','Lưu lại từng khoảnh khắc Tết ấm áp của cả nhà bằng ảnh và video. Mọi thứ nằm ngay trên máy và xem được cả khi không có mạng.')+
    `<section class="album-cover" id="album-cover"><div class="album-cover-text"><span class="eyebrow">Xuân Đinh Mùi 2027</span><h2>Tết của nhà ${esc((S.name||'Minn').replace(/^nhà\s+/i,''))}</h2><p id="album-usage">Đang mở album…</p></div></section>
    <section class="panel album-top">
        <div class="field album-moment-field"><label for="album-moment">Khoảnh khắc (tên nhóm ảnh)</label><input id="album-moment" maxlength="${AC.MOMENT}" list="album-moments" placeholder="Ví dụ: Đêm giao thừa" autocomplete="off"><datalist id="album-moments"></datalist></div>
        <label class="btn album-add" for="album-files">+ Thêm ảnh / video</label>
        <input id="album-files" class="album-file" type="file" accept="image/*,video/*" multiple>
        <p class="album-progress" id="album-progress" role="status" aria-live="polite"></p>
    </section>
    <section class="panel album-panel"><div class="album-controls">${tabs([['day','📅 Theo ngày'],['moment','🏷️ Theo khoảnh khắc']],albumGroup,'album-group')}${tabs([['all','Tất cả'],['photo','Ảnh'],['video','Video']],albumFilter,'album-filter')}</div><div id="album-grid" aria-live="polite"><p class="muted">Đang tải…</p></div></section>
    <div class="notice album-note">Ảnh và video không gửi lên mạng, chỉ lưu trong app trên máy này (tối đa ${AC.MAX_PHOTOS} mục; ảnh được thu gọn còn khoảng 0,3 MB, video giữ nguyên, tối đa 400 MB mỗi video). Đặt tên khoảnh khắc trước khi thêm để ảnh vào đúng nhóm; có thể đổi tên và viết ghi chú khi xem từng ảnh. Nếu xóa app khỏi màn hình chính hoặc xóa dữ liệu Safari thì album trong app sẽ mất, nên hãy giữ bản gốc trong ứng dụng Ảnh. Bản sao lưu JSON không chứa ảnh/video.</div>`;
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
function albumTile(p,k){
    const cap=(p.caption||'').split('\n')[0],isV=p.type==='video';
    return `<button class="album-tile${isV?' is-video':''}" data-action="album-open" data-id="${k}" aria-label="Xem ${isV?'video':'ảnh'} ${k+1}${cap?': '+esc(cap):''}"><span class="album-photo">${p.thumb||!isV?`<img src="${albumThumbUrl(p)}" alt="" loading="lazy">`:'<span class="album-video-ph">🎬</span>'}${isV?`<span class="album-play">▶${p.duration?' '+AC.durationLabel(p.duration):''}</span>`:''}</span><span class="album-tile-cap">${cap?esc(cap):albumGroup==='moment'?AC.dateLabel(p.takenAt):esc(p.moment||'')}</span></button>`;
}
function renderAlbumCover(){
    const cover=document.querySelector('#album-cover');if(!cover)return;
    const best=albumItems.find(p=>p.type!=='video')||albumItems.find(p=>p.thumb);
    if(best){const u=URL.createObjectURL(best.type!=='video'?best.blob:best.thumb);albumUrls.push(u);cover.style.setProperty('--cover',`url("${u}")`);cover.classList.add('has-photo')}
    else{cover.style.removeProperty('--cover');cover.classList.remove('has-photo')}
}
function renderAlbumGrid(){
    const grid=document.querySelector('#album-grid');
    const usage=document.querySelector('#album-usage');
    if(usage){
        const bytes=albumItems.reduce((n,p)=>n+(p.blob?.size||0)+(p.thumb?.size||0),0);
        const vids=albumItems.filter(p=>p.type==='video').length,photos=albumItems.length-vids;
        const moments=new Set(albumItems.map(p=>AC.moment(p.moment).toLowerCase()).filter(Boolean)).size;
        usage.textContent=albumItems.length?[photos?photos+' ảnh':'',vids?vids+' video':'',moments?moments+' khoảnh khắc':''].filter(Boolean).join(' · ')+' · '+AC.sizeLabel(bytes):'Album đang chờ kỷ niệm đầu tiên.';
    }
    const dl=document.querySelector('#album-moments');
    if(dl)dl.innerHTML=AC.momentNames(albumItems).map(n=>`<option value="${esc(n)}"></option>`).join('');
    if(!grid)return;
    albumRevoke();renderAlbumCover();
    albumView=albumItems.filter(p=>albumFilter==='all'||(albumFilter==='video')===(p.type==='video'));
    if(!albumView.length){
        grid.innerHTML=albumItems.length?'<p class="empty">Chưa có mục nào ở đây.</p>':'<div class="album-empty"><span>🌸</span><p>Album đang chờ kỷ niệm đầu tiên.<br>Đặt tên khoảnh khắc rồi bấm “+ Thêm ảnh / video”.</p></div>';
        return;
    }
    const groups=albumGroup==='moment'?AC.groupByMoment(albumView):AC.groupByDay(albumView);
    albumView=groups.flatMap(g=>g.items);
    if(albumViewId){const k=albumView.findIndex(x=>x.id===albumViewId);if(k>=0)albumViewIndex=k}
    let i=0;
    grid.innerHTML=groups.map(g=>{
        const icon=albumGroup==='moment'?AC.momentIcon(g.named?g.label:''):'🏮';
        const sub=albumGroup==='moment'?(()=>{const d=g.items.map(p=>p.takenAt);const a=AC.dateLabel(Math.min(...d)),b=AC.dateLabel(Math.max(...d));return a===b?a:a+' – '+b})():[...new Set(g.items.map(p=>AC.moment(p.moment)).filter(Boolean))].slice(0,3).join(' · ');
        return `<section class="album-group"><header class="album-day"><span class="album-day-icon">${icon}</span><div><b>${esc(g.label)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div><span class="album-day-count">${g.items.length}</span></header><div class="album-wall">${g.items.map(p=>albumTile(p,i++)).join('')}</div></section>`;
    }).join('');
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
// Khung hình đại diện cho video (giây thứ 1) và thời lượng. Không đọc được thì vẫn lưu video, chỉ thiếu ảnh nhỏ.
function albumVideoInfo(file){
    return new Promise(resolve=>{
        const url=URL.createObjectURL(file),v=document.createElement('video');
        let done=false;
        const finish=r=>{if(done)return;done=true;clearTimeout(timer);v.removeAttribute('src');v.load();URL.revokeObjectURL(url);resolve(r)};
        const timer=setTimeout(()=>finish({duration:v.duration||0,thumb:null}),8000);
        v.muted=true;v.playsInline=true;v.preload='auto';
        v.addEventListener('loadedmetadata',()=>{try{v.currentTime=Math.min(1,(v.duration||2)/2)}catch{finish({duration:v.duration||0,thumb:null})}});
        v.addEventListener('seeked',async()=>{
            try{const t=await albumCanvasBlob(v,v.videoWidth,v.videoHeight,AC.THUMB,.78);finish({duration:v.duration||0,thumb:t.blob,w:v.videoWidth,h:v.videoHeight})}
            catch{finish({duration:v.duration||0,thumb:null})}
        });
        v.addEventListener('error',()=>finish({duration:0,thumb:null}));
        v.src=url;
    });
}
async function albumRoomFor(bytes){
    try{const e=await navigator.storage?.estimate?.();if(e&&e.quota&&e.usage+bytes>e.quota*.92)return false}catch{}
    return true;
}
async function albumAddFiles(files){
    if(albumBusy)return toast('Đang thêm ảnh, chờ một chút nhé.');
    const list=[...files];if(!list.length)return;
    albumBusy=true;
    const progress=document.querySelector('#album-progress');
    try{navigator.storage?.persist?.()}catch{}
    let added=0,skipped=0;
    const batchMoment=AC.moment(document.querySelector('#album-moment')?.value);
    try{
        if(!albumLoaded)albumItems=await albumAll();
        const n=AC.room(albumItems.length,list.length);
        if(n<list.length)toast('Album tối đa '+AC.MAX_PHOTOS+' mục, chỉ thêm được '+n+' mục.');
        for(let k=0;k<n;k++){
            const file=list[k];
            if(progress)progress.textContent='Đang thêm '+(k+1)+'/'+n+'…';
            const problem=AC.accept(file);
            if(problem){skipped++;if(AC.isVideo(file))toast(file.name+': '+problem);continue}
            try{
                if(AC.isVideo(file)){
                    if(!(await albumRoomFor(file.size))){toast('Bộ nhớ dành cho app sắp đầy, không thêm được video “'+file.name+'”.');skipped++;continue}
                    if(progress)progress.textContent='Đang lưu video '+(k+1)+'/'+n+'…';
                    const info=await albumVideoInfo(file);
                    const rec={...AC.makeRecord({type:'video',moment:batchMoment,takenAt:file.lastModified,duration:info.duration,w:info.w,h:info.h}),blob:file.slice(0,file.size,file.type||'video/mp4'),thumb:info.thumb};
                    await albumTx('readwrite',st=>st.put(rec));
                    albumItems.push(rec);added++;continue;
                }
                const src=await albumDecode(file);
                const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height;
                const full=await albumCanvasBlob(src,w,h,AC.FULL,.85);
                const thumb=await albumCanvasBlob(src,w,h,AC.THUMB,.78);
                src.close?.();
                const rec={...AC.makeRecord({moment:batchMoment,takenAt:file.lastModified,w:full.w,h:full.h}),blob:full.blob,thumb:thumb.blob};
                await albumTx('readwrite',s=>s.put(rec));
                albumItems.push(rec);added++;
            }catch(error){console.warn('Album add:',error);skipped++;if(error?.name==='QuotaExceededError'){toast('Bộ nhớ máy đã đầy, không thêm được ảnh nữa.');break}}
        }
    }catch(error){console.warn(error);toast('Chưa mở được album trên máy này.')}
    finally{albumBusy=false}
    albumItems=AC.sort(albumItems);
    if(progress)progress.textContent=added?'Đã thêm '+added+' kỷ niệm'+(skipped?', bỏ qua '+skipped+' tệp':'')+'.':skipped?'Không thêm được tệp đã chọn. Hãy thử tệp khác.':'';
    if(added)toast('Đã lưu '+added+' kỷ niệm vào Album 📷');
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
    const p=albumView[i];if(!p)return;
    albumViewIndex=i;albumViewId=p.id;
    if(albumViewUrl)URL.revokeObjectURL(albumViewUrl);
    albumViewUrl=URL.createObjectURL(p.blob);
    const isV=p.type==='video',n=albumView.length,tl=AC.tetLabel(p.takenAt);
    modal(isV?'Video kỷ niệm':'Ảnh kỷ niệm',`<div class="album-viewer">
        <div class="album-stage" id="album-stage">${isV?`<video src="${albumViewUrl}" controls playsinline preload="metadata"></video>`:`<img src="${albumViewUrl}" alt="${esc((p.caption||'Ảnh kỷ niệm').split('\n')[0])}">`}
        ${n>1?`<button class="album-nav prev" data-action="album-step" data-value="-1" aria-label="Trước">‹</button><button class="album-nav next" data-action="album-step" data-value="1" aria-label="Sau">›</button>`:''}</div>
        <div class="album-meta"><span>${i+1}/${n}</span><span>${p.moment?esc(p.moment)+' · ':''}${tl?esc(tl)+' · ':''}${AC.dateLabel(p.takenAt)}${isV&&p.duration?' · '+AC.durationLabel(p.duration):''}</span></div>
        <div class="field"><label for="album-moment-edit">Khoảnh khắc</label><input id="album-moment-edit" maxlength="${AC.MOMENT}" list="album-moments-v" value="${esc(p.moment||'')}" placeholder="Ví dụ: Đi chùa đầu năm" autocomplete="off"><datalist id="album-moments-v">${AC.momentNames(albumItems).map(n=>`<option value="${esc(n)}"></option>`).join('')}</datalist></div>
        <div class="field"><label for="album-caption">Ghi chú kỷ niệm</label><textarea id="album-caption" rows="3" maxlength="${AC.CAPTION}" placeholder="Ví dụ: Cả nhà gói bánh chưng ở nhà nội, bé Na lần đầu tự buộc lạt">${esc(p.caption||'')}</textarea></div>
        <div class="row album-actions">${btn('album-share','Lưu / chia sẻ','secondary small')}${btn('album-delete','Xóa','outline small danger')}</div>
    </div>`);
    const stage=document.querySelector('#album-stage');
    let x0=null;
    if(!isV){
        stage?.addEventListener('touchstart',ev=>{x0=ev.touches[0].clientX},{passive:true});
        stage?.addEventListener('touchend',ev=>{if(x0===null)return;const dx=ev.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>45)albumStep(dx<0?1:-1)});
    }
}
function albumStep(d){const n=albumView.length;if(n<2)return;albumSaveCaption();albumOpen((albumViewIndex+d+n)%n)}
async function albumSaveCaption(){
    const input=document.querySelector('#album-caption'),p=albumView[albumViewIndex];
    if(!input||!p)return;
    const c=AC.caption(input.value),mo=AC.moment(document.querySelector('#album-moment-edit')?.value??p.moment);
    if(c===(p.caption||'')&&mo===(p.moment||''))return;
    p.caption=c;p.moment=mo;
    try{await albumTx('readwrite',s=>s.put(p));renderAlbumGrid()}catch{toast('Chưa lưu được ghi chú.')}
}
async function albumAction(a,e){
    switch(a){
    case 'album-open':albumOpen(Number(e.dataset.id));break;
    case 'album-step':albumStep(Number(e.dataset.value)||1);break;
    case 'album-group':albumGroup=e.dataset.value==='moment'?'moment':'day';try{localStorage.setItem('tet-nha-minn-album-group',albumGroup)}catch{}
        document.querySelectorAll('[data-action="album-group"]').forEach(b=>{b.classList.toggle('active',b.dataset.value===albumGroup);b.setAttribute('aria-pressed',String(b.dataset.value===albumGroup))});
        renderAlbumGrid();break;
    case 'album-filter':albumFilter=['photo','video'].includes(e.dataset.value)?e.dataset.value:'all';
        document.querySelectorAll('[data-action="album-filter"]').forEach(b=>{b.classList.toggle('active',b.dataset.value===albumFilter);b.setAttribute('aria-pressed',String(b.dataset.value===albumFilter))});
        renderAlbumGrid();break;
    case 'album-share':{
        const p=albumView[albumViewIndex];if(!p)return;
        await albumSaveCaption();
        const type=p.blob.type||(p.type==='video'?'video/mp4':'image/jpeg');
        const ext=p.type==='video'?(type.includes('quicktime')?'.mov':type.includes('webm')?'.webm':'.mp4'):'.jpg';
        const name='TetNhaMinn-'+AC.dateLabel(p.takenAt).replace(/\//g,'-')+'-'+p.id.slice(-4)+ext;
        const file=new File([p.blob],name,{type});
        try{
            if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Tết Nhà Minn',text:p.caption||''});return}
        }catch(error){if(error?.name==='AbortError')return}
        download(p.blob,name);
        break;
    }
    case 'album-delete':{
        const p=albumView[albumViewIndex];if(!p)return;
        const what=p.type==='video'?'video':'ảnh';
        if(!confirm('Xóa '+what+' này khỏi album trong app? Bản gốc trong máy không bị ảnh hưởng.'))return;
        try{await albumTx('readwrite',s=>s.delete(p.id))}catch{return toast('Chưa xóa được '+what+'.')}
        albumItems=albumItems.filter(x=>x.id!==p.id);
        document.querySelector('#dialog')?.close();
        renderAlbumGrid();toast('Đã xóa '+what);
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
    if(count&&albumItems.length)count.textContent=albumItems.length+' khoảnh khắc Tết của cả nhà';
    if(route!=='home')return;
    albumRevoke();
    strip.innerHTML=albumItems.filter(p=>p.thumb||p.type!=='video').slice(0,4).map(p=>`<img src="${albumThumbUrl(p)}" alt="">`).join('');
}
document.addEventListener('change',e=>{
    if(e.target.id==='album-files'){const f=e.target.files;albumAddFiles(f).finally(()=>{e.target.value=''})}
    if(e.target.id==='album-caption'||e.target.id==='album-moment-edit')albumSaveCaption();
});
document.addEventListener('keydown',e=>{
    if(!document.querySelector('#dialog')?.open||albumViewIndex<0||!document.querySelector('.album-viewer'))return;
    if(e.target?.id==='album-caption'||e.target?.id==='album-moment-edit')return;
    if(e.key==='ArrowRight')albumStep(1);
    if(e.key==='ArrowLeft')albumStep(-1);
});
