'use strict';
importScripts('./release.js');
const RELEASE=self.TetRelease;
const SCOPE=self.registration.scope;
const PREFIX=RELEASE.prefix(SCOPE);
const CACHE=RELEASE.cacheName(SCOPE);
const INDEX=new URL('./index.html',SCOPE).href;
const URLS=RELEASE.FILES.map(f=>new URL(f,SCOPE).href);
const ASSET_URLS=new Set(URLS);

// The new release becomes available only when every local asset is downloaded.
self.addEventListener('install',event=>{
    event.waitUntil((async()=>{
        const cache=await caches.open(CACHE);
        try{
            await cache.addAll(URLS.map(url=>new Request(url,{cache:'reload'})));
        }catch(error){
            await caches.delete(CACHE);
            throw error;
        }
        // Migrate pre-v1.3 clients automatically: they have no update button.
        // Later releases wait for the user to accept the update or close the app.
        if(!(await caches.keys()).some(k=>k.startsWith(PREFIX)&&k!==CACHE))
            await self.skipWaiting();
    })());
});
self.addEventListener('activate',event=>{
    event.waitUntil((async()=>{
        const keys=await caches.keys();
        for(const key of keys){
            if(key===CACHE)continue;
            if(key.startsWith(PREFIX)){await caches.delete(key);continue;}
            // Remove a legacy cache only when its index belongs to this exact scope.
            if(/^tet-nha-minh-2027-v[\d.]+$/.test(key)){
                const old=await caches.open(key);
                if(await old.match(INDEX))await caches.delete(key);
            }
        }
        await self.clients.claim();
    })());
});
self.addEventListener('message',event=>{
    if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());
    if(event.data?.type==='GET_RELEASE')event.ports[0]?.postMessage({version:RELEASE.VERSION,scope:SCOPE});
});
self.addEventListener('fetch',event=>{
    const req=event.request;
    if(req.method!=='GET')return;
    const url=new URL(req.url);
    if(url.origin!==self.location.origin||!url.href.startsWith(SCOPE))return;
    // Limit navigation fallback to this app's root/index, never other Sites.
    if(req.mode==='navigate'&&(url.pathname===new URL(SCOPE).pathname||url.pathname===new URL(INDEX).pathname)){
        event.respondWith(caches.open(CACHE).then(c=>c.match(INDEX)).then(c=>c||fetch(req)));
        return;
    }
    // Danh sách thư mục videos: lấy mạng trước, khi offline dùng bản đã lưu.
    if(url.pathname===new URL('./videos/videos.json',SCOPE).pathname){
        event.respondWith(fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(url.origin+url.pathname,copy))}return res})
            .catch(()=>caches.open(CACHE).then(c=>c.match(url.origin+url.pathname)).then(c=>c||Response.error())));
        return;
    }
    url.search='';url.hash='';
    if(!ASSET_URLS.has(url.href))return;
    event.respondWith(caches.open(CACHE).then(c=>c.match(url.href)).then(c=>c||fetch(req)));
});
