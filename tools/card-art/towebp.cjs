// usage: node towebp.cjs in1.webp in2.webp -> montage png ; or node towebp.cjs --svg in.svg out.webp
const {chromium}=require('playwright-core');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const p=await b.newPage({viewport:{width:1080,height:1350}});
if(process.argv[2]==='--svg'){
 for(let k=3;k<process.argv.length;k+=2){const svg=fs.readFileSync(process.argv[k],'utf8');
 await p.setContent('<body style="margin:0"></body>');
 const data=await p.evaluate(async svg=>{const img=new Image();img.src='data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(svg)));await img.decode();const c=document.createElement('canvas');c.width=1080;c.height=1350;c.getContext('2d').drawImage(img,0,0,1080,1350);return c.toDataURL('image/webp',.86)},svg);
 fs.writeFileSync(process.argv[k+1],Buffer.from(data.split(',')[1],'base64'));}
}else{
 const files=process.argv.slice(2);await p.setViewportSize({width:1600,height:1000});
 await p.setContent('<body style="margin:0;display:flex;gap:6px;background:#333">'+files.map(f=>`<img style="width:${Math.floor(1600/files.length)-6}px" src="data:image/${f.endsWith('png')?'png':'webp'};base64,${fs.readFileSync(f).toString('base64')}">`).join('')+'</body>');
 await p.waitForTimeout(300);await p.screenshot({path:'shots/m.png',fullPage:true});}
await b.close()})();
