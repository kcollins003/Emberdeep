import base64
from playwright.sync_api import sync_playwright
JS = r'''(size, pad) => { const c=document.createElement('canvas'); c.width=c.height=size; const x=c.getContext('2d');
  x.fillStyle='#0a0706'; x.fillRect(0,0,size,size);
  const g=x.createRadialGradient(size/2,size*0.62,size*0.05,size/2,size*0.6,size*0.62); g.addColorStop(0,'#e2622b'); g.addColorStop(0.45,'#5a1f10'); g.addColorStop(1,'#0a0706'); x.fillStyle=g; x.fillRect(0,0,size,size);
  // floor tiles
  const ts=size/8; x.globalAlpha=0.16; x.strokeStyle='#000'; x.lineWidth=Math.max(1,size/128); for(let i=0;i<=8;i++){ x.beginPath(); x.moveTo(i*ts,0); x.lineTo(i*ts,size); x.stroke(); x.beginPath(); x.moveTo(0,i*ts); x.lineTo(size,i*ts); x.stroke(); } x.globalAlpha=1;
  x.imageSmoothingEnabled=false; const s=hd('hero', ORIGINS.warrior.pal), box=size*(1-pad*2), k=Math.floor(box/s.width)||1, w=s.width*k, off=(size-w)/2;
  x.fillStyle='rgba(0,0,0,0.45)'; x.beginPath(); x.ellipse(size/2, off+w*0.93, w*0.3, w*0.07, 0, 0, 6.283); x.fill();
  x.drawImage(s, Math.round(off), Math.round(off), w, w);
  return c.toDataURL('image/png'); }'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_page(); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400)
    for name,size,pad in [('icon-192',192,0.12),('icon-512',512,0.12),('icon-maskable-512',512,0.24),('apple-touch-icon',180,0.14),('favicon-32',32,0.02)]:
        d = page.evaluate(f"({JS})({size},{pad})"); open(f'web/icons/{name}.png','wb').write(base64.b64decode(d.split(',')[1]))
    b.close()
