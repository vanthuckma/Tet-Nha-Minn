/* Lucky Lì Xì: finite round; no stakes, payment or redeemable balance. */
(function(root){
'use strict';
const MAX=50, LEGACY_MAX=500;
const validPrize=p=>!!p&&['wish','money','gift'].includes(p.type)&&typeof p.value==='string'&&p.value.trim().length>0&&(p.type==='money'?/^[0-9]{1,10}$/.test(p.value)&&Number(p.value)<=1000000000:p.value.length<=250);
const validPool=(p,limit=LEGACY_MAX)=>Array.isArray(p)&&p.length>=1&&p.length<=limit&&p.every(validPrize);
function randomIndex(n){
 if(n<=1)return 0;
 if(root.crypto?.getRandomValues){const a=new Uint32Array(1),limit=2**32-(2**32%n);do{root.crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n}
 return Math.floor(Math.random()*n);
}
function shuffled(pool){let d=pool.map(p=>({type:p.type,value:p.value}));for(let i=d.length-1;i>0;i--){let j=randomIndex(i+1);[d[i],d[j]]=[d[j],d[i]]}return d}
function newRound(pool,number=1){if(!validPool(pool,MAX))throw Error('Cấu hình không hợp lệ');return {id:root.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2),number:Number.isInteger(number)&&number>0?number:1,deck:shuffled(pool),opened:[],createdAt:new Date().toISOString()}}
function validRound(r){return !!r&&typeof r.id==='string'&&r.id.length>0&&r.id.length<=200&&Number.isSafeInteger(r.number)&&r.number>0&&validPool(r.deck)&&Array.isArray(r.opened)&&r.opened.every(i=>Number.isInteger(i)&&i>=0&&i<r.deck.length)&&new Set(r.opened).size===r.opened.length}
function remaining(r){return r.deck.map((_,i)=>i).filter(i=>!r.opened.includes(i))}
function reveal(r,i,person,blessing){if(!validRound(r)||!remaining(r).includes(i))return null;const p=r.deck[i];const record={...p,id:r.id+':'+i,roundId:r.id,round:r.number,number:i+1,person:String(person||'').trim().slice(0,50),blessing:String(blessing||'').slice(0,250),createdAt:new Date().toISOString(),date:new Date().toLocaleDateString('vi-VN'),delivered:p.type==='wish'};return {round:{...r,opened:[...r.opened,i]},record}}
function groupPool(pool){let m=new Map();pool.forEach(p=>{const k=JSON.stringify([p.type,p.value]);if(m.has(k))m.get(k).quantity++;else m.set(k,{type:p.type,value:p.value,quantity:1})});return [...m.values()]}
function expandGroups(g){if(!Array.isArray(g)||!g.length||g.some(x=>!validPrize(x)||!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>MAX)||g.reduce((n,x)=>n+x.quantity,0)>MAX)return null;return g.flatMap(x=>Array.from({length:x.quantity},()=>({type:x.type,value:x.value})))}
const totals=p=>({count:p.length,money:p.filter(x=>x.type==='money').reduce((a,x)=>a+Number(x.value),0),gifts:p.filter(x=>x.type==='gift').length,wishes:p.filter(x=>x.type==='wish').length});
const swipeOpens=(x1,y1,x2,y2)=>y1-y2>=42&&y1-y2>=Math.abs(x2-x1);
const api={MAX,swipeOpens,validPrize,validPool,randomIndex,newRound,validRound,remaining,reveal,groupPool,expandGroups,totals};
if(typeof module==='object'&&module.exports)module.exports=api;else root.LuckyCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
