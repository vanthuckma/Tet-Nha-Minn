/* Application installation, update and offline-readiness status. */
'use strict';
let installPrompt=null, appRegistration=null, updateRequested=false;
let updateWorker=null, offlineChecking=false;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('appinstalled',()=>{installPrompt=null;refreshPwaUI()});
function standalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
function refreshPwaUI(){
    const node=document.querySelector('#app-install');
    if(node)node.hidden=standalone();
    const update=document.querySelector('#app-update');
    if(update)update.hidden=!updateWorker;
    const banner=document.querySelector('#update-banner');
    if(banner)banner.hidden=!updateWorker;
}
function registerUpdate(worker){
    if(worker&&navigator.serviceWorker.controller){updateWorker=worker;refreshPwaUI();}
}
function watchRegistration(reg){
    appRegistration=reg;
    if(reg.waiting)registerUpdate(reg.waiting);
    reg.addEventListener('updatefound',()=>{
        const worker=reg.installing;
        worker?.addEventListener('statechange',()=>{
            if(worker.state==='installed')registerUpdate(worker);
            if(worker.state==='activated')checkOffline();
        });
    });
    refreshPwaUI();
}
async function checkOffline(show=false){
    const el=document.querySelector('#offline-state');
    if(!el&&!show)return;
    if(offlineChecking)return;
    offlineChecking=true;
    if(el)el.textContent='Đang kiểm tra toàn bộ bộ nhớ offline…';
    let message='Chưa xác nhận offline. Mở ứng dụng bằng HTTPS và thử lại khi có mạng.';
    try{
        if(!('serviceWorker'in navigator)||!('caches'in window)||location.protocol==='file:'){
            message='Chế độ offline cần mở app từ HTTPS hoặc localhost, không phải file HTML.';
        }else{
            const reg=appRegistration||await navigator.serviceWorker.getRegistration();
            const current=navigator.serviceWorker.controller;
            if(reg&&current&&reg.active===current){
                const version=await new Promise(resolve=>{
                    const channel=new MessageChannel();
                    const timer=setTimeout(()=>{channel.port1.close();resolve(null)},1500);
                    channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data?.version)};
                    current.postMessage({type:'GET_RELEASE'},[channel.port2]);
                });
                const name=TetRelease.cacheName(reg.scope);
                if(version===TetRelease.VERSION&&(await caches.keys()).includes(name)){
                    const cache=await caches.open(name);
                    const results=await Promise.all(TetRelease.FILES.map(f=>cache.match(new URL(f,reg.scope).href)));
                    if(results.every(r=>r&&r.ok))message='✓ Đã sẵn sàng offline ('+TetRelease.FILES.length+'/'+TetRelease.FILES.length+' tài nguyên).';
                    else message='Chưa lưu đủ nội dung. Hãy mở app khi có mạng và tải lại.';
                }else message='App đang chuyển phiên bản. Hãy đóng rồi mở lại hoặc cập nhật khi có mạng.';
            }else message='Đang cài bộ nhớ offline. Chờ một chút rồi kiểm tra lại.';
            if(reg?.waiting)registerUpdate(reg.waiting);
        }
    }catch{}
    offlineChecking=false;
    const currentEl=document.querySelector('#offline-state');
    if(currentEl)currentEl.textContent=message;
    if(show)toast(message);
}
async function installApp(){
    if(standalone())return toast('Ứng dụng đã được mở từ màn hình chính.');
    if(installPrompt){
        const event=installPrompt;installPrompt=null;
        await event.prompt();refreshPwaUI();return;
    }
    modal('Cài Tết Nhà Minn',`<p><b>iPhone/iPad:</b> Safari → Chia sẻ → Thêm vào màn hình chính → Thêm.</p><p><b>Android:</b> Chrome → menu ⋮ → Cài đặt ứng dụng hoặc Thêm vào màn hình chính.</p><p>Sau khi cài, mở từ biểu tượng và vào Cài đặt → Kiểm tra offline.</p>`);
}
function applyAppUpdate(){
    if(!updateWorker)return toast('Chưa có bản cập nhật đang chờ.');
    if(!confirm('Tải lại ứng dụng để cập nhật? Dữ liệu đã lưu vẫn được giữ.'))return;
    updateRequested=true;
    updateWorker.postMessage({type:'SKIP_WAITING'});
}
function initializePwa(){
    if(!('serviceWorker'in navigator)||location.protocol==='file:')return;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
        if(updateRequested){location.reload();return;}
        updateWorker=null;
        refreshPwaUI();checkOffline();
    });
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
        watchRegistration(reg);
        checkOffline();
        reg.update().catch(()=>{});
    }).catch(error=>{console.warn('PWA:',error);checkOffline()});
    window.addEventListener('online',()=>appRegistration?.update().catch(()=>{}));
    // Phones resume the installed app instead of reloading it: check for a new release on return.
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')appRegistration?.update().catch(()=>{});});
}
