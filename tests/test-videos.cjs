const assert=require('node:assert/strict'),fs=require('node:fs'),M=require('../media-core.js');
assert(fs.existsSync('videos/videos.json'),'Thiếu videos/videos.json — chạy update.bat');
const raw=JSON.parse(fs.readFileSync('videos/videos.json','utf8').replace(/^﻿/,''));
const list=M.folderEntries(raw);
assert.equal(list.length,(raw.items||[]).length,'videos.json có mục không hợp lệ');
for(const v of list){assert(fs.existsSync('videos/'+v.file),'Thiếu tệp videos/'+v.file);assert(fs.statSync('videos/'+v.file).size<=100*1024*1024,'Tệp quá 100 MB: '+v.file)}
const onDisk=fs.readdirSync('videos').filter(f=>!f.startsWith('.')&&M.kind({name:f,size:1}));
assert.deepEqual(onDisk.sort(),list.map(v=>v.file).sort(),'Danh sách videos.json chưa khớp thư mục — chạy update.bat');
assert.deepEqual(M.folderEntries({items:[{file:'../a.mp4'},{file:'a/b.mp4'},{file:'x.txt'},{file:'ok.mp4'}]}).map(x=>x.file),['ok.mp4']);
console.log('Videos folder: '+list.length+' tệp, videos.json khớp thư mục PASS');
