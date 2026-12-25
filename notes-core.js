/* Sổ thơ & lời chúc: bài thơ, lời chúc, câu chuyện dài do cả nhà tự viết. Pure functions, no I/O. */
(function(root, factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else root.NotesCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const MAX=150, BODY=6000, TITLE=80, AUTHOR=40;
    const KINDS=Object.freeze([['tho','Thơ','📜'],['loichuc','Lời chúc','💌'],['kyniem','Kỷ niệm','🏮'],['khac','Ghi chép','✍️']]);
    const kindIds=KINDS.map(k=>k[0]);
    const line=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):'';
    // Giữ xuống dòng (thơ cần ngắt câu), bỏ khoảng trắng cuối dòng, tối đa 2 dòng trống liền nhau.
    const body=v=>typeof v==='string'?v.replace(/\r\n?/g,'\n').split('\n').map(l=>l.replace(/[ \t]+$/,'')).join('\n').replace(/\n{4,}/g,'\n\n\n').replace(/^\n+|\s+$/g,'').slice(0,BODY):'';
    const kind=id=>KINDS.find(k=>k[0]===id)||KINDS[0];
    const stamp=v=>Number.isFinite(Number(v))&&Number(v)>0?Number(v):0;
    function make(input,now=Date.now()){
        const b=body(input?.body);
        if(!b)return null;
        return {id:'n'+now.toString(36)+Math.random().toString(36).slice(2,6),kind:kindIds.includes(input?.kind)?input.kind:'tho',
            title:line(input?.title,TITLE),author:line(input?.author,AUTHOR),body:b,created:now,updated:now};
    }
    function update(note,input,now=Date.now()){
        const b=body(input?.body);
        if(!note||!b)return null;
        return {...note,kind:kindIds.includes(input?.kind)?input.kind:note.kind,title:line(input?.title,TITLE),author:line(input?.author,AUTHOR),body:b,updated:now};
    }
    function normalize(raw){
        if(!Array.isArray(raw))return [];
        const seen=new Set();
        return raw.filter(n=>n&&typeof n==='object'&&body(n.body)).slice(0,MAX).map((n,i)=>{
            let id=line(n.id,40)||'n-'+i;if(seen.has(id))id+='-'+i;seen.add(id);
            const created=stamp(n.created);
            return {id,kind:kindIds.includes(n.kind)?n.kind:'tho',title:line(n.title,TITLE),author:line(n.author,AUTHOR),body:body(n.body),created,updated:stamp(n.updated)||created};
        });
    }
    // Tiêu đề hiển thị: tên bài, hoặc dòng đầu tiên của nội dung.
    function displayTitle(n){
        if(n?.title)return n.title;
        const first=(n?.body||'').split('\n').find(l=>l.trim())||'';
        return first.length>48?first.slice(0,47).trimEnd()+'…':first;
    }
    function excerpt(n,len=110){
        const t=(n?.body||'').replace(/\s+/g,' ').trim();
        return t.length>len?t.slice(0,len-1).trimEnd()+'…':t;
    }
    const sort=list=>[...list].sort((a,b)=>(b.updated||0)-(a.updated||0));
    const stats=list=>Object.fromEntries(KINDS.map(k=>[k[0],list.filter(n=>n.kind===k[0]).length]));
    function plainText(n){
        const head=[displayTitle(n),n.author?'— '+n.author:''].filter(Boolean).join('\n');
        return head+'\n\n'+n.body+'\n\n(Sổ thơ & lời chúc · Tết Nhà Minn)';
    }
    return {MAX,BODY,TITLE,AUTHOR,KINDS,kind,body,make,update,normalize,displayTitle,excerpt,sort,stats,plainText};
});
