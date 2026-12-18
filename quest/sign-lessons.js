(() => {
  'use strict';
  const {create,element,button,choiceButtons,choose}=window.MokshaLessons;
  const pending=new Map();
  const labels='АБВГДЕ';
  function questionLabel(card, index){
    const topic=card.title.split('·')[0].trim().replace('в Льве','во Льве');
    return topic+' · Вопрос '+(index+1)+' из '+card.questions.length;
  }
  function shuffledChoices(question,onChoose){
    const choices=question.options.map((text,index)=>({text:text.replace(/^[АБВГДABC][.)]\s*/,''),index}));
    for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
    return choiceButtons(choices.map((c,i)=>labels[i]+'. '+c.text),(index,item)=>onChoose(choices[index].index,item));
  }
  function appendMedia(parent,item){
    const figure=element('figure','course-media','');
    if(item.type==='image'){
      const img=document.createElement('img');img.src=item.src;img.alt=item.caption;img.loading='lazy';img.decoding='async';
      figure.append(img);
    }else if(item.type==='video'){
      const video=document.createElement('video');video.src=item.src;video.controls=true;video.preload='metadata';video.playsInline=true;
      video.addEventListener('play',()=>parent.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause();}));
      figure.append(video);
    }else if(item.type==='link'){
      const link=element('a','btn btn-secondary','Открыть видеоматериал');link.href=item.source;link.target='_blank';link.rel='noopener noreferrer';figure.append(link);
    }
    function caption(){
      const cap=element('figcaption','aries-caption','');
      if(item.source){const link=element('a','',item.caption||'Источник');link.href=item.source;link.target='_blank';link.rel='noopener noreferrer';cap.append(link);}
      else cap.textContent=item.caption||'';
      return cap;
    }
    figure.append(caption());parent.append(figure);
  }
  function readableFeedback(card){
    return [...new Set(card.questions.map(q=>q.explanation).filter(Boolean).concat(card.breakdown||[]))].join('\n\n');
  }
  function cardStep(card){
    return {title:card.title,play(ui){
      function material(){
        ui.board.replaceChildren();ui.note('');
        const portraits=element('div','course-portraits','');
        card.media.filter(m=>m.type==='image').forEach(m=>appendMedia(portraits,m));
        if(portraits.childElementCount)ui.board.append(portraits);
        (card.intro||[]).forEach(p=>ui.board.append(element('p','lesson-prompt',p)));
        ui.board.append(observation(card));
        card.media.filter(m=>m.type!=='image').forEach(m=>appendMedia(ui.board,m));
        const reading=element('section','aries-reading course-reading','');
        (card.reading||[]).forEach(block=>{
          if(block.type==='image'){appendMedia(reading,block);return;}
          if(block.type==='table'){
            const wrap=element('div','course-table-wrap','');const table=document.createElement('table');
            (block.rows||[]).forEach((row,index)=>{const tr=document.createElement('tr');row.forEach(value=>tr.append(element(index===0?'th':'td','',value)));table.append(tr);});
            wrap.append(table);reading.append(wrap);return;
          }
          const tag=block.type==='h3'?'h3':['quote','verse'].includes(block.type)?'blockquote':'p';
          reading.append(element(tag,block.type==='verse'?'course-verse':block.type==='quote'?'course-quote':'',block.text));
        });
        if(reading.childElementCount)ui.board.append(materialBlock(card,reading));
        ui.board.append(interpretation(card),window.MokshaLessons.navigationButton('Перейти к тесту',()=>question(ui.resume(card.questions.length)),true));
      }
      function question(index){
        ui.board.replaceChildren();ui.note('');
        const q=card.questions[index];
        ui.board.append(element('p','lesson-kicker',questionLabel(card,index)),element('p','lesson-prompt',q.prompt));
        let answered=false;
        const group=shuffledChoices(q,(sourceIndex,item)=>{
          if(answered)return;
          choose(group,item);
          if(sourceIndex!==q.answer){ui.mistake(q.hint ? 'Неверно. '+q.hint : 'Неверно. Вернись к материалу или попробуй другой вариант.');return;}
          answered=true;group.inert=true;
          if(index+1<card.questions.length){
            ui.checkpoint(index + 1, card.questions.length);
            ui.note(q.explanation?'Верно! '+q.explanation:'Верно!');
            const next=window.MokshaLessons.navigationButton('Следующий вопрос',()=>question(index+1),true);ui.board.append(next);ui.focusNext(next);
          }else ui.success(readableFeedback(card)||'Все вопросы задания пройдены.');
        });
        group.classList.add('lesson-answer-list');ui.board.append(group,window.MokshaLessons.navigationButton('← Вернуться к материалу',material));
      }
      const resume = ui.resume(card.questions.length);
      if (resume) question(resume); else material();
    }};
  }
  async function load(sign){
    if(!pending.has(sign))pending.set(sign,(async()=>{
      const response=await fetch('lessons/'+encodeURIComponent(sign)+'.json?v=28');
      if(!response.ok)throw new Error('Не удалось загрузить задания');
      const data=await response.json();
      if(!data.cards?.length||data.cards.some(c=>!c?.questions?.length))throw new Error('Материалы урока ещё готовятся');
      data.cards.forEach(c=>c.questions.forEach(q=>{if(!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)throw new Error('Не настроен ответ задания');}));
      return create({steps:data.cards.map(cardStep),location:data.location,listTitle:data.listTitle,finishTitle:data.room+' — восстановлено',finishText:'Все задания этого знака пройдены. Пора вернуться в обитель.'});
    })().catch(error=>{pending.delete(sign);throw error;}));
    return pending.get(sign);
  }

  function observation(card){
    const box=element('section','lesson-record sign-observation','');
    box.append(element('h3','',card.focus),element('p','',card.instruction));
    return box;
  }
  function materialBlock(card,reading){
    if(!card.readingLabel)return reading;
    const more=element('details','sign-source','');
    more.append(element('summary','',card.readingLabel),reading);
    return more;
  }
  function interpretation(card){
    const box=element('section','aries-reading sign-interpretation','');
    box.append(element('h3','',card.title.split(' · ')[0]),element('p','',card.meaning));
    return box;
  }
  window.MokshaSignLessons={observation,materialBlock,interpretation,load,shuffledChoices,questionLabel};
})();
