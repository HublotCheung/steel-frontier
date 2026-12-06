// Local QR rendering and portable PNG field reports. No upload or QR service.
window.SiegeShare=function(app,kind,url,text){
  const t=(a,b)=>app.t(a,b),d=document.createElement('dialog');
  if(app.root.querySelector('.ic-share-dialog'))return;
  d.className='ic-share-dialog';d.dir=document.documentElement.dir;
  const title=kind==='result'?t('战绩卡片','Battle report'):kind==='source'?t('分享源码','Share source'):t('分享游戏','Share game');
  d.innerHTML='<h2></h2><canvas width="800" height="464"></canvas><textarea readonly rows="3"></textarea><div class="ic-share-actions"></div><output aria-live="polite"></output>';
  d.querySelector('h2').textContent=title;const input=d.querySelector('textarea');input.value=text+'\n'+url;input.setAttribute('aria-label',title);
  const card=d.querySelector('canvas'),g=card.getContext('2d'),qr=qrcode(0,'M');qr.addData(url);qr.make();
  const n=qr.getModuleCount(),step=7,code=document.createElement('canvas');code.width=code.height=(n+8)*step;
  const c=code.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,code.width,code.height);c.fillStyle='#10211b';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))c.fillRect((x+4)*step,(y+4)*step,step,step);
  g.fillStyle='#172e27';g.fillRect(0,0,800,464);g.fillStyle='#d4b779';g.fillRect(24,24,752,3);
  g.font='bold 18px monospace';g.fillText('STEEL FRONTIER   /   FIELD ATLAS',30,64);
  g.fillStyle='#f3edcb';g.font='bold 40px sans-serif';g.fillText(title,30,132,430);
  // Wrap translated prose by measured glyph width; RTL uses the right edge.
  const rtl=d.dir==='rtl';g.direction=rtl?'rtl':'ltr';g.textAlign=rtl?'right':'left';g.font='22px sans-serif';
  let line='',y=190;for(const ch of Array.from(text)){if(g.measureText(line+ch).width>416){g.fillText(line,rtl?450:30,y);line='';y+=33;}line+=ch;}if(line)g.fillText(line,rtl?450:30,y);
  g.direction='ltr';g.textAlign='left';g.imageSmoothingEnabled=false;g.drawImage(code,484,82,280,280);
  g.fillStyle='#b5c8b4';g.font='16px monospace';g.fillText('08  /  '+url,30,430,740);
  const actions=d.querySelector('.ic-share-actions'),status=d.querySelector('output');
  const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{try{await fn();}catch(e){if(e.name!=='AbortError'){input.select();status.textContent=t('请手动复制链接','Select and copy the link');}}};actions.append(b);};
  const download=(canvas,name)=>{const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download=name;a.click();};
  const copy=async()=>{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(input.value);else{input.select();if(!document.execCommand('copy'))throw Error('copy');}status.textContent=t('已复制分享内容','Share text copied');};
  button(t('复制链接','Copy link'),copy);
  button(t('保存二维码','Save QR code'),()=>download(code,'SteelFrontier-QR.png'));
  button(t('保存卡片','Save card'),()=>download(card,'SteelFrontier-'+kind+'.png'));
  button(t('系统分享','System share'),async()=>{if(!navigator.share)return copy();
    if(kind==='result'&&navigator.canShare){const blob=await new Promise(r=>card.toBlob(r,'image/png'));const files=[new File([blob],'SteelFrontier-report.png',{type:'image/png'})];if(navigator.canShare({files}))return navigator.share({title,text,files});}
    return navigator.share({title,text,url});});
  button(t('关闭','Close'),()=>d.close());
  app.root.append(d);app.keys.clear();app.sharing=true;d.onclose=()=>{app.sharing=false;d.remove();};d.showModal();
};
