// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
// Usage: node desktop/scripts/package-portable.cjs /absolute/staged/project
// Requires macOS/Linux zip and unzip; electron-builder must have finished first.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const project=path.resolve(__dirname,'../..');
const staged=path.resolve(process.argv[2]||project);
const desktop=path.join(staged,'desktop');
const asar=require(path.join(desktop,'node_modules/@electron/asar'));
const unpacked=path.join(desktop,'dist/win-unpacked');
const archive=path.join(unpacked,'resources/app.asar');
const expected=['/package.json','/app/main.js','/app/preload.js','/app/index.html','/app/i18n-data.js','/app/vendor/qrcode.js','/app/vendor/peerjs.min.js','/app/vendor/peerjs.LICENSE','/app/icon.png'];
const files=asar.listPackage(archive).filter(file=>!asar.statFile(archive,file.slice(1)).files);
assert.deepEqual(files.sort(),expected.sort(),'ASAR contains only runtime files');
const version=JSON.parse(fs.readFileSync(path.join(project,'desktop/package.json'),'utf8')).version;
assert.equal(JSON.parse(asar.extractFile(archive,'package.json').toString()).version,version);
for(const file of expected.filter(file=>file.startsWith('/app/'))){
  assert.ok(asar.extractFile(archive,file.slice(1)).equals(fs.readFileSync(path.join(desktop,file.slice(1)))),file+' matches staged build');
}
const html=asar.extractFile(archive,'app/index.html').toString();
assert.ok(html.includes(version));
assert.ok(!html.includes('src="src/')&&!html.includes('href="styles/'),'offline styles and modules are inlined');
const work=fs.mkdtempSync(path.join(os.tmpdir(),'sf-portable-'));
const target=path.join(work,'SteelFrontier');
fs.cpSync(unpacked,target,{recursive:true});
for(const [source,dest] of [['LICENSE.txt','LICENSE.txt'],['EULA.md','EULA.md'],['docs/PORTABLE-README.txt','README.txt']]){
  fs.copyFileSync(path.join(project,source),path.join(target,dest));
}
assert.ok(fs.readFileSync(path.join(target,'README.txt'),'utf8').includes(version));
for(const file of ['SteelFrontier.exe','LICENSE.electron.txt','LICENSES.chromium.html'])assert.ok(fs.statSync(path.join(target,file)).size>0);
const filename='SteelFrontier-Windows-x64-Portable.zip';
execFileSync('zip',['-qr',filename,'SteelFrontier'],{cwd:work,stdio:'inherit'});
execFileSync('unzip',['-t',filename],{cwd:work,stdio:'inherit'});
const output=path.join(project,'release',filename);
fs.mkdirSync(path.dirname(output),{recursive:true});fs.copyFileSync(path.join(work,filename),output);
const digest=crypto.createHash('sha256').update(fs.readFileSync(output)).digest('hex');
fs.writeFileSync(output+'.sha256',digest+'  '+filename+'\n');
console.log(JSON.stringify({version,bytes:fs.statSync(output).size,sha256:digest,output,asarFiles:files,htmlBytes:Buffer.byteLength(html)},null,2));
