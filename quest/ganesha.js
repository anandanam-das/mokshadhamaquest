window.GaneshaScene = (() => {
  'use strict';
  const dialogue = [
    {speaker:'indra-dialogue', text:'О Махадев, взгляни! Все двенадцать залов открыты. Даже на Берегу прощания снова горят огни. Я думал, теперь в Обители воцарится покой…'},
    {speaker:'shiva', text:'Что же тревожит тебя, царь небес?'},
    {speaker:'indra-dialogue', text:'Семь грах приняли под свою опеку все двенадцать залов. А где же поселить Раху и Кету? Куда бы я их ни привёл, они расходятся в разные стороны.'},
    {speaker:'shiva', text:'Скажи, Индра, если взять за два конца одну нить и потянуть в разные стороны, сколько нитей окажется у тебя в руках?'},
    {speaker:'indra-dialogue', text:'Одна… Так вот почему мне не удаётся их примирить! Я всё это время искал для каждого своё место.'},
    {speaker:'shiva', text:'Раху и Кету всегда стоят друг против друга. Но взгляни на них вместе, и ты увидишь единую ось.'},
    {speaker:'shiva', text:'Нам поможет мой сын Ганеша. Его дар — трансцендентный разум. Он видит всю игру целиком, даже когда мы увлечены одной из её сторон.'},
    {speaker:'shiva', text:'А теперь посмотри на огни у берега. Позволь им уплыть. Мы отправляемся туда, откуда Ганеша наблюдает за игрой мира.'}
  ];
  const greeting = GaneshaData.greeting;
  const shore = new Image(), god = new Image();
  function prepare(){
    shore.src='assets/signs/locations/fine-pixel/pisces-ready.webp';
    god.src='assets/signs/characters/ganesha.webp';
    document.body.classList.add('at-shore');
  }
  const tau = Math.PI*2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Split the actual shore into tiles, then turn them edge-on in a spiral.
  function dissolve(canvas){
    if(reduced.matches || !shore.naturalWidth){canvas.remove();return;}
    const ctx=canvas.getContext('2d'), w=canvas.width=innerWidth,h=canvas.height=innerHeight;
    const side=Math.ceil(Math.max(w,h)/48), scale=Math.max(w/shore.width,h/shore.height);
    const sx=(shore.width-w/scale)/2, sy=(shore.height-h/scale)/2;
    const tiles=[];
    for(let y=0;y<h;y+=side)for(let x=0;x<w;x+=side){
      const dx=x+side/2-w/2,dy=y+side/2-h/2;
      const delay=Math.hypot(dx/w,dy/h)*.75+Math.random()*.13;
      tiles.push({x,y,dx,dy,delay});
    }
    const start=performance.now();
    function draw(now){
      const elapsed=(now-start)/1500;
      ctx.clearRect(0,0,w,h);
      for(const {x,y,dx,dy,delay} of tiles){
        const p=Math.max(0,(elapsed-delay)*2);
        if(p>=1)continue;
        const angle=1.55*p*p, c=Math.cos(angle),s=Math.sin(angle),r=1+p*p*.72;
        ctx.save();
        ctx.translate(w/2+r*(dx*c-dy*s),h/2+r*(dx*s+dy*c));
        ctx.rotate(angle);
        ctx.scale(Math.cos(p*Math.PI/2),1-p*p);
        ctx.globalAlpha=1-p*p;
        ctx.drawImage(shore,sx+x/scale,sy+y/scale,side/scale,side/scale,-side/2,-side/2,side+1,side+1);
        ctx.restore();
      }
      if(elapsed<1.2 && canvas.isConnected)requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw(start);
  }
  function cosmos(canvas,figure){
    const ctx=canvas.getContext('2d');
    const stars=Array.from({length:360},()=>[Math.random(),Math.random(),Math.random()*tau]);
    let last=-100, cx,cy,r,w,h;
    function resize(){
      const rect=figure.getBoundingClientRect(),box=canvas.getBoundingClientRect();
      const unit=Math.max(2,box.width/690);
      w=canvas.width=Math.ceil(box.width/unit);h=canvas.height=Math.ceil(box.height/unit);
      cx=w/2;cy=(rect.top-box.top+rect.height*.48)/unit;r=Math.min(w*.395,rect.height*.60/unit);
      last=-100;
      if(reduced.matches)draw(0);
    }
    function dot(x,y,size){ctx.fillRect(Math.round(x),Math.round(y),size,size);}
    function draw(now){
      if(!canvas.isConnected)return;
      if(!reduced.matches)requestAnimationFrame(draw);
      if(now-last<48)return;
      last=now;
      const t=now/1000;
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle='#fff7cb';
      for(const [x,y,a] of stars){
        ctx.globalAlpha=.52+.43*Math.sin(t*1.4+a);
        dot(x*w,y*h,1);
        if(a<.3){dot(x*w-1,y*h,1);dot(x*w+1,y*h,1);dot(x*w,y*h-1,1);dot(x*w,y*h+1,1);}
      }
      ctx.save();ctx.translate(cx,cy);
      ctx.fillStyle='#ffd193';
      for(let i=0;i<960;i++){
        const a=tau*i/960+t*.025, x=Math.cos(a),y=Math.sin(a);
        ctx.globalAlpha=.36;
        const petal=r*(.79+.18*Math.abs(Math.sin(8*a)));
        dot(x*petal,y*petal,1);
        if(i%2===0)dot(x*r,y*r,1);
        if(i%10===0)dot(x*r*.73,y*r*.73,1);
        if(i%60===0)dot(x*r*1.04-1,y*r*1.04-1,2);
      }
      const phase=t*.19-.4;
      for(let k=0;k<2;k++){
        const color=k?'#ffb869':'#80fbff';
        ctx.fillStyle=color;
        for(let j=140;j>=0;j--){
          const a=phase+k*Math.PI-j*.017;
          const x=r*1.1*Math.cos(a),y=r*.9*Math.sin(a);
          ctx.globalAlpha=(1-j/142)**2;
          dot(x,y,j<6?2:1);
          if(j===0){
            ctx.shadowColor=color;ctx.shadowBlur=10;
            for(let v=-4;v<=4;v++){dot(x+v,y,1);dot(x,y+v,1);}
            ctx.fillStyle='#fffde0';dot(x-1,y-1,3);ctx.shadowBlur=0;
          }
        }
      }
      ctx.restore();
    }
    resize();
    if(!reduced.matches)requestAnimationFrame(draw);
    figure.parentElement.addEventListener('animationend',resize,{once:true});
    const observer=new ResizeObserver(resize);
    observer.observe(canvas);observer.observe(figure);
    return ()=>observer.disconnect();
  }
  function enter(root,options){
    const {typeText,completeText,back,preview,state,save}=options;
    const scene=document.createElement('section');
    scene.className='ganesha-space';
    scene.innerHTML=`
      <canvas class="g-stars" aria-hidden="true"></canvas>
      <div class="g-stage">
        <h1>Пространство Ганеши</h1>
        <div class="g-figure"><img alt="Ганеша на лотосе"></div>
        <div class="g-message">
          <p></p>
          <div class="g-actions"><span></span><button class="btn btn-primary"></button></div>
        </div>
      </div>
      <button class="g-back">← К обители</button>
      <canvas class="g-transition" aria-hidden="true"></canvas>`;
    root.replaceChildren(scene);
    const find=s=>scene.querySelector(s);
    find('img').src=god.src;
    document.body.classList.remove('at-shore');
    const dispose=cosmos(find('.g-stars'),find('.g-figure'));
    function lessons(target){
      dispose();
      options.stopTyping();
      document.body.classList.remove('at-shore');
      window.showGaneshaCourse(root,options,target);
    }
    if(!options.replay && (preview || state.ganeshaIntroSeen)){
      lessons(preview);
      return;
    }
    dissolve(find('.g-transition'));
    let index=0;
    const next=find('.g-actions button');
    const leave=()=>{dispose();back();};
    find('.g-back').onclick=leave;
    function speak(){
      if(!scene.isConnected)return;
      find('.g-actions span').textContent=(index+1)+' / '+greeting.length;
      next.textContent='Показать весь текст';
      next.disabled=false;
      typeText(find('p'),greeting[index],()=>{
        next.textContent=index===greeting.length-1?'Приступить к урокам недвойственности':'Далее';
      });
    }
    next.disabled=true;
    setTimeout(speak,reduced.matches?0:1450);
    next.onclick=()=>{
      if(completeText())return;
      if(++index<greeting.length)return speak();
      state.ganeshaIntroSeen=true;
      save();
      lessons();
    };
  }
  return {dialogue,prepare,enter};
})();
