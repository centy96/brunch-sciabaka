/* Acquerelli originali di Sciabaka, con il movimento usato nella home. */
(() => {
  const sheet = document.getElementById('shoal');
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
    const bends=document.createElement('canvas');
    bends.width=c.width;bends.height=c.height;
    return {image:c,length,bends};
  }
  let sprites=[];
  function drawFish(ctx,id,x,y,angle,length,t,opacity=1){
    const fish=sprites[id];if(!fish || opacity<=0)return;
    const c=fish.image,k=length/220,phase=t*(3.92+id*.135)+id*2.35;
    const u=k*220/(fish.length+20);
    const skin=fish.bends.getContext('2d');
    skin.clearRect(0,0,c.width,c.height);
    ctx.save();ctx.translate(x,y);
    ctx.rotate(angle+Math.sin(phase-.31)*.045);
    ctx.scale(u,u);
    ctx.globalAlpha=opacity;
    for(let row=0; row<c.height; row+=3){
      const along=clamp((row-30)/fish.length);
      const shift=along*along*fish.length*.106*Math.sin(phase-along*4.85);
      skin.drawImage(c,0,row,240,3,shift,row,240,3);
    }
    ctx.drawImage(fish.bends,-120,-34);
    ctx.restore();
  }

  // Brevi percorsi lungo la risacca ai lati dei titoli.
  function start() {
    sprites = shapes.map(sprite);
    const waters = [...document.querySelectorAll('[data-school]')].map(canvas => ({
      canvas, ctx:canvas.getContext('2d'), visible:false
    }));
    let frame = 0, last = 0, time = 0;

    function paint({canvas,ctx}) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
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
        drawFish(ctx,id,x,y,heading,size*length,time);
      }
      if (canvas.dataset.school === 'opening') {
        if (phone) {
          swim(0,.19,24/h,.085,7/h,.23,.5,.92);
          swim(1,.861,24/h,.069,8/h,-.22,1.8,.72);
        } else {
          const inset = w < 970 ? .052 : 0;
          swim(0,.125-inset,.31,.061,.17,.15,.68,1.08);
          swim(3,.217-inset,.708,.05,.106,-.19,1.4,.59);
          swim(5,.869+inset,.57,.055,.24,-.19,1.27,.85);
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
  else sheet.addEventListener('load',start,{once:true});
})();
