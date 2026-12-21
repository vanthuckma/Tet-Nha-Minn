(function(root){
    'use strict';
    const MAX_COUNT=15, MAX_FILE=100*1024*1024, MAX_TOTAL=300*1024*1024;
    function kind(file){
        if(!file||typeof file.name!=='string'||!Number.isFinite(file.size)||file.size<=0)return null;
        const ext=file.name.toLowerCase().split('.').pop();
        if(['mp4','m4v','mov','webm'].includes(ext))return 'video';
        if(['mp3','m4a','aac','wav','ogg','flac'].includes(ext))return 'audio';
        return null;
    }
    function check(file,items){
        if(!kind(file))return 'Chỉ hỗ trợ MP4, M4V, MOV, WebM và các tệp âm thanh phổ biến.';
        if(file.size>MAX_FILE)return 'Tệp vượt quá 100 MB.';
        if(items.length>=MAX_COUNT)return 'Thư viện tối đa 15 tệp.';
        if(items.reduce((n,m)=>n+m.size,0)+file.size>MAX_TOTAL)return 'Thư viện tối đa 300 MB.';
        if(items.some(m=>m.name===file.name&&m.size===file.size))return 'Tệp này đã có trong thư viện.';
        return '';
    }
    const api={MAX_COUNT,MAX_FILE,MAX_TOTAL,kind,check};
    if(typeof module==='object'&&module.exports)module.exports=api;else root.MediaCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
