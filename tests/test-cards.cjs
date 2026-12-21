const assert=require('node:assert/strict');
const fs=require('node:fs');
const C=require('../card-core.js');
const measure=(s,size)=>Array.from(s).length*size*.55;
for(const text of ['Chúc mừng năm mới!','Chúc bạn và gia đình năm mới sức khỏe dồi dào, hạnh phúc viên mãn. '.repeat(8).slice(0,480),'A'.repeat(480),'\n'.repeat(475)+'Xuân!']){
    const layout=C.fitBlock(measure,text,740,280,41,15);
    assert(layout.height<=280);
    assert(layout.lines.every(s=>measure(s,layout.size)<=740));
    assert.equal(layout.lines.join('').replace(/\s/g,''),text.replace(/\s/g,''));
}
for(const asset of ['card-mai','card-red','card-peach','card-jade','card-night','card-tho','card-lotus','card-fuji']){
    assert(fs.statSync('assets/'+asset+'.webp').size>1000);
    assert(require('../release.js').FILES.includes('./assets/'+asset+'.webp'));
}
for (const name of ['cards.js','card-core.js','cards.css']){
    assert(fs.readFileSync('index.html','utf8').includes(name));
    assert(require('../release.js').FILES.includes('./'+name));
}
console.log('Card layout and offline assets: PASS');
