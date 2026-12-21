'use strict';
/* Local media library. IndexedDB stores media blobs, not LocalStorage. */
let mediaDB=null, mediaDbPromise=null, mediaList=[], mediaSession=[], mediaLoaded=false,
    mediaSelected=null, mediaURL=null, mediaFilter='all', mediaBusy=false, mediaToken=0, folderMedia=[], folderLoaded=false;
const mediaDbName='tet-nha-minh-media-'+location.pathname.replace(/index\.html$/,'');
function openMediaDB(){
    if(mediaDbPromise)return mediaDbPromise;
    mediaDbPromise=new Promise((resolve,reject)=>{
        if(!('indexedDB'in window))return reject(Error('IndexedDB không có sẵn'));
        const req=indexedDB.open(mediaDbName,1);
        req.onupgradeneeded=()=>req.result.createObjectStore('files',{keyPath:'id'});
        req.onsuccess=()=>{mediaDB=req.result;mediaDB.onversionchange=()=>{mediaDB.close();mediaDB=null;mediaDbPromise=null};resolve(mediaDB)};
        req.onerror=()=>reject(req.error);
        req.onblocked=()=>reject(Error('Thư viện đang được mở trong tab khác'));
    });
    mediaDbPromise.catch(()=>{mediaDbPromise=null});
    return mediaDbPromise;
}
async function mediaTransaction(mode,operation){
    const db=await openMediaDB();
    return new Promise((resolve,reject)=>{
        const tx=db.transaction('files',mode);
        let req;
        try{req=operation(tx.objectStore('files'))}catch(error){tx.abort();reject(error);return}
        tx.oncomplete=()=>resolve(req.result);
        tx.onerror=()=>reject(tx.error||req.error);
        tx.onabort=()=>reject(tx.error||Error('Không thể lưu tệp.'));
    });
}
function mediaScreen(){
    return head('Nhạc & video xuân','Mang những giai điệu và khoảnh khắc Tết yêu thích của gia đình vào ứng dụng.')+
    `<section class="panel media-banner"><div><span class="eyebrow">Thư viện của nhà mình</span><h2>Xuân rộn ràng</h2><p>Thêm nhạc MP3, M4A hoặc video MP4 từ thiết bị. Không cần Internet để phát tệp đã lưu.</p><label class="btn media-file-label" for="media-input">+ Thêm nhạc hoặc video</label><input class="media-file" id="media-input" type="file" multiple accept="audio/*,video/mp4,video/x-m4v,video/quicktime,video/webm,.mp4,.m4v,.mov,.webm,.mp3,.m4a,.wav,.aac,.ogg,.flac"></div><img src="./assets/card-mai.webp" alt=""></section>
    <section class="panel media-player-panel" id="media-player-panel"><h2>Đang phát</h2><div id="media-player"><div class="media-empty-player"><span>♫</span><p>Chọn một bài hát hoặc video ở thư viện bên dưới.</p></div></div></section>
    <section class="panel folder-media"><div class="row between"><h2>🎬 Video của nhà Minn</h2><span class="muted" id="folder-usage"></span></div>
    <div id="folder-list" aria-live="polite"><p class="muted">Đang tải danh sách…</p></div>
    <p class="muted media-note">Video được đặt sẵn trong thư mục <b>videos</b> của app. Xem trực tuyến khi có mạng; bấm “Lưu máy” để xem cả khi offline.</p></section>
    <section class="panel"><div class="row between"><h2>Thư viện của bạn</h2><span class="muted" id="media-usage">Đang tải…</span></div>
    ${tabs([['all','Tất cả'],['audio','Nhạc'],['video','Video']],mediaFilter,'media-filter')}
    <div id="media-list" role="status" aria-live="polite"><p class="muted">Đang đọc thư viện…</p></div>
    <p class="muted media-note">Tối đa 15 tệp, 100 MB/tệp, tổng 300 MB. Tệp được lưu cục bộ nếu trình duyệt cho phép. Không tải lên máy chủ. Bản sao lưu JSON không chứa nhạc/video; giữ bản gốc trên máy.</p></section>`;
}
function mediaBytes(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':Math.ceil(n/1024)+' KB'}
function renderMediaList(){
    const el=document.querySelector('#media-list');if(!el)return;
    const all=mediaList;
    const filtered=all.filter(m=>mediaFilter==='all'||m.kind===mediaFilter);
    document.querySelector('#media-usage').textContent=all.length+'/15 tệp · '+mediaBytes(all.reduce((n,m)=>n+m.size,0));
    el.innerHTML=filtered.length?filtered.map(m=>`<article class="media-row"><button class="media-play" data-action="media-play" data-value="${esc(m.id)}" aria-label="Phát ${esc(m.name)}">${m.kind==='video'?'▶':'♫'}</button><div class="media-row-info"><strong>${esc(m.name)}</strong><small>${m.kind==='video'?'Video':'Nhạc'} · ${mediaBytes(m.size)} · ${m.session?'Chỉ phiên này':'Đã lưu'}</small></div><button class="btn secondary small" data-action="media-play" data-value="${esc(m.id)}">Mở</button><button class="media-remove" data-action="media-delete" data-value="${esc(m.id)}" aria-label="Xóa ${esc(m.name)}">×</button></article>`).join(''):'<p class="empty">Chưa có tệp trong mục này.</p>';
}
function renderFolderList(){
    const el=document.querySelector('#folder-list');if(!el)return;
    const items=folderMedia.filter(m=>mediaFilter==='all'||m.kind===mediaFilter);
    const usage=document.querySelector('#folder-usage');if(usage)usage.textContent=folderMedia.length?folderMedia.length+' tệp':'';
    if(!folderLoaded){el.innerHTML='<p class="muted">Đang tải danh sách…</p>';return}
    if(folderLoaded==='offline'){el.innerHTML='<p class="empty">Cần kết nối mạng để xem danh sách video của nhà Minn. Video đã “Lưu máy” nằm ở Thư viện của bạn bên dưới.</p>';return}
    el.innerHTML=items.length?items.map(m=>`<article class="media-row"><button class="media-play" data-action="media-folder-play" data-value="${esc(m.id)}" aria-label="Phát ${esc(m.name)}">${m.kind==='video'?'▶':'♫'}</button><div class="media-row-info"><strong>${esc(m.name)}</strong><small>${m.kind==='video'?'Video':'Nhạc'}${m.size?' · '+mediaBytes(m.size):''} · Trực tuyến${mediaList.some(x=>x.name===m.file&&x.size===m.size)?' · Đã lưu máy':''}</small></div><button class="btn secondary small" data-action="media-folder-play" data-value="${esc(m.id)}">Xem</button><button class="btn outline small" data-action="media-folder-save" data-value="${esc(m.id)}" aria-label="Lưu ${esc(m.name)} vào máy">↓ Lưu máy</button></article>`).join(''):
        '<p class="empty">'+(folderMedia.length?'Không có tệp trong mục này.':'Chưa có video nào trong thư mục videos.')+'</p>';
}
async function loadFolderMedia(){
    try{
        const res=await fetch('./videos/videos.json',{cache:'no-cache'});
        if(!res.ok)throw Error(res.status);
        folderMedia=MediaCore.folderEntries(await res.json());folderLoaded=true;
    }catch{folderMedia=[];folderLoaded=navigator.onLine===false?'offline':true}
    renderFolderList();
}
function openFolderItem(item){
    if(!item||route!=='music')return;
    stopMediaPlayer();
    mediaSelected=item.id;
    const player=document.querySelector('#media-player');if(!player)return;
    player.innerHTML=`<strong class="media-playing-title">${esc(item.name)}</strong>`+(item.kind==='video'?'<video controls playsinline preload="metadata" class="media-video"></video>':'<audio controls preload="metadata" class="audio"></audio>')+'<p class="muted">Đang phát trực tuyến từ thư mục videos.</p>';
    const element=player.querySelector('video,audio');element.src=item.url;
    element.addEventListener('error',()=>toast(navigator.onLine===false?'Cần mạng để xem video này, hoặc bấm “Lưu máy” khi có mạng.':'Không phát được tệp. Video MP4 H.264/AAC thường tương thích tốt.'));
    element.play?.().catch(()=>{});
    document.querySelector('#media-player-panel')?.scrollIntoView({block:'nearest',behavior:'smooth'});
}
async function saveFolderItem(item){
    if(!item)return;
    if(mediaBusy)return toast('Đang lưu tệp. Vui lòng đợi.');
    if(item.size>MediaCore.MAX_FILE)return toast('Tệp lớn hơn 100 MB nên chỉ xem trực tuyến.');
    toast('Đang tải “'+item.name+'” về máy…');
    try{
        const res=await fetch(item.url);if(!res.ok)throw Error(res.status);
        const blob=await res.blob();
        await addMediaFiles([new File([blob],item.file,{type:blob.type||(item.kind==='video'?'video/mp4':'audio/mpeg')})]);
        renderFolderList();
    }catch{toast('Chưa tải được. Hãy kiểm tra mạng và thử lại.')}
}
async function loadMediaLibrary(){
    try{
        const rows=await mediaTransaction('readonly',s=>s.getAll());
        mediaList=[...rows.filter(r=>r&&r.blob instanceof Blob),...mediaSession];
    }catch{
        mediaList=[...mediaSession];
    }
    mediaLoaded=true;renderMediaList();renderFolderList();
}
async function addMediaFiles(files){
    if(mediaBusy)return toast('Đang lưu tệp. Vui lòng đợi.');
    mediaBusy=true;
    let added=0, temporary=0, rejected=[];
    try{
        await loadMediaLibrary();
        const list=[...mediaList];
        for(const file of files.slice(0,MediaCore.MAX_COUNT)){
            const problem=MediaCore.check(file,list);
            if(problem){rejected.push(file.name+': '+problem);continue;}
            const item={id:crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2),name:file.name.slice(0,160),size:file.size,kind:MediaCore.kind(file),blob:file,createdAt:Date.now()};
            try{await mediaTransaction('readwrite',s=>s.put(item));added++}
            catch{item.session=true;mediaSession.push(item);temporary++}
            list.push(item);
        }
        await loadMediaLibrary();
        if(route==='music'&&document.querySelector('#media-input'))document.querySelector('#media-input').value='';
        let summary=[added?'Đã lưu '+added+' tệp.':'',temporary?temporary+' tệp chỉ dùng trong phiên này vì không thể lưu bộ nhớ.':'',rejected.length?rejected.length+' tệp không được thêm.':''].filter(Boolean).join(' ');
        if(rejected.length&&route==='music')modal('Kết quả thêm tệp',`<p>${esc(summary)}</p><ul>${rejected.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul>`);
        else if(summary)toast(summary);
    }finally{mediaBusy=false}
}
function stopMediaPlayer(){
    mediaToken++;
    const old=document.querySelector('#media-player audio,#media-player video');
    if(old){old.pause();old.removeAttribute('src');old.load()}
    if(mediaURL)URL.revokeObjectURL(mediaURL);
    mediaURL=null;mediaSelected=null;
}
function openMediaItem(item){
    if(!item||route!=='music')return;
    stopMediaPlayer();
    mediaSelected=item.id;
    mediaURL=URL.createObjectURL(item.blob);
    const player=document.querySelector('#media-player');
    if(!player)return;
    player.innerHTML=`<strong class="media-playing-title">${esc(item.name)}</strong>`+(item.kind==='video'?'<video controls playsinline preload="metadata" class="media-video"></video>':'<audio controls preload="metadata" class="audio"></audio>')+'<p class="muted">Nhấn nút phát để thưởng thức.</p>';
    const element=player.querySelector('video,audio');element.src=mediaURL;
    element.addEventListener('error',()=>toast('Thiết bị không phát được định dạng này. Video MP4 H.264/AAC thường tương thích tốt.'));
    document.querySelector('#media-player-panel')?.scrollIntoView({block:'nearest'});
}
async function clearMedia(){
    stopMediaPlayer();mediaSession=[];mediaList=[];
    try{await mediaTransaction('readwrite',s=>s.clear())}catch{toast('Không thể xác nhận đã xóa thư viện nhạc/video. Hãy kiểm tra lại.');return false}
    renderMediaList();return true;
}
async function mediaAction(action,element){
    const id=element.dataset.value;
    switch(action){
        case 'media-filter':
            mediaFilter=['audio','video'].includes(id)?id:'all';
            document.querySelectorAll('[data-action="media-filter"]').forEach(b=>{b.classList.toggle('active',b.dataset.value===mediaFilter);b.setAttribute('aria-pressed',String(b.dataset.value===mediaFilter))});
            renderMediaList();renderFolderList();break;
        case 'media-folder-play':openFolderItem(folderMedia.find(m=>m.id===id));break;
        case 'media-folder-save':await saveFolderItem(folderMedia.find(m=>m.id===id));break;
        case 'media-play':openMediaItem(mediaList.find(m=>m.id===id));break;
        case 'media-delete':{
            const item=mediaList.find(m=>m.id===id);
            if(!item||!confirm('Xóa tệp "'+item.name+'" khỏi thư viện? Tệp gốc trên máy không bị xóa.'))return;
            if(mediaBusy)return toast('Đang lưu tệp, vui lòng đợi.');
            if(item.session)mediaSession=mediaSession.filter(m=>m.id!==id);
            else try{await mediaTransaction('readwrite',s=>s.delete(id))}catch{return toast('Chưa xóa được tệp.')}
            if(mediaSelected===id){stopMediaPlayer();document.querySelector('#media-player').innerHTML='<p class="empty">Hãy chọn tệp khác.</p>'}
            await loadMediaLibrary();break;
        }
    }
}
