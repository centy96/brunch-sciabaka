/* Acquerelli originali di Sciabaka, con il movimento usato nella home. */
(() => {
  const sheet = document.getElementById('shoal');
  const port = document.querySelector('.place span');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.min(1,Math.max(0,x));
  const shapes=[
    [[209,278],[116,428],[97,252,238,252,236,362,202,391,166,441,95,444]],
    [[234,422],[275,623],[194,399,331,399,335,647,219,654,222,548,185,481]],
    [[176,627],[57,471],[38,448,163,447,219,520,218,649,144,661,113,577,47,516]],
    [[77,810],[130,630],[22,615,121,614,141,627,144,647,146,747,124,836,24,839]],
    [[186,728],[153,881],[145,690,258,690,258,785,194,891,132,903,139,836]],
    [[257,905],[170,1065],[206,876,291,874,337,963,288,1001,154,1094,141,1076,205,979]],
    [[141,1003],[25,1119],[7,977,166,972,166,1030,104,1116,16,1145]]
  ];
  function sprite([head,tail,outline]){
    const x=tail[0]-head[0], y=tail[1]-head[1], length=Math.hypot(x,y);
    const c=document.createElement('canvas');
    c.width=240;c.height=Math.ceil(length+68);
    const ctx=c.getContext('2d');
    ctx.translate(120,34);ctx.rotate(Math.atan2(x,y));ctx.translate(-head[0],-head[1]);
    ctx.beginPath();
    for(let i=0;i<outline.length;i+=2)ctx.lineTo(outline[i],outline[i+1]);
    ctx.closePath();ctx.clip();ctx.drawImage(sheet,0,0);
    // Rendi trasparente la carta avorio una sola volta, prima di animare il pesce.
    const pixels=ctx.getImageData(0,0,c.width,c.height);
    const rgba=pixels.data;
    for(let i=0;i<rgba.length;i+=4) {
      const ink=clamp((246-(rgba[i]+rgba[i+1])/2)/80);
      rgba[i+3]*=ink;
    }
    ctx.putImageData(pixels,0,0);
    const bends=document.createElement('canvas');
    bends.width=c.width;bends.height=c.height;
    return {image:c,length,bends};
  }
  let sprites=[];
  // Il banco e l'apertura usano gli stessi profili, con un colpo di coda più veloce nel cerchio.
  function bend(fish,phase,amplitude,frequency,offset) {
    const c=fish.image, skin=fish.bends.getContext('2d');
    skin.clearRect(0,0,c.width,c.height);
    for(let row=0; row<c.height; row+=3){
      const along=clamp((row-offset)/fish.length);
      const shift=along*along*fish.length*amplitude*Math.sin(phase-along*frequency);
      skin.drawImage(c,0,row,c.width,3,shift,row,c.width,3);
    }
    return fish.bends;
  }

  function drawFish(ctx,id,x,y,angle,length,t,opacity=1){
    const fish=sprites[id];if(!fish || opacity<=0)return;
    const phase=t*(3.92+id*.135)+id*2.35;
    const u=length/(fish.length+20);
    ctx.save();ctx.translate(x,y);
    ctx.rotate(angle+Math.sin(phase-.31)*.045);
    ctx.scale(u,u);
    ctx.globalAlpha=opacity;
    ctx.drawImage(bend(fish,phase,.106,4.85,30),-120,-34);
    ctx.restore();
  }

  // Apertura del form Sciabaka, con arrivo sulla firma in alto a sinistra.
  const tau = Math.PI * 2;
  const ease = t => { t = clamp(t); return t*t*(3-2*t); };
  // Cerchi irregolari sovrapposti, con la grana dello stesso acquerello della home.
  function ripple(paper) {
    const c=document.createElement('canvas'), pen=c.getContext('2d');
    c.width=c.height=800;
    pen.translate(400,400);
    let seed=971;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    function arc(radius, thickness, alpha, phase, sweep, color) {
      pen.beginPath();
      for (let i=0;i<=420;i++) {
        const a=phase+i*sweep/420;
        const edge=4*Math.sin(a*3+1)+2.5*Math.sin(7*a)+1.4*Math.cos(21*a)+1.7*Math.sin(a*53);
        const r=radius+edge+random()*3;
        pen.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      }
      pen.lineWidth=thickness;
      pen.globalAlpha=alpha;
      pen.strokeStyle=color;
      pen.stroke();
    }
    for (let i=0;i<38;i++) {
      const t=random();
      arc(230+55*t,5+random()*19,.028,random()*tau,1+2*random(),'#4b8db9');
    }
    for(let i=0;i<25;i++){
      const radius=[195,224,276,305,337][i%5]+random()*4;
      arc(radius,1+random()*4,.065+random()*.09,random()*tau,.7+random()*2.2,'#326da1');
    }
    pen.globalCompositeOperation='source-atop';
    pen.globalAlpha=.72;
    pen.drawImage(paper,-410,-560,820,1245);
    pen.globalCompositeOperation='source-over';
    for(let i=0;i<490;i++) {
      const a=random()*tau, r=270+(random()-.5)*122;
      pen.fillStyle=i%3 ? '#336fa0' : '#bd832d';
      pen.globalAlpha=.04+random()*.22;
      pen.beginPath();
      pen.arc(Math.cos(a)*r,Math.sin(a)*r,.4+random()**3*3,0,tau);
      pen.fill();
    }
    return c;
  }

  function orbit(ctx,fish,angle,radius,scale,time,phase) {
    ctx.save();
    ctx.rotate(angle);
    ctx.translate(radius,0);
    ctx.rotate(Math.PI-.24+Math.sin(phase+time*6)*.055);
    ctx.scale(scale/fish.length,scale/fish.length);
    ctx.drawImage(bend(fish,phase+time*8,.16,4.6,34),-120,-34);
    ctx.restore();
  }

  async function openMenu(finish) {
    const root=document.documentElement;
    const layer=document.getElementById('ingresso');
    const logo=layer.querySelector('.firma');
    const sprigs=layer.querySelector('.rami');
    const paper=layer.querySelector('#carta');
    const stage=layer.querySelector('canvas');
    await Promise.all([logo.decode(),paper.decode(),sheet.decode()]);
    if(!root.classList.contains('apertura'))return;
    const ring=ripple(paper);
    const w=layer.clientWidth,h=layer.clientHeight;
    const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(1800000/(w*h)));
    stage.width=Math.round(w*dpr); stage.height=Math.round(h*dpr);
    const ctx=stage.getContext('2d');
    ctx.scale(dpr,dpr);
    ctx.translate(w/2,h/2);
    ctx.globalCompositeOperation='multiply';
    const radius=Math.min(w*.333,h*.32,226);
    const from=logo.getBoundingClientRect();
    const to=document.querySelector('.bar .brand img').getBoundingClientRect();
    const dx=to.x+to.width/2-from.x-from.width/2;
    const dy=to.y+to.height/2-from.y-from.height/2;
    const ratio=to.width/from.width;
    const start=performance.now();
    try {sessionStorage.setItem('sciabaka:brunch:natale:aperta','1');} catch {}
    function draw(now) {
      if(!root.classList.contains('apertura'))return;
      const t=(now-start)/1000;
      if(t>=1.89 || layer.clientWidth!==w || layer.clientHeight!==h)return finish();
      const bloom=ease(t/.48), open=ease((t-.68)/1.02);
      const lift=ease((t-.535)/.675);
      sprigs.style.opacity=1-ease((t-.47)/.36);
      const r=radius*(.86+.14*bloom+.12*t)+open*Math.hypot(w,h)*.47;
      const a=-1.85+1.48*t+.49*open;
      ctx.clearRect(-w/2,-h/2,w,h);
      ctx.save();
      ctx.rotate(.21*t);
      const area=r*1.52;
      ctx.globalAlpha=(.36+.64*bloom)*(1-ease((t-.72)/.86));
      ctx.drawImage(ring,-area,-area,area*2,area*2);
      ctx.restore();
      ctx.globalAlpha=ease(t/.2)*(1-ease((t-.8)/.72));
      orbit(ctx,sprites[0],a,r,radius*.61,t,0);
      orbit(ctx,sprites[5],a+Math.PI,r*.95,radius*.54,t,1.9);
      logo.style.transform='translate3d('+dx*lift+'px,'+dy*lift+'px,0) scale('+(1+(ratio-1)*lift)+')';
      if(t>=1.12 && !root.classList.contains('affiora'))root.classList.add('affiora');
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  // Brevi percorsi lungo la risacca ai lati dei titoli.
  function start() {
    sprites = shapes.map(sprite);
    if (window.fineApertura) openMenu(window.fineApertura).catch(window.fineApertura);
    const waters = [...document.querySelectorAll('[data-school]')].map(canvas => ({
      canvas, ctx:canvas.getContext('2d'), visible:false
    }));
    let frame = 0, last = 0, time = 0;

    function paint({canvas,ctx}) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(2,window.devicePixelRatio || 1);
      const phone = w <= 760;
      if (canvas.width !== Math.round(w*scale) || canvas.height !== Math.round(h*scale)) {
        canvas.width = Math.round(w*scale);
        canvas.height = Math.round(h*scale);
        ctx.setTransform(scale,0,0,scale,0,0);
      }
      ctx.clearRect(0,0,w,h);
      const size = phone ? Math.min(w*.085,42) : Math.min(w*.035,62);
      function swim(id, originX, originY, radiusX, radiusY, speed, phase, length) {
        const a = time*speed + phase;
        const x = w*(originX + radiusX*Math.cos(a));
        const y = h*(originY + radiusY*Math.sin(a));
        const heading = Math.atan2(-w*radiusX*Math.sin(a)*speed,-h*radiusY*Math.cos(a)*speed);
        // Sui telefoni il banco incornicia il nome del porto.
        const center = phone && canvas.dataset.school === 'opening' ? size*length*.46 : 0;
        drawFish(ctx,id,x+center*Math.sin(heading),y-center*Math.cos(heading),heading,size*length,time);
      }
      if (canvas.dataset.school === 'opening') {
        if (phone) {
          const margin = port.offsetLeft;
          if (margin < 30) return;
          const side = margin / (2*w);
          const travel = Math.min(.034, (margin - size) / (2*w));
          swim(0,side,.5,travel,.09,.28,.5,.76);
          swim(1,1-side,.5,travel,.09,-.26,1.8,.69);
        } else {
          const compact = w < 970;
          swim(0,compact ? .067 : .092,.77,compact ? .033 : .053,.105,.15,.68,1);
          swim(3,compact ? .157 : .198,.65,.019,.09,-.19,1.4,.59);
          swim(5,compact ? .89 : .854,.76,.048,.095,-.19,1.27,.88);
        }
      } else {
        swim(2,.12,.43,.045,.112,.23,1,.73);
        swim(4,.86,.61,.038,.16,-.15,3,.94);
      }
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (now-last < 32) return;
      time += Math.min(.06,(now-last)/1000);
      last = now;
      waters.forEach(water => {if (water.visible) paint(water)});
    }

    function refresh() {
      cancelAnimationFrame(frame);
      waters.forEach(paint);
      if (!document.hidden && !reduce.matches && waters.some(w => w.visible)) {
        frame = requestAnimationFrame(tick);
      }
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        waters.find(w => w.canvas === entry.target).visible = entry.isIntersecting;
      });
      refresh();
    });
    waters.forEach(w => observer.observe(w.canvas));
    window.addEventListener('resize',refresh);
    document.addEventListener('visibilitychange',refresh);
    reduce.addEventListener('change',refresh);
    refresh();
  }
  if (sheet.complete && sheet.naturalWidth) start();
  else if (!sheet.complete) {
    sheet.addEventListener('load',start,{once:true});
    sheet.addEventListener('error',()=>window.fineApertura?.(),{once:true});
  } else window.fineApertura?.();
})();
