const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('data.js','utf8'),ctx);
let d=ctx.window.TET;
assert.equal(d.year,2027);
const wishes=Object.values(d.wishes).flat();
assert.equal(Object.keys(d.wishes).length,10);
assert.equal(wishes.length,144);
assert.equal(new Set(wishes).size,wishes.length);
assert(wishes.every(w=>w.trim().length>0&&w.length<=480));
assert.equal(d.luckyWishes.length,36);
assert(d.luckyWishes.every(w=>w.length<=250));
assert.equal(new Set(d.luckyWishes).size,d.luckyWishes.length);
assert.equal(d.quiz.length,42);assert.equal(d.kids.length,22);assert.equal(d.fortunes.length,42);
assert.equal(d.culture.length,24);assert.equal(d.recipes.length,12);assert.equal(d.stories.length,11);assert.equal(d.poems.length,11);
assert.equal(new Set(d.fortunes.map(x=>x[0])).size,d.fortunes.length);
assert.equal(new Set(d.quiz.map(x=>x[0])).size,d.quiz.length);
assert(d.quiz.every(q=>q[2]>=0&&q[2]<q[1].length&&new Set(q[1]).size===q[1].length&&q[3].trim()));
const original=JSON.stringify(d.quiz);
for(const shuffle of [a=>[...a],a=>[...a].reverse(),a=>[...a.slice(1),a[0]]]){
    const round=d.quizRound(shuffle);
    assert.equal(round.length,10);
    assert.equal(new Set(round.map(q=>q[0])).size,10);
    for(const q of round){
        const ref=d.quiz.find(x=>x[0]===q[0]);
        assert.equal(q[1][q[2]],ref[1][ref[2]]);
        assert.equal(q[3],ref[3]);
    }
}
assert.equal(JSON.stringify(d.quiz),original);
assert.equal(d.calendar.find(x=>x[0]==='06/02')[1],'Mùng 1 tháng Giêng');
let manifest=JSON.parse(fs.readFileSync('manifest.webmanifest'));
for(const i of manifest.icons)assert.ok(fs.existsSync(''+i.src));
let files=require('../release.js').FILES;
for(let path of files)assert.ok(fs.existsSync(''+path),path);
for(const name of ['flowers','cake','lixi','family','market','lion'])assert.ok(files.includes('./assets/tet-'+name+'.webp'));
console.log('PASS: 144 unique wishes (10 nhóm, có Mừng thọ), 42 fortunes, 42 quiz + shuffled answer mapping, original data unchanged, offline art.');
