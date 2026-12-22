/* Album kỷ niệm: pure helpers (limits, resize maths, metadata). No I/O. */
(function(root, factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else root.AlbumCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const MAX_PHOTOS=500;
    const FULL=1600, THUMB=360;
    const MAX_FILE=40*1024*1024;
    const CAPTION=120;
    // Scale (w,h) so the longer side is at most `max`, never upscaling.
    function fit(w,h,max){
        w=Number(w);h=Number(h);
        if(!(w>0&&h>0))return null;
        const r=Math.min(1,max/Math.max(w,h));
        return {w:Math.max(1,Math.round(w*r)),h:Math.max(1,Math.round(h*r))};
    }
    const caption=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,CAPTION):'';
    function accept(file){
        if(!file||typeof file!=='object')return 'Không đọc được tệp.';
        const type=String(file.type||'');
        const name=String(file.name||'').toLowerCase();
        if(!type.startsWith('image/')&&!/\.(jpe?g|png|heic|heif|webp|gif)$/.test(name))return 'Chỉ thêm được ảnh.';
        if(file.size>MAX_FILE)return 'Ảnh quá lớn (tối đa 40 MB).';
        return '';
    }
    // How many of `wanted` new photos fit in an album that already has `have`.
    const room=(have,wanted)=>Math.max(0,Math.min(wanted,MAX_PHOTOS-have));
    function makeRecord(input,now=Date.now()){
        const taken=Number(input?.takenAt);
        return {id:'p'+now.toString(36)+Math.random().toString(36).slice(2,7),
            caption:caption(input?.caption),
            takenAt:Number.isFinite(taken)&&taken>0?taken:now,addedAt:now,
            w:Number(input?.w)||0,h:Number(input?.h)||0};
    }
    // Newest moment first (by date taken, then by date added).
    const sort=list=>[...list].sort((a,b)=>(b.takenAt-a.takenAt)||(b.addedAt-a.addedAt));
    function dateLabel(ms){
        const d=new Date(Number(ms));
        if(isNaN(d))return '';
        const p=n=>String(n).padStart(2,'0');
        return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear();
    }
    function sizeLabel(bytes){
        const b=Number(bytes)||0;
        return b>=1048576?(b/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(b/1024))+' KB';
    }
    return {MAX_PHOTOS,FULL,THUMB,MAX_FILE,CAPTION,fit,caption,accept,room,makeRecord,sort,dateLabel,sizeLabel};
});
