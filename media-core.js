(function(root){
    'use strict';
    const MAX_COUNT=200, MAX_FILE=400*1024*1024, MAX_TOTAL=3*1024*1024*1024;
    function kind(file){
        if(!file||typeof file.name!=='string'||!Number.isFinite(file.size)||file.size<=0)return null;
        const ext=file.name.toLowerCase().split('.').pop();
        if(['mp4','m4v','mov','webm'].includes(ext))return 'video';
        if(['mp3','m4a','aac','wav','ogg','flac','opus','aiff','aif'].includes(ext))return 'audio';
        return null;
    }
    function check(file,items){
        if(!kind(file))return 'Chỉ hỗ trợ MP4, M4V, MOV, WebM và các tệp âm thanh phổ biến.';
        if(file.size>MAX_FILE)return 'Tệp vượt quá 400 MB.';
        if(items.length>=MAX_COUNT)return 'Thư viện tối đa '+MAX_COUNT+' tệp.';
        if(items.reduce((n,m)=>n+m.size,0)+file.size>MAX_TOTAL)return 'Thư viện tối đa 3 GB.';
        if(items.some(m=>m.name===file.name&&m.size===file.size))return 'Tệp này đã có trong thư viện.';
        return '';
    }
    // Danh sách video/nhạc trong thư mục videos/ (tệp videos.json do update.bat tạo).
    const FOLDER_MAX=200;
    function folderEntries(raw){
        const list=Array.isArray(raw)?raw:(raw&&Array.isArray(raw.items)?raw.items:[]);
        const seen=new Set();
        return list.filter(x=>x&&typeof x.file==='string'&&x.file.length<=200&&!/[\\/]|^\.|\.\./.test(x.file)&&kind({name:x.file,size:1})&&!seen.has(x.file)&&seen.add(x.file))
            .slice(0,FOLDER_MAX).map(x=>({
                id:'folder:'+x.file,file:x.file,folder:true,kind:kind({name:x.file,size:1}),
                name:(typeof x.title==='string'&&x.title.trim()?x.title.trim():x.file.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ')).slice(0,160),
                size:Number.isFinite(x.size)&&x.size>0?x.size:0,
                url:'./videos/'+encodeURIComponent(x.file)
            }));
    }
    // Chế độ phát: 'all' = hết bài tự sang bài kế, hết danh sách quay lại đầu; 'one' = lặp lại bài đang phát;
    // 'once' = phát lần lượt đến hết danh sách rồi dừng.
    const PLAY_MODES=['all','one','once'];
    const playMode=v=>PLAY_MODES.includes(v)?v:'all';
    const nextMode=v=>PLAY_MODES[(PLAY_MODES.indexOf(playMode(v))+1)%PLAY_MODES.length];
    // Vị trí bài kế tiếp (dir=1) hoặc trước đó (dir=-1); -1 nghĩa là dừng. auto=true khi bài vừa phát xong.
    function nextIndex(length,index,mode,dir=1,auto=false){
        if(!(length>0))return -1;
        const i=Number.isInteger(index)&&index>=0&&index<length?index:0;
        mode=playMode(mode);
        if(auto&&mode==='one')return i;
        const j=i+(dir<0?-1:1);
        if(j>=0&&j<length)return j;
        if(auto&&mode==='once')return -1;
        return (j+length)%length;
    }
    const api={MAX_COUNT,MAX_FILE,MAX_TOTAL,FOLDER_MAX,PLAY_MODES,kind,check,folderEntries,playMode,nextMode,nextIndex};
    if(typeof module==='object'&&module.exports)module.exports=api;else root.MediaCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
