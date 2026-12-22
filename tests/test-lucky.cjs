const assert=require('node:assert/strict');
const L=require('../lucky-core.js');
const groups=[{type:'money',value:'20000',quantity:5},{type:'gift',value:'Một chuyến đi chơi',quantity:2},{type:'wish',value:'Chúc mừng năm mới!',quantity:3}];
const pool=L.expandGroups(groups);assert.equal(pool.length,10);assert.deepEqual(L.totals(pool),{count:10,money:100000,gifts:2,wishes:3});
assert.deepEqual(L.expandGroups(L.groupPool(pool)),pool);
assert.equal(L.expandGroups([{type:'money',value:'-1',quantity:1}]),null);
assert.equal(L.expandGroups([{type:'money',value:'3.5',quantity:1}]),null);
assert.equal(L.expandGroups([{type:'gift',value:'',quantity:1}]),null);
assert.equal(L.expandGroups([{type:'wish',value:'Chúc Tết',quantity:501}]),null);
assert.equal(L.expandGroups([{type:'wish',value:'Chúc Tết',quantity:0}]),null);
let round=L.newRound(pool,2);assert.ok(L.validRound(round));assert.equal(round.number,2);assert.equal(L.remaining(round).length,10);
let actual=[];for(let i=0;i<10;i++){const result=L.reveal(round,i,'Bé Bông','Chúc năm mới an vui');assert.ok(result);assert.equal(result.record.person,'Bé Bông');assert.equal(result.record.round,2);actual.push({type:result.record.type,value:result.record.value});round=JSON.parse(JSON.stringify(result.round));assert.ok(L.validRound(round));assert.equal(L.reveal(round,i,'Bé Bông',''),null);}
assert.equal(L.remaining(round).length,0);
const sorted=a=>a.map(p=>p.type+':'+p.value).sort();assert.deepEqual(sorted(actual),sorted(pool));
assert.equal(L.validRound({...round,opened:[0,0]}),false);
assert.equal(L.validRound({...round,opened:[100]}),false);
assert.equal(L.reveal(round,10,'',''),null);
console.log('OK: quantity and totals, valid/invalid groups, finite shuffle, no duplicate opening, persistent round serialization, all rewards preserved.');
const large=L.expandGroups([{type:'money',value:'10000',quantity:30},{type:'gift',value:'Quà Tết',quantity:20}]);assert.equal(large.length,50);let big=L.newRound(large);let records=[];for(let i=0;i<50;i++){let x=L.reveal(big,i,'','');assert.ok(x);big=x.round;records.push(x.record)}assert.equal(L.remaining(big).length,0);assert.equal(L.totals(records).money,300000);assert.equal(new Set(records.map(x=>x.id)).size,50);console.log('50 envelopes: PASS');

assert.equal(L.expandGroups([{type:"money",value:"10000",quantity:51}]),null);
// Upward pull only, not a horizontal drag, short tap, or downward pull.
assert.equal(L.swipeOpens(100,200,105,145),true);
assert.equal(L.swipeOpens(100,200,145,170),false);
assert.equal(L.swipeOpens(100,200,100,215),false);
assert.equal(L.swipeOpens(100,200,100,160),false);
assert.equal(L.swipeOpens(100,200,180,150),false);
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('lucky.js','utf8');
const packet=src.slice(src.indexOf('function packetArt(i)'),src.indexOf('function chooseEnvelope(i)'));
const closed=vm.runInNewContext(packet+'\npacketArt(0)',{designNames:['Phúc']});
assert.ok(closed.includes('<button type="button"'));
assert.ok(closed.includes('<strong class="packet-value"></strong>'));
assert.ok(closed.includes('data-action="lucky-reveal"'));
assert.ok(closed.indexOf('packet-paper')<closed.indexOf('packet-front'));
const commit=src.indexOf('return save({...S,luckyRound:result.round');
const show=src.indexOf("packet.querySelector('.packet-value').textContent");
assert.ok(commit>=0&&commit<show);
console.log('Lucky pull gesture, closed markup and save-before-reveal: PASS');
