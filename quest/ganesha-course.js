window.showGaneshaCourse = function(root,options,target) {
  'use strict';
  const {state,progress,back,stopTyping}=options;
  const {signs,lessons}=GaneshaData;
  const assets='assets/signs/ganesha/';
  const icon='assets/signs/characters/ganesha.webp';
  const symbols=Array.from('♈♉♊♋♌♍♎♏♐♑♒♓');
  const el=(tag,cls='',text='')=>{
    const node=document.createElement(tag);
    node.className=cls;node.textContent=text;
    return node;
  };
  const btn=(label,handler,cls='btn btn-primary')=>{
    const node=el('button',cls,label);
    node.type='button';
    node.onclick=handler;
    return node;
  };
  function image(src,alt){
    const node=el('img');
    node.src=src;node.alt=alt;
    return node;
  }
  const page=el('section','ganesha-space g-course');
  const body=el('div','gc-body');
  page.append(body);root.replaceChildren(page);
  const axes=i=>'Раху — '+signs[i]+'\u00a0'+symbols[i]+'   ·   Кету — '+signs[(i+6)%12]+'\u00a0'+symbols[(i+6)%12];
  const pill=(label,fn)=>btn(label,fn,'gc-nav');
  function screen(label,fn,title){
    stopTyping();
    body.querySelectorAll('video').forEach(v=>v.pause());
    const heading=el('h1','',title);
    heading.tabIndex=-1;
    body.replaceChildren(pill(label,fn),heading);
    page.scrollTop=0;heading.focus({preventScroll:true});
  }
  function speech(lines){
    const row=el('div','gc-voice');
    const bubble=el('div','gc-bubble');
    for(const line of lines)bubble.append(el('p','',line));
    row.append(image(icon,'Ганеша'),bubble);
    return row;
  }
  function natalCharts(charts){
    const section=el('section','gc-natal');
    const pair=charts.length===2;
    const grid=el('div','gc-charts');
    const names=['Солнце','Луна','Марс','Меркурий','Юпитер','Венера','Сатурн','Раху','Кету','Лагна'];
    const codes=['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke','As'];
    const points=[[200,95],[100,34],[34,100],[100,200],[34,300],[100,366],[200,305],[300,366],[366,300],[300,200],[366,100],[300,34]];
    for(const c of charts){
      const item=el('section','gc-nativity');
      const head=el('header');
      head.append(image(assets+c.photo+'.webp',c.name),el('strong','',c.name),el('small','',c.birth.join(' ')));
      if(c.credit){
        const {author,url,version}=c.credit;
        const info=el('small','gc-credit');
        const source=el('a','',author),license=el('a','','CC BY-SA '+version);
        source.href=url;
        license.href='https://creativecommons.org/licenses/by-sa/'+version+'/';
        for(const link of [source,license]){link.target='_blank';link.rel='noopener noreferrer';}
        info.append('Фото · ',source);
        if(version)info.append(' · ',license);
        info.append(' · кадрировано');
        head.append(info);
      }
      item.append(head);
      const first=c.minutes.length<10?0:Math.floor(c.minutes[9]/1800);
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 400 400');
      svg.setAttribute('role','img');
      svg.setAttribute('aria-label','Карта по знакам · '+c.name);
      svg.innerHTML='<path d="M0 0L400 400M400 0L0 400M200 0L400 200L200 400L0 200Z" fill="none" stroke="#b99660" stroke-width="2"/>';
      function label(x,y,str,size,color){
        const t=document.createElementNS(svg.namespaceURI,'text');
        t.setAttribute('x',x);t.setAttribute('y',y);
        t.setAttribute('text-anchor','middle');t.setAttribute('fill',color);
        t.setAttribute('font-size',size);t.textContent=str;svg.append(t);
      }
      points.forEach(([x,y],k)=>{
        const sign=(first+k)%12;
        const group=c.minutes.flatMap((v,j)=>Math.floor(v/1800)===sign?[j]:[]);
        const rows=Math.ceil(group.length/2);
        const cy=y-rows*12;
        label(x,cy+6,sign+1,19,'#845221');
        group.forEach((j,n)=>{
          const dx=group.length%2&&n===group.length-1?0:n%2?17:-17;
          label(x+dx,cy+31+24*Math.floor(n/2),codes[j],21,j===7||j===8?'#933461':'#31255a');
        });
      });
      item.append(svg);
      const details=el('details');
      details.append(el('summary','','Все положения'));
      c.minutes.forEach((m,j)=>{
        const deg=Math.floor(m/60)%30+'°'+String(m%60).padStart(2,'0')+'′';
        const line=el('div','gc-position');
        line.append(el('span','',codes[j]+' · '+names[j]),el('b','',signs[Math.floor(m/1800)]+' '+deg));
        if(j===7||j===8)item.append(line.cloneNode(true));
        details.append(line);
      });
      item.append(details);grid.append(item);
    }
    section.append(grid,el('small','', 'Сидерический зодиак · Лахири · Истинные узлы. Цифры обозначают знаки от 1 (Овен) до 12 (Рыбы).'+(pair?' Время рождения неизвестно. Положения даны на 12:00 местного времени, без лагны и домов.':'')));
    return section;
  }
  function comparison(data){
    const section=el('section','gc-comparison');
    const table=el('table');
    table.append(el('caption','',data.title));
    const header=table.createTHead().insertRow(), rows=table.createTBody();
    const [names,...pairs]=data.rows;
    for(const name of names){
      const th=el('th','',name);
      th.scope='col';
      header.append(th);
    }
    for(const pair of pairs){
      const tr=rows.insertRow();
      pair.forEach((text,j)=>{
        const cell=tr.insertCell();
        cell.append(el('strong','gc-mobile-name',names[j]),text);
      });
    }
    section.append(el('h2','',data.heading),el('h3','',data.title),speech(data.body),table,speech(data.after));
    return section;
  }
  function methodology(method){
    const section=el('section','gc-method');
    section.append(el('h2','',method.title),speech(method.intro));
    for(const point of method.points){
      section.append(el('h3','',point.title));
      for(const line of point.body)section.append(el('p','',line));
    }
    return section;
  }
  function menu(){
    screen('← К обители',back,'Уроки недвойственности');
    const intro=el('div','gc-summary');
    intro.append(image(icon,'Ганеша'),el('span','','Пройдено '+state.ganeshaLessonStep+' из 12'));
    body.append(intro);
    if(state.ganeshaLessonStep===signs.length){
      const total=lessons.reduce((sum,l)=>sum+l.questions.length,0);
      const summary=el('section','gc-complete');
      summary.append(el('strong','','Серия завершена'),el('span','','Решено вопросов · '+total+' из '+total));
      summary.append(pill('Как анализировать Раху и Кету',()=>open(lessons.length-1,true,true)));
      if(DurgaExam.ready(state))summary.append(btn(state.durga?.award?'Итоги Ма Дурги':state.durga?'Продолжить экзамен':'К Ма Дурге',()=>openDurga(root,options)));
      body.append(summary);
    }
    signs.forEach((sign,i)=>{
      if(i%6===0)body.append(el('h2','gc-label',i===0?'Первая лекция':'Вторая лекция'));
      const lesson=lessons[i],done=i<state.ganeshaLessonStep;
      const round=progress.getRound(i)?.done || 0;
      const row=btn('',()=>open(i),'gc-entry'+(done?' done':i===state.ganeshaLessonStep?' current':''));
      row.disabled=!lesson || i>state.ganeshaLessonStep;
      const text=el('span');
      if(lesson)text.append(el('strong','',lesson.hero));
      text.append(el('span','',axes(i)));
      const label=!lesson?'Скоро':done?'Пройдено':row.disabled?'Закрыто':round===3?'Завершить':round?round+' / 3':'Начать';
      row.append(el('b','',String(i+1).padStart(2,'0')),text,el('small','',label));
      body.append(row);
      if(done){
        const review=pill('Открыть разбор',()=>open(i,true));
        review.classList.add('gc-review');
        review.setAttribute('aria-label','Открыть разбор · '+lesson.hero);
        body.append(review);
      }
    });
    body.append(pill('Повторить обращение Ганеши',()=>{
      GaneshaScene.prepare();
      GaneshaScene.enter(root,{...options,preview:null,replay:true});
    }));
  }
  function open(i,review=false,showMethod=false){
    const lesson=lessons[i];
    const replay=i<state.ganeshaLessonStep;
    const closingTitle=lesson.closingTitle || 'Наставление Ганеши';
    let step=replay?0:progress.getRound(i)?.done||0, mistakes=0;
    const heading=()=>screen('← Все уроки',menu,lesson.title);
    function material(){
      heading();
      const card=el('article','gc-card');
      card.append(natalCharts(lesson.charts));
      if(lesson.intro)card.append(speech(lesson.intro));
      card.append(el('h2','','Биография'));
      const videos=[];
      for(const block of lesson.blocks){
        if(Array.isArray(block)){
          block.forEach(line=>card.append(el('p','',line)));
        }else if(block.file){
          const fig=el('figure');
          const video=el('video');
          video.controls=true;video.playsInline=true;video.preload='metadata';
          if(block.aspect==='4:3')video.classList.add('gc-standard-video');
          video.src=assets+block.file;
          video.setAttribute('aria-label',block.title);
          video.onplay=()=>videos.forEach(v=>{if(v!==video)v.pause();});
          videos.push(video);
          fig.append(video,el('figcaption','',block.title));card.append(fig);
        }else if(block.photo){
          const extra=el('section','gc-extra');
          extra.append(el('h2','',block.title),image(assets+block.photo+'.webp',lesson.hero));
          block.body.forEach(line=>extra.append(el('p','',line)));
          card.append(extra);
        }else card.append(speech(block.speech));
      }
      card.append(btn(step===3?(lesson.closingTitle?'К разбору':'К наставлению'):step?'Продолжить тест':'Перейти к тесту',()=>question()));
      body.append(card);
    }
    function closing(){
      heading();
      const card=el('section','gc-card');
      if(lesson.comparison)card.append(el('p','gc-count','Тест пройден · 3 из 3'));
      card.append(el('h2','',closingTitle));
      if(lesson.charts?.length===2)card.append(natalCharts(lesson.charts));
      if(lesson.placements){
        const chart=el('section','gc-extra');
        chart.append(el('strong','',lesson.hero),el('p','',lesson.birth.join(' ')));
        const positions=el('ul');
        for(const line of lesson.placements)positions.append(el('li','',line));
        chart.append(positions);
        card.append(chart);
      }
      card.append(speech(lesson.closing));
      if(lesson.comparison)card.append(comparison(lesson.comparison));
      if(lesson.method)card.append(methodology(lesson.method));
      const finish=review?'К списку уроков':lesson.method&&!replay?'Завершить серию':i===10&&!replay?'Завершить и перейти к Тарковскому':'Завершить урок';
      card.append(btn(finish,()=>{
        if(review)return menu();
        if(!replay)progress.onProgress(i+1);
        if(!replay && i===11 && DurgaExam.ready(state))return openDurga(root,options);
        if(!replay && i===10)return open(i+1);
        menu();
        const next=body.querySelector('.gc-entry.current:not(:disabled)');
        if(next)next.focus({preventScroll:true});
      }));
      body.append(card);
    }
    function question(){
      if(step===3)return closing();
      heading();
      const q=lesson.questions[step];
      const card=el('section','gc-card');
      const counter=el('p','gc-count');
      const count=()=>counter.textContent='Вопрос '+(step+1)+' из 3   ·   Ошибки '+mistakes+' из 3';
      count();
      const answers=el('div','gc-answers'),reply=el('div','gc-reply');
      reply.setAttribute('aria-live','polite');
      const order=[0,1,2,3];
      for(let n=order.length-1;n>0;n--){
        const k=Math.floor(Math.random()*(n+1));
        [order[k],order[n]]=[order[n],order[k]];
      }
      order.forEach((value,pos)=>{
        const answer=btn('АБВГ'[pos]+'. '+q.choices[value],()=>{
          const correct=value===q.answer;
          answer.classList.add(correct?'right':'wrong');
          answer.disabled=true;
          if(correct){
            answers.querySelectorAll('button').forEach(b=>b.disabled=true);
            step++;
            if(!replay)progress.onRound(i,step,4);
          }else{
            mistakes++;count();
          }
          const exhausted=mistakes===3;
          if(exhausted){
            answers.querySelectorAll('button').forEach(b=>b.disabled=true);
            if(!replay)progress.onRound(i,0,4);
            mistakes=0;step=0;
          }
          const feedback=[el('strong','',correct?'Верно':exhausted?'Три ошибки. Начни тест заново.':'Попробуй ещё раз')];
          if(!lesson.useHints){
            const right='АБВГ'[order.indexOf(q.answer)]+'. '+q.choices[q.answer];
            feedback.push(el('p','','Правильный ответ — '+right));
          }
          reply.replaceChildren(...feedback,speech(correct||!lesson.useHints?q.explanation:[q.hint]));
          const next=btn(correct?(step===3?closingTitle:'Следующий вопрос'):exhausted?'Начать тест заново':'К вариантам ответа',()=>{
            if(correct||exhausted)question();
            else {answers.querySelector('button:enabled')?.focus({preventScroll:true});answers.scrollIntoView({block:'start'});}
          });
          reply.append(next);
          requestAnimationFrame(()=>reply.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
        },'gc-answer');
        answers.append(answer);
      });
      card.append(counter,el('p','gc-prompt',q.prompt),answers,reply,btn('← Вернуться к материалу',material,'btn btn-secondary'));
      body.append(card);
    }
    if(review && replay){
      closing();
      if(showMethod)body.querySelector('.gc-method')?.scrollIntoView({block:'start'});
    }else if(step)question();else material();
  }
  const jump=Number(target)-1;
  if(Number.isInteger(jump) && lessons[jump]){
    if(jump>state.ganeshaLessonStep)state.ganeshaLessonStep=jump;
    open(jump);
  }else menu();
};
