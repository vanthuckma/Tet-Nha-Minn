const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
process.chdir(path.resolve(__dirname,'..'));
for(const f of fs.readdirSync(__dirname).filter(f=>f.startsWith('test-')&&f.endsWith('.cjs'))){
 const result=spawnSync(process.execPath,[path.join(__dirname,f)],{stdio:'inherit'});
 if(result.status!==0)process.exit(result.status||1);
}
console.log('All release checks passed.');
