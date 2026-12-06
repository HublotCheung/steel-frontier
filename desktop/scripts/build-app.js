/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const fs = require('fs');
const path = require('path');
const { minify } = require('html-minifier-terser');

(async () => {
  const root = path.resolve(__dirname, '..');
  const srcPath = path.resolve(root, '..', 'index.html');
  const outDir = path.join(root, 'app');
  const outPath = path.join(outDir, 'index.html');

  const project = path.dirname(srcPath);
  const src = fs.readFileSync(srcPath, 'utf8');
  const sources = [...src.matchAll(/<script src="(src\/[^"]+\.js)"><\/script>/g)];
  if (!sources.length) throw new Error('No runtime modules in ' + srcPath);
  const code = sources.map(([,file]) => fs.readFileSync(path.join(project,file),'utf8')).join('\n;\n');
  if (code.includes('</script>')) throw new Error('Unexpected script terminator in source');
  // Same ordered modules as the browser; one private scope in the offline build.
  // Hot loops intentionally avoid control-flow/string decoding transformations.
  let merged = src.replace(/<script src="src\/[^"]+\.js"><\/script>/g,'');
  merged = merged.replace('</body>','<script>(function(){\n'+code+'\n})();</script>\n</body>');
  merged = merged.replace(/<link rel="stylesheet" href="(styles\/[^"]+)">/g,(_,file)=>
    '<style>'+fs.readFileSync(path.join(project,file),'utf8')+'</style>');
  const output = await minify(merged, {
    collapseWhitespace: true,
    removeComments: true,
    minifyCSS: true,
    minifyJS: {compress:{passes:2},mangle:true},
    removeAttributeQuotes: false,
    removeEmptyAttributes: false,
    keepClosingSlash: true,
    caseSensitive: true,
    quoteCharacter: '"'
  });

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outPath, output);
  // Remove only obsolete generated artifacts; the v5 entry has no legacy runtime.
  for(const file of ['i18n-data.js','vendor/qrcode.js'])fs.rmSync(path.join(outDir,file),{force:true});
  fs.mkdirSync(path.join(outDir, 'vendor'), { recursive: true });
  for(const name of ['peerjs.min.js','peerjs.LICENSE']){
    fs.copyFileSync(path.join(project,'vendor',name),path.join(outDir,'vendor',name));
  }
  console.log('Built ' + outPath + ' (' + Buffer.byteLength(output) + ' bytes)');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
