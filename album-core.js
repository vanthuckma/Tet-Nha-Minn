/* Album kỷ niệm: pure helpers (limits, resize maths, metadata, Tết day labels). No I/O. */
(function(root, factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else root.AlbumCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const MAX_PHOTOS=500;
    const FULL=1600, THUMB=360;
    const MAX_FILE=40*1024*1024;
    const MAX_VIDEO=400*1024*1024;
    const CAPTION=500, MOMENT=40;
    // Gợi ý tên khoảnh khắc (người dùng gõ tên khác tùy ý).
    const MOMENTS=Object.freeze(['Dọn nhà đón Tết','Gói bánh chưng','Tất niên','Đêm giao thừa','Mâm cỗ ngày Tết','Chúc Tết ông bà','Lì xì đầu năm','Đi chùa đầu năm','Du xuân','Về quê','Mừng thọ']);
    const moment=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,MOMENT):'';
    // Scale (w,h) so the longer side is at most `max`, never upscaling.
    function fit(w,h,max){
        w=Number(w);h=Number(h);
        if(!(w>0&&h>0))return null;
        const r=Math.min(1,max/Math.max(w,h));
        return {w:Math.max(1,Math.round(w*r)),h:Math.max(1,Math.round(h*r))};
    }
    // Ghi chú kỷ niệm: giữ xuống dòng (tối đa 2 dòng trống liền nhau), gọn khoảng trắng.
    const caption=v=>typeof v==='string'?v.replace(/\r\n?/g,'\n').split('\n').map(l=>l.replace(/[ \t]+/g,' ').trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim().slice(0,CAPTION):'';
    const VIDEO_EXT=/\.(mp4|m4v|mov|webm|3gp)$/;
    const isVideo=file=>String(file?.type||'').startsWith('video/')||VIDEO_EXT.test(String(file?.name||'').toLowerCase());
    function accept(file){
        if(!file||typeof file!=='object')return 'Không đọc được tệp.';
        const type=String(file.type||'');
        const name=String(file.name||'').toLowerCase();
        if(isVideo(file))return file.size>MAX_VIDEO?'Video quá lớn (tối đa 400 MB).':'';
        if(!type.startsWith('image/')&&!/\.(jpe?g|png|heic|heif|webp|gif)$/.test(name))return 'Chỉ thêm được ảnh hoặc video.';
        if(file.size>MAX_FILE)return 'Ảnh quá lớn (tối đa 40 MB).';
        return '';
    }
    // How many of `wanted` new photos fit in an album that already has `have`.
    const room=(have,wanted)=>Math.max(0,Math.min(wanted,MAX_PHOTOS-have));
    function makeRecord(input,now=Date.now()){
        const taken=Number(input?.takenAt);
        return {id:'p'+now.toString(36)+Math.random().toString(36).slice(2,7),
            type:input?.type==='video'?'video':'photo',duration:Number(input?.duration)>0?Number(input.duration):0,
            caption:caption(input?.caption),moment:moment(input?.moment),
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
    // Mùng 1 Tết theo năm dương lịch [tháng (0-11), ngày, số ngày tháng Chạp trước đó nếu đã biết].
    const TET={2025:[0,29,0],2026:[1,17,0],2027:[1,6,29],2028:[0,26,0],2029:[1,13,0],2030:[1,3,0]};
    function tetLabel(ms){
        const d=new Date(Number(ms));if(isNaN(d))return '';
        const t=TET[d.getFullYear()];if(!t)return '';
        const day=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(d.getFullYear(),t[0],t[1]))/86400000);
        if(day>=0&&day<10)return 'Mùng '+(day+1)+' Tết';
        if(day===-1)return t[2]?'Tất niên · '+t[2]+' tháng Chạp':'Tất niên';
        if(t[2]&&day<-1&&day>=-7)return (t[2]+day+1)+' tháng Chạp';
        if(day===14)return 'Rằm tháng Giêng';
        return '';
    }
    const dayKey=ms=>{const d=new Date(Number(ms));return isNaN(d)?'':d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
    // Nhóm theo ngày (đã sắp xếp mới nhất trước); nhãn ưu tiên ngày Tết.
    function groupByDay(list){
        const out=[];
        for(const p of list){
            const k=dayKey(p.takenAt);
            let g=out[out.length-1];
            if(!g||g.key!==k){const tl=tetLabel(p.takenAt);g={key:k,label:(tl?tl+' · ':'')+dateLabel(p.takenAt),items:[]};out.push(g)}
            g.items.push(p);
        }
        return out;
    }
    // Nhóm theo tên khoảnh khắc (không phân biệt hoa thường); nhóm có ảnh mới nhất lên trước, mục chưa đặt tên để cuối.
    function groupByMoment(list){
        const map=new Map();
        for(const p of list){
            const name=moment(p.moment),k=name.toLowerCase();
            if(!map.has(k))map.set(k,{key:k||'~',label:name||'Khoảnh khắc khác',named:!!name,items:[]});
            map.get(k).items.push(p);
        }
        const latest=g=>Math.max(...g.items.map(p=>Number(p.takenAt)||0));
        return [...map.values()].sort((a,b)=>(b.named-a.named)||(latest(b)-latest(a)));
    }
    // Các tên đã dùng (mới nhất trước) rồi tới gợi ý, không trùng.
    function momentNames(list){
        const seen=new Set(),out=[];
        for(const n of [...list.map(p=>moment(p.moment)),...MOMENTS]){const k=n.toLowerCase();if(n&&!seen.has(k)){seen.add(k);out.push(n)}}
        return out;
    }
    const momentIcon=name=>{const n=String(name||'').toLowerCase();return /giao thừa|pháo/.test(n)?'🎆':/bánh/.test(n)?'🍃':/chùa|lễ/.test(n)?'🛕':/lì xì|li xi/.test(n)?'🧧':/cỗ|ăn|cơm/.test(n)?'🍲':/ông bà|chúc/.test(n)?'💐':/thọ/.test(n)?'🍑':/quê|về/.test(n)?'🏡':/du xuân|chơi|đi/.test(n)?'🌸':/dọn|trang trí/.test(n)?'🏮':/tất niên/.test(n)?'🥂':'📷'};
    function durationLabel(s){s=Math.round(Number(s)||0);if(!s)return '';return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
    return {MAX_PHOTOS,FULL,THUMB,MAX_FILE,MAX_VIDEO,CAPTION,MOMENT,MOMENTS,fit,caption,moment,groupByMoment,momentNames,momentIcon,isVideo,accept,room,makeRecord,sort,dateLabel,sizeLabel,tetLabel,groupByDay,durationLabel};
});
