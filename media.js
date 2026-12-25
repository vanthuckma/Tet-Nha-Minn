'use strict';
/* Local media library. IndexedDB stores media blobs, not LocalStorage. */
let mediaDB=null, mediaDbPromise=null, mediaList=[], mediaSession=[], mediaLoaded=false,
    mediaSelected=null, mediaURL=null, mediaFilter='all', mediaQuery='', mediaBusy=false, mediaToken=0, folderMedia=[], folderLoaded=false;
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
    return head('Nhạc & video xuân','Nghe nhạc, xem video Tết của gia đình. Nhạc và video đã lưu trên máy phát được cả khi không có mạng.')+
    `<section class="panel media-banner"><div><span class="eyebrow">Nghe không cần mạng</span><h2>Xuân rộn ràng</h2><p>Chọn nhạc (MP3, M4A…) hoặc video MP4 có trong máy, kể cả trong ứng dụng Tệp của iPhone. Tệp được chép vào app một lần, sau đó nghe mọi lúc không cần Internet.</p><label class="btn media-file-label" for="media-input">+ Thêm nhạc / video từ máy</label><input class="media-file" id="media-input" type="file" multiple accept="audio/*,video/mp4,video/x-m4v,video/quicktime,video/webm,.mp4,.m4v,.mov,.webm,.mp3,.m4a,.wav,.aac,.ogg,.flac,.opus,.aiff"></div><img src="./assets/card-mai.webp" alt=""></section>
    <section class="panel media-search-panel"><h2>🔎 Tìm bài</h2>
    <div class="media-search"><input id="media-search" type="search" value="${esc(mediaQuery)}" placeholder="Tên bài, ca sĩ…" autocomplete="off" enterkeyhint="search"><a class="btn small" id="yt-search" href="${MediaCore.youtubeSearchUrl(mediaQuery)}" target="_blank" rel="noopener">▶ YouTube</a></div>
    <p class="muted media-note" id="media-search-hint">Tìm trong nhạc, video đã lưu trên máy và link YouTube đã lưu. Bấm “▶ YouTube” để tìm bài trên YouTube (cần mạng).</p>
    <details class="yt-box" ${(S.ytLinks||[]).length?'open':''}><summary>❤️ Link YouTube yêu thích <span class="muted" id="yt-count">${(S.ytLinks||[]).length||''}</span></summary>
    <div class="yt-add"><input id="yt-url" type="url" inputmode="url" placeholder="Dán link YouTube (youtube.com/… hoặc youtu.be/…)" autocomplete="off"><input id="yt-title" maxlength="80" placeholder="Tên bài (không bắt buộc)" autocomplete="off"><button class="btn secondary small" data-action="media-yt-add">+ Lưu link</button></div>
    <div id="yt-list"></div>
    <p class="muted media-note">Link chỉ mở được khi có mạng (mở bằng ứng dụng YouTube hoặc Safari). Muốn nghe không cần mạng, hãy dùng tệp nhạc có trong máy.</p></details></section>
    <section class="panel media-player-panel" id="media-player-panel"><h2>Đang phát</h2><div id="media-player"><div class="media-empty-player"><span>♫</span><p>Chọn một bài hát hoặc video ở danh sách bên dưới.</p></div></div></section>
    <section class="panel"><div class="row between"><h2>🎵 Trên máy · nghe offline</h2><span class="muted" id="media-usage">Đang tải…</span></div>
    ${tabs([['all','Tất cả'],['audio','Nhạc'],['video','Video']],mediaFilter,'media-filter')}
    <div id="media-list" role="status" aria-live="polite"><p class="muted">Đang đọc thư viện…</p></div>
    <p class="muted media-note">Tối đa ${MediaCore.MAX_COUNT} tệp, 400 MB mỗi tệp. Tệp chỉ lưu trong app trên máy này, không tải lên mạng. Nhạc mua trong Apple Music có bản quyền nên không thêm được; hãy dùng tệp nhạc thường (MP3, M4A). Bản sao lưu JSON không chứa nhạc/video.</p></section>
    <section class="panel folder-media"><div class="row between"><h2>🎬 Video của nhà Minn</h2><span class="muted" id="folder-usage"></span></div>
    <div id="folder-list" aria-live="polite"><p class="muted">Đang tải danh sách…</p></div>
    <div class="row" id="folder-save-all-row" hidden style="margin-top:10px"><button class="btn outline small" data-action="media-folder-save-all">↓ Lưu tất cả về máy để xem offline</button></div>
    <p class="muted media-note">Video được đặt sẵn trong thư mục <b>videos</b> của app. Khi có mạng xem trực tuyến; bấm “Lưu máy” để xem cả khi không có mạng (video đã lưu tự phát từ máy).</p></section>`;
}
function mediaBytes(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':Math.ceil(n/1024)+' KB'}
function renderMediaList(){
    const el=document.querySelector('#media-list');if(!el)return;
    const all=mediaList;
    const filtered=all.filter(m=>(mediaFilter==='all'||m.kind===mediaFilter)&&MediaCore.matches(m.name,mediaQuery));
    document.querySelector('#media-usage').textContent=all.length+' tệp · '+mediaBytes(all.reduce((n,m)=>n+m.size,0));
    el.innerHTML=filtered.length?filtered.map(m=>`<article class="media-row"><button class="media-play" data-action="media-play" data-value="${esc(m.id)}" aria-label="Phát ${esc(m.name)}">${m.kind==='video'?'▶':'♫'}</button><div class="media-row-info"><strong>${esc(m.name)}</strong><small>${m.kind==='video'?'Video':'Nhạc'} · ${mediaBytes(m.size)} · ${m.session?'Chỉ phiên này':'Đã lưu'}</small></div><button class="btn secondary small" data-action="media-play" data-value="${esc(m.id)}">Mở</button><button class="media-remove" data-action="media-delete" data-value="${esc(m.id)}" aria-label="Xóa ${esc(m.name)}">×</button></article>`).join(''):'<p class="empty">'+(mediaQuery.trim()?'Không có bài nào khớp “'+esc(mediaQuery.trim())+'”.':all.length?'Chưa có tệp trong mục này.':'Chưa có bài nào trên máy. Bấm “+ Thêm nhạc / video từ máy” ở trên, hoặc “↓ Lưu máy” ở Video của nhà Minn.')+'</p>';
}
function renderYtList(){
    const el=document.querySelector('#yt-list');if(!el)return;
    const all=S.ytLinks||[],list=all.filter(l=>MediaCore.matches(l.title,mediaQuery));
    const n=document.querySelector('#yt-count');if(n)n.textContent=all.length||'';
    el.innerHTML=list.length?list.map(l=>`<article class="media-row yt-row"><a class="media-play yt-play" href="${esc(l.url)}" target="_blank" rel="noopener" aria-label="Mở ${esc(l.title)} trên YouTube">▶</a><div class="media-row-info"><b>${esc(l.title)}</b><small>YouTube · cần mạng</small></div><button class="btn outline small" data-action="media-yt-del" data-value="${esc(l.url)}" aria-label="Xóa link ${esc(l.title)}">Xóa</button></article>`).join('')
        :all.length?'<p class="muted">Không có link nào khớp từ khóa.</p>':'';
}
function mediaSearch(q){
    mediaQuery=q;
    const a=document.querySelector('#yt-search');if(a)a.href=MediaCore.youtubeSearchUrl(q);
    renderMediaList();renderFolderList();renderYtList();
    const hint=document.querySelector('#media-search-hint');
    if(hint){
        const n=mediaList.filter(m=>MediaCore.matches(m.name,q)).length+folderMedia.filter(m=>MediaCore.matches(m.name,q)).length+(S.ytLinks||[]).filter(l=>MediaCore.matches(l.title,q)).length;
        hint.textContent=q.trim()?(n?'Tìm thấy '+n+' bài trong app. ':'Chưa có bài nào trong app khớp “'+q.trim()+'”. ')+'Bấm “▶ YouTube” để tìm trên YouTube.':'Tìm trong nhạc, video đã lưu trên máy và link YouTube đã lưu. Bấm “▶ YouTube” để tìm bài trên YouTube (cần mạng).';
    }
}
document.addEventListener('input',e=>{if(e.target.id==='media-search')mediaSearch(e.target.value)});
document.addEventListener('keydown',e=>{if(e.target.id==='media-search'&&e.key==='Enter'){e.preventDefault();e.target.blur()}if(e.target.id==='yt-url'&&e.key==='Enter'){e.preventDefault();document.querySelector('[data-action="media-yt-add"]')?.click()}});
const FOLDER_LIST_KEY='tet-nha-minn-folder-list';
let folderOnline=true;
const folderNeedsNet=m=>!folderOnline&&!savedCopy(m);
function renderFolderList(){
    const el=document.querySelector('#folder-list');if(!el)return;
    const all=document.querySelector('#folder-save-all-row');if(all)all.hidden=!(folderLoaded===true&&folderOnline&&folderMedia.filter(m=>!savedCopy(m)).length>1);
    // Video đã lưu về máy chỉ hiện ở mục “Trên máy”, không lặp lại ở danh sách này.
    const items=folderMedia.filter(m=>!savedCopy(m)&&(mediaFilter==='all'||m.kind===mediaFilter)&&MediaCore.matches(m.name,mediaQuery));
    const savedN=folderMedia.filter(m=>savedCopy(m)).length;
    const usage=document.querySelector('#folder-usage');if(usage)usage.textContent=folderMedia.length?(folderMedia.length-savedN)+' tệp'+(savedN?' · '+savedN+' đã lưu máy':''):'';
    if(!folderLoaded){el.innerHTML='<p class="muted">Đang tải danh sách…</p>';return}
    if(folderLoaded==='offline'){el.innerHTML='<p class="empty">Cần kết nối mạng để xem danh sách video của nhà Minn. Video đã “Lưu máy” nằm ở mục “Trên máy · nghe offline” ở trên.</p>';return}
    el.innerHTML=(folderOnline?'':'<p class="muted folder-offline-note">Đang không có mạng: các video dưới đây cần mạng để xem. Video đã lưu máy nằm ở mục “Trên máy · nghe offline” ở trên.</p>')+(items.length?items.map(m=>`<article class="media-row${folderNeedsNet(m)?' needs-net':''}"><button class="media-play" data-action="media-folder-play" data-value="${esc(m.id)}" aria-label="Phát ${esc(m.name)}">${m.kind==='video'?'▶':'♫'}</button><div class="media-row-info"><strong>${esc(m.name)}</strong><small>${m.kind==='video'?'Video':'Nhạc'}${m.size?' · '+mediaBytes(m.size):''} · ${savedCopy(m)?'✓ Đã lưu máy, xem offline':navigator.onLine===false?'Cần mạng':'Trực tuyến'}</small></div>${savedCopy(m)?'':`<button class="btn outline small" data-action="media-folder-save" data-value="${esc(m.id)}" aria-label="Lưu ${esc(m.name)} vào máy">↓ Lưu máy</button>`}</article>`).join(''):
        '<p class="empty">'+(folderMedia.length&&savedN===folderMedia.length?'Tất cả video của nhà Minn đã lưu về máy ✓ Xem ở mục “Trên máy · nghe offline” ở trên.':folderMedia.length?'Không có tệp trong mục này.':'Chưa có video nào trong thư mục videos.')+'</p>');
}
async function loadFolderMedia(){
    try{
        const res=await fetch('./videos/videos.json',{cache:'no-cache'});
        if(!res.ok)throw Error(res.status);
        const raw=await res.json();
        folderMedia=MediaCore.folderEntries(raw);folderLoaded=true;folderOnline=true;
        try{localStorage.setItem(FOLDER_LIST_KEY,JSON.stringify(raw))}catch{}
    }catch{
        // Không có mạng: dùng danh sách đã nhớ lần trước để video đã "Lưu máy" vẫn hiện và phát được.
        folderOnline=false;
        try{folderMedia=MediaCore.folderEntries(JSON.parse(localStorage.getItem(FOLDER_LIST_KEY)||'null'))}catch{folderMedia=[]}
        folderLoaded=folderMedia.length?true:navigator.onLine===false?'offline':true;
    }
    renderFolderList();
}
const PLAYMODE_KEY='tet-nha-minn-playmode';
let mediaQueue={source:'',ids:[],index:-1};
function mediaPlayMode(){try{return MediaCore.playMode(localStorage.getItem(PLAYMODE_KEY))}catch{return 'all'}}
const playModeLabel={all:'🔁 Lặp cả danh sách',one:'🔂 Lặp bài này',once:'➡️ Phát hết rồi dừng'};
function queueItems(source){
    const list=source==='folder'?folderMedia.filter(m=>!savedCopy(m)):mediaList;
    return list.filter(m=>(mediaFilter==='all'||m.kind===mediaFilter)&&MediaCore.matches(m.name,mediaQuery));
}
const savedCopy=m=>mediaList.find(x=>x.name===m.file&&x.size===m.size)||null;
function queueItem(i){
    const list=mediaQueue.source==='folder'?folderMedia:mediaList;
    const item=list.find(m=>m.id===mediaQueue.ids[i])||null;
    // Video của nhà Minn đã "Lưu máy": phát từ bản trên máy, không cần mạng.
    if(item&&mediaQueue.source==='folder'){const s=savedCopy(item);if(s)return {...item,blob:s.blob}}
    return item;
}
function openFolderItem(item){startQueue('folder',item)}
function openMediaItem(item){startQueue('library',item)}
// Bấm phát một tệp: danh sách đang hiện (cùng nguồn, theo bộ lọc) trở thành hàng chờ phát.
function startQueue(source,item){
    if(!item||route!=='music')return;
    const ids=queueItems(source).map(m=>m.id);
    if(!ids.includes(item.id))ids.unshift(item.id);
    mediaQueue={source,ids,index:ids.indexOf(item.id)};
    playQueueAt(mediaQueue.index,true);
}
// "Chỉ nghe": phát video bằng trình phát âm thanh để nghe tiếp khi ẩn app/khóa màn hình (iPhone dừng thẻ video khi ẩn).
const LISTEN_KEY='tet-nha-minn-listen';
function listenOnly(){try{return localStorage.getItem(LISTEN_KEY)==='1'}catch{return false}}
function playQueueAt(i,scroll=false,startAt=0){
    const item=queueItem(i);
    if(!item||route!=='music')return;
    mediaQueue.index=i;
    const player=document.querySelector('#media-player');if(!player)return;
    const asAudio=item.kind!=='video'||listenOnly();
    const tag=asAudio?'AUDIO':'VIDEO';
    let element=player.querySelector('video,audio');
    // Giữ nguyên thẻ phát khi cùng loại để iPhone cho phép tự phát bài kế tiếp.
    if(!element||element.tagName!==tag){
        stopMediaPlayer();
        player.innerHTML=`<strong class="media-playing-title"></strong>`+(asAudio?'<div class="media-listen-art" aria-hidden="true"><img src="./assets/icon-512.png" alt=""><span>🎧</span></div><audio controls preload="metadata" class="audio"></audio>':'<video controls playsinline preload="metadata" class="media-video"></video>')+
            `<div class="media-queue-bar"><button class="btn outline small" data-action="media-prev" aria-label="Bài trước">⏮</button><span class="media-queue-pos"></span><button class="btn outline small" data-action="media-next" aria-label="Bài kế tiếp">⏭</button><button class="btn secondary small media-mode" data-action="media-mode"></button><button class="btn outline small media-listen" data-action="media-listen"></button></div><p class="muted media-next-up"></p>`;
        element=player.querySelector('video,audio');
        element.addEventListener('ended',mediaEnded);
        element.addEventListener('error',()=>{if(!element.getAttribute('src'))return;toast(mediaQueue.source==='folder'&&navigator.onLine===false?'Cần mạng để xem video này, hoặc bấm “Lưu máy” khi có mạng.':'Không phát được tệp. Video MP4 H.264/AAC thường tương thích tốt.')});
    }else{
        element.pause();
        if(mediaURL){URL.revokeObjectURL(mediaURL);mediaURL=null}
    }
    mediaToken++;
    mediaSelected=item.id;
    let src=item.url;
    if(item.blob){mediaURL=URL.createObjectURL(item.blob);src=mediaURL}
    element.src=src;
    if(startAt>0)element.addEventListener('loadedmetadata',()=>{try{element.currentTime=Math.min(startAt,element.duration||startAt)}catch{}},{once:true});
    player.querySelector('.media-playing-title').textContent=item.name;
    refreshQueueBar();
    mediaSessionUpdate(item);
    const p=element.play?.();
    const token=mediaToken;p?.catch?.(e=>{if(e?.name==='AbortError'||token!==mediaToken)return;const n=player.querySelector('.media-next-up');if(n)n.textContent='Bấm ▶ trên trình phát để bắt đầu.'});
    if(scroll)document.querySelector('#media-player-panel')?.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function refreshQueueBar(){
    document.querySelectorAll('.media-row').forEach(r=>{const b=r.querySelector('[data-value]');r.classList.toggle('playing',!!b&&b.dataset.value===mediaSelected)});
    const player=document.querySelector('#media-player');if(!player)return;
    const mode=mediaPlayMode(),len=mediaQueue.ids.length;
    const pos=player.querySelector('.media-queue-pos');if(pos)pos.textContent=len?(mediaQueue.index+1)+'/'+len:'';
    const btn=player.querySelector('.media-mode');if(btn){btn.textContent=playModeLabel[mode];btn.setAttribute('aria-label','Chế độ phát: '+playModeLabel[mode]+'. Bấm để đổi.')}
    player.querySelectorAll('[data-action="media-prev"],[data-action="media-next"]').forEach(b=>b.disabled=len<2);
    const cur=queueItem(mediaQueue.index),lb=player.querySelector('.media-listen');
    if(lb){lb.hidden=!cur||cur.kind!=='video';lb.textContent=listenOnly()?'🎬 Xem hình':'🎧 Chỉ nghe';lb.setAttribute('aria-label',listenOnly()?'Chuyển về xem video':'Chỉ nghe âm thanh, nghe tiếp khi tắt màn hình')}
    const n=player.querySelector('.media-next-up');
    if(n){const j=MediaCore.nextIndex(len,mediaQueue.index,mode,1,true);const next=j>=0?queueItem(j):null;
        n.textContent=mode==='one'?'Bài này sẽ được phát lại khi kết thúc.':next&&len>1?'Tiếp theo: '+next.name:mode==='once'?'Đây là bài cuối, phát xong sẽ dừng.':'Phát xong sẽ phát lại bài này.'}
}
// Điều khiển trên màn hình khóa / trung tâm điều khiển (iPhone, Android).
function mediaSessionUpdate(item){
    const ms=navigator.mediaSession;if(!ms||!item)return;
    try{
        ms.metadata=new MediaMetadata({title:item.name,artist:'Tết Nhà Minn',album:'Nhạc & video xuân',
            artwork:[{src:new URL('./assets/icon-192.png',location.href).href,sizes:'192x192',type:'image/png'},{src:new URL('./assets/icon-512.png',location.href).href,sizes:'512x512',type:'image/png'}]});
        const el=()=>document.querySelector('#media-player video,#media-player audio');
        const set=(a,f)=>{try{ms.setActionHandler(a,f)}catch{}};
        set('play',()=>el()?.play?.().catch(()=>{}));
        set('pause',()=>el()?.pause());
        set('previoustrack',()=>{const len=mediaQueue.ids.length;if(len>1)playQueueAt(MediaCore.nextIndex(len,mediaQueue.index,'all',-1))});
        set('nexttrack',()=>{const len=mediaQueue.ids.length;if(len>1)playQueueAt(MediaCore.nextIndex(len,mediaQueue.index,'all',1))});
        set('seekto',d=>{const e=el();if(e&&Number.isFinite(d.seekTime))e.currentTime=d.seekTime});
        set('seekbackward',d=>{const e=el();if(e)e.currentTime=Math.max(0,e.currentTime-(d.seekOffset||10))});
        set('seekforward',d=>{const e=el();if(e)e.currentTime=e.currentTime+(d.seekOffset||10)});
    }catch{}
}
// Ẩn app khi đang xem video: thử chuyển sang chỉ nghe để âm thanh không bị ngắt (máy không cho thì video tạm dừng như cũ).
document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState!=='hidden'||route!=='music'||listenOnly()||!matchMedia('(pointer:coarse)').matches)return;
    const v=document.querySelector('#media-player video');
    if(!v||v.paused||v.ended)return;
    const t=v.currentTime;
    try{localStorage.setItem(LISTEN_KEY,'1')}catch{}
    playQueueAt(mediaQueue.index,false,t);
    setTimeout(()=>toast('Đang phát ở chế độ Chỉ nghe. Bấm “🎬 Xem hình” để xem lại video.'),300);
});
function mediaEnded(){
    const mode=mediaPlayMode(),len=mediaQueue.ids.length;
    const j=MediaCore.nextIndex(len,mediaQueue.index,mode,1,true);
    if(j<0){const n=document.querySelector('.media-next-up');if(n)n.textContent='Đã phát hết danh sách.';return}
    if(j===mediaQueue.index){const el=document.querySelector('#media-player video,#media-player audio');if(el){el.currentTime=0;el.play?.().catch(()=>{})}return}
    playQueueAt(j);
}
async function saveFolderItem(item){
    if(!item)return;
    if(mediaBusy)return toast('Đang lưu tệp. Vui lòng đợi.');
    if(item.size>MediaCore.MAX_FILE)return toast('Tệp lớn hơn 400 MB nên chỉ xem trực tuyến.');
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
    mediaLoaded=true;renderMediaList();renderFolderList();refreshQueueBar();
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
async function clearMedia(){
    stopMediaPlayer();mediaSession=[];mediaList=[];
    try{await mediaTransaction('readwrite',s=>s.clear())}catch{toast('Không thể xác nhận đã xóa thư viện nhạc/video. Hãy kiểm tra lại.');return false}
    renderMediaList();return true;
}
async function mediaAction(action,element){
    const id=element.dataset.value;
    switch(action){
        case 'media-yt-add':{
            const url=MediaCore.youtubeUrl(document.querySelector('#yt-url')?.value);
            if(!url)return toast('Link chưa đúng. Hãy dán link YouTube, ví dụ youtu.be/…');
            const links=S.ytLinks||[];
            if(links.some(l=>l.url===url))return toast('Link này đã có trong danh sách.');
            if(links.length>=MediaCore.LINKS_MAX)return toast('Danh sách đã đủ '+MediaCore.LINKS_MAX+' link.');
            const title=(document.querySelector('#yt-title')?.value||'').trim()||mediaQuery.trim();
            if(save({...S,ytLinks:MediaCore.normalizeLinks([{title,url},...links])})){document.querySelector('#yt-url').value='';document.querySelector('#yt-title').value='';renderYtList();toast('Đã lưu link YouTube ❤️')}
            break;
        }
        case 'media-yt-del':{
            if(!confirm('Xóa link này khỏi danh sách yêu thích?'))return;
            if(save({...S,ytLinks:(S.ytLinks||[]).filter(l=>l.url!==id)}))renderYtList();
            break;
        }
        case 'media-filter':
            mediaFilter=['audio','video'].includes(id)?id:'all';
            document.querySelectorAll('[data-action="media-filter"]').forEach(b=>{b.classList.toggle('active',b.dataset.value===mediaFilter);b.setAttribute('aria-pressed',String(b.dataset.value===mediaFilter))});
            renderMediaList();renderFolderList();break;
        case 'media-folder-play':openFolderItem(folderMedia.find(m=>m.id===id));break;
        case 'media-folder-save':await saveFolderItem(folderMedia.find(m=>m.id===id));break;
        case 'media-folder-save-all':{
            const todo=folderMedia.filter(m=>!savedCopy(m));
            if(!todo.length)return toast('Tất cả video đã được lưu trên máy.');
            const mb=Math.round(todo.reduce((n,m)=>n+(m.size||0),0)/1048576);
            if(!confirm('Tải '+todo.length+' video (khoảng '+mb+' MB) về máy để xem không cần mạng? Nên dùng Wi-Fi.'))return;
            for(const item of todo){if(route!=='music')break;await saveFolderItem(item)}
            break;
        }
        case 'media-play':openMediaItem(mediaList.find(m=>m.id===id));break;
        case 'media-next':case 'media-prev':{
            const len=mediaQueue.ids.length;if(len<2)return;
            playQueueAt(MediaCore.nextIndex(len,mediaQueue.index,'all',action==='media-prev'?-1:1));break;
        }
        case 'media-listen':{
            const now=!listenOnly();
            try{localStorage.setItem(LISTEN_KEY,now?'1':'0')}catch{}
            const el=document.querySelector('#media-player video,#media-player audio');
            const t=el?el.currentTime:0;
            if(mediaQueue.index>=0)playQueueAt(mediaQueue.index,false,t);
            toast(now?'🎧 Chỉ nghe: khóa màn hình hoặc ẩn app vẫn nghe tiếp.':'🎬 Đã chuyển về xem video.');
            break;
        }
        case 'media-mode':{
            const mode=MediaCore.nextMode(mediaPlayMode());
            try{localStorage.setItem(PLAYMODE_KEY,mode)}catch{}
            refreshQueueBar();toast(playModeLabel[mode]);break;
        }
        case 'media-delete':{
            const item=mediaList.find(m=>m.id===id);
            if(!item||!confirm('Xóa tệp "'+item.name+'" khỏi thư viện? Tệp gốc trên máy không bị xóa.'))return;
            if(mediaBusy)return toast('Đang lưu tệp, vui lòng đợi.');
            if(item.session)mediaSession=mediaSession.filter(m=>m.id!==id);
            else try{await mediaTransaction('readwrite',s=>s.delete(id))}catch{return toast('Chưa xóa được tệp.')}
            if(mediaSelected===id){stopMediaPlayer();document.querySelector('#media-player').innerHTML='<p class="empty">Hãy chọn tệp khác.</p>'}if(mediaQueue.source==='library'){const cur=mediaQueue.ids[mediaQueue.index];mediaQueue.ids=mediaQueue.ids.filter(x=>x!==id);mediaQueue.index=Math.max(0,mediaQueue.ids.indexOf(cur));refreshQueueBar()}
            await loadMediaLibrary();break;
        }
    }
}
