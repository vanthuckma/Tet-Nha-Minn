/* State validation and lossless-on-success storage helpers. No network I/O. */
(function(root, factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else root.StateCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const text=(v,n)=>typeof v==='string'?v.slice(0,n):'';
    const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
    const copy=v=>JSON.parse(JSON.stringify(v));
    const array=(v,fn,n)=>Array.isArray(v)?v.filter(fn).slice(0,n):[];
    const isPhoto=v=>typeof v==='string'&&v.length<=850000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v);
    const taskOK=t=>object(t)&&typeof t.text==='string'&&t.text.trim()&&typeof t.done==='boolean';
    const ornamentSet=['🌸','🌼','🏮','🧧','🍊','⭐'];
    const historyOK=(p,L)=>object(p)&&L.validPrize(p);
    function normalize(raw,base,L){
        raw=object(raw)?raw:{};
        const out=copy(base);
        out.name=text(raw.name,40);
        if(L.validPool(raw.pool))out.pool=raw.pool.map(p=>({type:p.type,value:p.value}));
        if(L.validRound(raw.luckyRound)){
            const r=raw.luckyRound;
            out.luckyRound={id:text(r.id,200),number:r.number,deck:r.deck.map(p=>({type:p.type,value:p.value})),opened:[...r.opened],createdAt:text(r.createdAt,40)};
        }else out.luckyRound=null;
        out.luckySound=raw.luckySound===true;
        out.history=array(raw.history,p=>historyOK(p,L),2000).map(p=>({
            type:p.type,value:p.value,id:text(p.id,250),roundId:text(p.roundId,200),
            round:Number.isSafeInteger(p.round)&&p.round>0?p.round:0,
            number:Number.isInteger(p.number)&&p.number>=1&&p.number<=500?p.number:0,
            person:text(p.person,50),blessing:text(p.blessing,250),date:text(p.date,40),
            createdAt:text(p.createdAt,40),delivered:p.type==='wish'||p.delivered===true
        }));
        if(Array.isArray(raw.tasks))out.tasks=array(raw.tasks,taskOK,60).map((t,i)=>({id:text(t.id,80)||'task-'+i,text:text(t.text,100),done:t.done}));
        out.album=array(raw.album,isPhoto,12);
        out.fortunes=array(raw.fortunes,f=>Array.isArray(f)&&f.length===2&&f.every(v=>typeof v==='string'),40).map(f=>[text(f[0],80),text(f[1],300)]);
        out.favorites=array(raw.favorites,x=>typeof x==='string'&&x.trim(),60).map(x=>text(x,1200));
        out.decor=array(raw.decor,x=>ornamentSet.includes(x),20);
        const svc=typeof SumVayCore!=='undefined'?SumVayCore:(typeof require==='function'?require('./sumvay-core.js'):null);
        out.members=svc?svc.normalizeMembers(raw.members):[];
        const tc=typeof ThoCore!=='undefined'?ThoCore:(typeof require==='function'?require('./tho-core.js'):null);
        if(tc)out.tho=tc.normalize(raw.tho,(base.tho&&Array.isArray(base.tho.tasks)?base.tho.tasks:[]).map(t=>t.text));
        const nc=typeof NotesCore!=='undefined'?NotesCore:(typeof require==='function'?require('./notes-core.js'):null);
        out.notes=nc?nc.normalize(raw.notes):[];
        const mc=typeof MediaCore!=='undefined'?MediaCore:(typeof require==='function'?require('./media-core.js'):null);
        out.ytLinks=mc?mc.normalizeLinks(raw.ytLinks):[];
        return out;
    }
    function validBackup(raw,L){
        return object(raw)&&L.validPool(raw.pool)&&Array.isArray(raw.tasks)&&raw.tasks.length<=60&&raw.tasks.every(taskOK)&&Array.isArray(raw.album)&&raw.album.length<=12&&raw.album.every(isPhoto)
        &&(raw.luckyRound==null||L.validRound(raw.luckyRound))
        &&(raw.history===undefined||Array.isArray(raw.history)&&raw.history.length<=2000&&raw.history.every(p=>historyOK(p,L)));
    }
    function normalizeDraft(raw,defaults,wishes,themes){
        raw=object(raw)?raw:{};
        const cat=Object.prototype.hasOwnProperty.call(wishes,raw.cat)?raw.cat:defaults.cat;
        const index=Number.isInteger(raw.index)&&raw.index>=0&&raw.index<wishes[cat].length?raw.index:0;
        return {cat,index,recipient:text(raw.recipient,60),sender:text(raw.sender,60),
            message:typeof raw.message==='string'?text(raw.message,1200):wishes[cat][index],
            theme:themes.includes(raw.theme)?raw.theme:defaults.theme,
            heading:typeof raw.heading==='string'?text(raw.heading,48):defaults.heading};
    }
    return {normalize,validBackup,normalizeDraft,copy,isPhoto};
});
