// Compare the deployed entry and every referenced runtime file with this checkout.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),base=process.env.SF_TEST_URL||'https://hublotcheung.github.io/steel-frontier/';
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const paths=['index.html',...[...html.matchAll(/(?:src|href)="((?:src|styles|vendor)\/[^"]+)"/g)].map(m=>m[1])];
const digest=data=>crypto.createHash('sha256').update(data).digest('hex');
const files=paths.map(file=>{
  const url=new URL(file,base);url.searchParams.set('verify',Date.now());
  const remote=execFileSync('curl',['--fail','--silent','--show-error','--location','--retry','2',url.href],{maxBuffer:5e6});
  const local=digest(fs.readFileSync(path.join(root,file))),deployed=digest(remote);
  assert.equal(deployed,local,'Deployed mismatch: '+file);return {file,sha256:local};
});
const result={url:base,version:JSON.parse(fs.readFileSync(path.join(root,'desktop/package.json'))).version,files};
const output=process.argv[2];if(output)fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
