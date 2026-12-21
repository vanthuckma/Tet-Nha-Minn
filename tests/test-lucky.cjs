const assert=require('node:assert/strict');
const L=require('../lucky-core.js');
const groups=[{type:'money',value:'20000',quantity:5},{type:'gift',value:'Một chuyến đi chơi',quantity:2},{type:'wish',value:'Chúc mừng năm mới!',quantity:3}];
const pool=L.expandGroups(groups);assert.equal(pool.length,10);assert.deepEqual(L.totals(pool),{count:10,money:100000,gifts:2,wishes:3});
assert.deepEqual(L.expandGroups(L.groupPool(pool)),pool);
assert.equal(L.expandGroups([{type:'money',value:'-1',quantity:1}]),null);
assert.equal(L.expandGroups([{type:'money',value:'3.5',quantity:1}]),null);
assert.equal(L.expandGroups([{type:'gift',value:'',quantity:1}]),null);
assert.equal(L.expandGroups([{type:'wish',value:'Chúc Tết',quantity:37}]),null);
assert.equal(L.expandGroups([{type:'wish',value:'Chúc Tết',quantity:0}]),null);
let round=L.newRound(pool,2);assert.ok(L.validRound(round));assert.equal(round.number,2);assert.equal(L.remaining(round).length,10);
let actual=[];for(let i=0;i<10;i++){const result=L.reveal(round,i,'Bé Bông','Chúc năm mới an vui');assert.ok(result);assert.equal(result.record.person,'Bé Bông');assert.equal(result.record.round,2);actual.push({type:result.record.type,value:result.record.value});round=JSON.parse(JSON.stringify(result.round));assert.ok(L.validRound(round));assert.equal(L.reveal(round,i,'Bé Bông',''),null);}
assert.equal(L.remaining(round).length,0);
const sorted=a=>a.map(p=>p.type+':'+p.value).sort();assert.deepEqual(sorted(actual),sorted(pool));
assert.equal(L.validRound({...round,opened:[0,0]}),false);
assert.equal(L.validRound({...round,opened:[100]}),false);
assert.equal(L.reveal(round,10,'',''),null);
console.log('OK: quantity and totals, valid/invalid groups, finite shuffle, no duplicate opening, persistent round serialization, all rewards preserved.');
