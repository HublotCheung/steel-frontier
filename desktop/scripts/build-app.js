/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const fs = require('fs');
const path = require('path');
const JavaScriptObfuscator = require('javascript-obfuscator');
const { minify } = require('html-minifier-terser');

(async () => {
  const root = path.resolve(__dirname, '..');
  const srcPath = path.resolve(root, '..', 'index.html');
  const outDir = path.join(root, 'app');
  const outPath = path.join(outDir, 'index.html');

  const src = fs.readFileSync(srcPath, 'utf8');
  const match = src.match(/<script>([\s\S]*)<\/script>/);
  if (!match) throw new Error('Game script not found in ' + srcPath);

  const obfuscated = JavaScriptObfuscator.obfuscate(match[1], {
    compact: true,
    controlFlowFlattening: true,
    controlFlowFlatteningThreshold: 0.12,
    deadCodeInjection: true,
    deadCodeInjectionThreshold: 0.03,
    debugProtection: false,
    disableConsoleOutput: true,
    identifierNamesGenerator: 'hexadecimal',
    log: false,
    numbersToExpressions: false,
    renameGlobals: false,
    selfDefending: false,
    simplify: true,
    splitStrings: true,
    splitStringsChunkLength: 6,
    stringArray: true,
    stringArrayCallsTransform: true,
    stringArrayCallsTransformThreshold: 0.5,
    stringArrayEncoding: ['base64'],
    stringArrayIndexShift: true,
    stringArrayRotate: true,
    stringArrayShuffle: true,
    stringArrayWrappersCount: 2,
    stringArrayWrappersChainedCalls: true,
    stringArrayWrappersParametersMaxCount: 4,
    stringArrayWrappersType: 'function',
    stringArrayThreshold: 0.75,
    transformObjectKeys: false,
    unicodeEscapeSequence: false,
    seed: 20261128
  }).getObfuscatedCode();

  if (obfuscated.includes('</script>')) throw new Error('Unexpected script terminator in obfuscated code');

  const merged = src.replace(/<script>[\s\S]*<\/script>/, '<script>\n' + obfuscated + '\n</script>');
  const output = await minify(merged, {
    collapseWhitespace: true,
    removeComments: true,
    minifyCSS: true,
    minifyJS: false,
    removeAttributeQuotes: false,
    removeEmptyAttributes: false,
    keepClosingSlash: true,
    caseSensitive: true,
    quoteCharacter: '"'
  });

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outPath, output);
  const i18nSrc = path.resolve(root, '..', 'i18n-data.js');
  const qrSrc = path.resolve(root, '..', 'vendor', 'qrcode.js');
  if (fs.existsSync(i18nSrc)) fs.copyFileSync(i18nSrc, path.join(outDir, 'i18n-data.js'));
  if (fs.existsSync(qrSrc)) {
    fs.mkdirSync(path.join(outDir, 'vendor'), { recursive: true });
    fs.copyFileSync(qrSrc, path.join(outDir, 'vendor', 'qrcode.js'));
  }
  console.log('Built ' + outPath + ' (' + output.length + ' bytes)');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
