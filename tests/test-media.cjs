const assert=require('node:assert/strict'),M=require('../media-core.js');
const audio={name:'nhac-xuan.mp3',size:1024},video={name:'tet2027.MP4',size:1024*1024};
assert.equal(M.kind(audio),'audio');assert.equal(M.kind(video),'video');assert.equal(M.kind({name:'video.exe',size:100}),null);
assert.equal(M.check(video,[]),'');assert.equal(M.check(audio,[]),'');
assert(M.check(video,[video]));assert(M.check({name:'big.mp4',size:M.MAX_FILE+1},[]));
assert(M.check(video,Array.from({length:M.MAX_COUNT},(_,i)=>({name:'a'+i,size:1}))));
assert(M.check(video,[{name:'large',size:M.MAX_TOTAL}]));
console.log('Media: MP4/audio selection, duplicate and size limits PASS');
