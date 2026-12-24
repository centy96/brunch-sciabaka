/* La nevicata rimane tra l'acquerello e il testo del menù. */
(() => {
  const canvas = document.getElementById('neve');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!ctx) return;

  // Due piccoli timbri riutilizzabili, con una velatura azzurra sulla carta chiara.
  function stamp(crystal) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 64;
    const pen = tile.getContext('2d');
    pen.translate(32,32);
    if (crystal) {
      pen.lineCap = 'round';
      for (let i=0; i<6; i++) {
        pen.rotate(Math.PI/3);
        pen.moveTo(0,0); pen.lineTo(0,27);
        pen.moveTo(-7,20); pen.lineTo(0,13); pen.lineTo(7,20);
      }
      pen.lineWidth = 7;
      pen.strokeStyle = '#487faa80';
      pen.stroke();
      pen.lineWidth = 3.4;
      pen.strokeStyle = '#fff';
      pen.stroke();
    } else {
      const mist = pen.createRadialGradient(0,0,0,0,0,32);
      mist.addColorStop(0,'#fff');
      mist.addColorStop(.28,'#fff');
      mist.addColorStop(.47,'#f5faffeb');
      mist.addColorStop(.57,'#9ac7e884');
      mist.addColorStop(.7,'#85adc534');
      mist.addColorStop(1,'#437ba000');
      pen.fillStyle = mist;
      pen.fillRect(-32,-32,64,64);
    }
    return tile;
  }
  const snow = stamp(false), ice = stamp(true);
  const flakes = [];
  let w, h, frame, last, elapsed = 0;

  function fall(now) {
    frame = requestAnimationFrame(fall);
    if (now-last < 32) return;
    const dt = Math.min((now-last)/1000,.08);
    last = now;
    elapsed += dt;
    ctx.clearRect(0,0,w,h);
    const breeze = 12*Math.sin(elapsed*.53);
    for (const f of flakes) {
      f.y += dt*f.speed;
      if (f.y>h+16) { f.y=-16; f.x=Math.random()*w; }
      const x = f.x + breeze + 14*Math.cos(f.phase+elapsed*f.sway);
      const edge = Math.min(1,Math.abs(2*x/w-1)*1.6);
      ctx.globalAlpha = f.alpha*(.35+.65*edge);
      const s = f.size;
      if (f.crystal) {
        ctx.save();
        ctx.translate(x,f.y);
        ctx.rotate(f.phase+elapsed*f.spin);
        ctx.drawImage(ice,-s/2,-s/2,s,s);
        ctx.restore();
      } else {
        ctx.drawImage(snow,x-s/2,f.y-s/2,s,s);
      }
    }
  }

  function refresh() {
    cancelAnimationFrame(frame);
    if (reduce.matches || document.hidden) return;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(devicePixelRatio,2,Math.sqrt(1800000/(width*height)));
    canvas.width = Math.round(width*scale);
    canvas.height = Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    for (const f of flakes) { f.x *= width/w; f.y *= height/h; }
    w = width; h = height;
    const count = Math.min(225,Math.round(32+w*h/7700));
    flakes.length = Math.min(flakes.length,count);
    while (flakes.length < count) {
      const depth = Math.random(), crystal = flakes.length%7===0;
      flakes.push({
        x:Math.random()*w, y:Math.random()*h, crystal,
        size:crystal ? 12+depth*10 : 3+depth*7,
        speed:15+depth*36, alpha:.48+depth*.5,
        phase:Math.random()*2*Math.PI, sway:.42+Math.random()*.64,
        spin:Math.random()-.5
      });
    }
    last = performance.now();
    frame = requestAnimationFrame(fall);
  }
  window.addEventListener('resize',refresh);
  document.addEventListener('visibilitychange',refresh);
  reduce.addEventListener('change',refresh);
  refresh();
})();
