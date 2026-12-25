const assert=require('node:assert/strict'),M=require('../media-core.js');
const audio={name:'nhac-xuan.mp3',size:1024},video={name:'tet2027.MP4',size:1024*1024};
assert.equal(M.kind(audio),'audio');assert.equal(M.kind(video),'video');assert.equal(M.kind({name:'video.exe',size:100}),null);
assert.equal(M.check(video,[]),'');assert.equal(M.check(audio,[]),'');
assert(M.check(video,[video]));assert(M.check({name:'big.mp4',size:M.MAX_FILE+1},[]));
assert(M.check(video,Array.from({length:M.MAX_COUNT},(_,i)=>({name:'a'+i,size:1}))));
assert(M.check(video,[{name:'large',size:M.MAX_TOTAL}]));
console.log('Media: MP4/audio selection, duplicate and size limits PASS');
{const M=require('../media-core.js');const assert=require('assert');
assert.ok(M.matches('Tết Ơi Tết À.mp4','tet a'));assert.ok(!M.matches('Tết Bình An','xuan'));assert.ok(M.matches('x',' '));
assert.equal(M.youtubeUrl('https://youtu.be/dQw4w9WgXcQ?si=1'),'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
assert.equal(M.youtubeUrl('https://www.youtube.com/shorts/dQw4w9WgXcQ'),'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
assert.equal(M.youtubeUrl('https://evil.example/watch?v=dQw4w9WgXcQ'),'');assert.equal(M.youtubeUrl('javascript:alert(1)'),'');
assert.ok(M.youtubeSearchUrl('tết bình an').startsWith('https://www.youtube.com/results?search_query=t%E1%BA%BFt'));
assert.equal(M.normalizeLinks([{url:'https://youtu.be/dQw4w9WgXcQ'},{url:'https://youtu.be/dQw4w9WgXcQ'},{url:'bad'}]).length,1);
console.log('Media search & YouTube links PASS');}
