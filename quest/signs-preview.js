(async () => {
'use strict';
const root=document.getElementById('previewRoot');
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const world=window.MOKSHA_SIGNS_WORLD;
const lessonParam = new URLSearchParams(location.search).get('lesson');
const directLocation = !local ? null : lessonParam === 'varuna' ? 'coast' : lessonParam === 'kailash' ? 'kailash' : null;
const previewVarunaTasks = directLocation === 'coast' && new URLSearchParams(location.search).get('all') === '1';
const previewTaurus = local && new URLSearchParams(location.search).get('taurus') === '1';
const previewGemini = local && new URLSearchParams(location.search).get('gemini') === '1';
const signOrder=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
const requestedSign=new URLSearchParams(location.search).get('sign');
const ganeshaPreview=local && new URLSearchParams(location.search).get('ganesha');
const examPreview=local && ['1','gift'].includes(new URLSearchParams(location.search).get('durga'));
const previewFinale = examPreview || !!ganeshaPreview || local && new URLSearchParams(location.search).get('finale') === '1';
const previewSign = previewFinale ? 'pisces' : local && signOrder.includes(requestedSign) ? requestedSign : null;
let storageKey=world.storageKey + (examPreview ? ":durga-test" : ['2','3','4','5','6','7','8','9','10','11','12'].includes(ganeshaPreview) ? ':ganesha-test-'+ganeshaPreview : previewFinale ? ':finale' : previewSign ? ':'+previewSign+'-walkthrough' : previewGemini ? ':gemini-walkthrough' : previewTaurus ? ':taurus-walkthrough' : directLocation ? ':' + directLocation + '-walkthrough' : '');
document.getElementById('resetPreview').hidden = !local;
if (!local) {
  try {
    const access = await checkSubscription();
    if (!access.hasSignsAccess) {
      location.replace('checking.html?block=signs');
      return;
    }
    storageKey = world.storageKey + ':' + access.telegramId;
    document.getElementById('onlinePreviewLabel').hidden = false;
    if (String(getUserState().telegramId) !== String(access.telegramId)) {
      location.replace('checking.html?block=signs');
      return;
    }
    const cabinet = document.getElementById('signsCabinetLink');
    if (isAdminTelegramId(access.telegramId)) {
      cabinet.href = 'admin.html';
      cabinet.setAttribute('aria-label', 'Кабинет администратора');
      cabinet.querySelector('span').textContent = 'Админка';
    }
    cabinet.hidden = false;
  } catch (error) {
    if (error.status === 401) location.replace('login.html');
    else root.textContent = 'Не удалось проверить доступ. Обнови страницу или попробуй позже.';
    return;
  }
}
if (getUserState().telegramId) setUserState({ activeBlock: 'signs' });
const signsSync = local ? null : createSignsSync(getUserState().telegramId);
if (signsSync) {
  root.textContent = 'Загружаем твой путь…';
  await signsSync.sync();
  root.textContent = '';
}
let saved;
try{saved=JSON.parse(localStorage.getItem(storageKey)||'{}');}catch{saved={};}
if(local && new URLSearchParams(location.search).get('restart')==='1'){saved={};localStorage.removeItem(storageKey);history.replaceState({},'',location.pathname);}
let state={entered:true,stage:['shiva','map','kailash','shiva-depths','coast','shiva-indra','indra','aries','mangala','indra-taurus','shukra','taurus','indra-gemini','budha','gemini','indra-cancer','cancer','indra-leo','leo','indra-virgo','virgo','indra-libra','libra','indra-scorpio','scorpio','indra-sagittarius','guru','sagittarius','shani','capricorn','aquarius','pisces','indra-capricorn','indra-aquarius','indra-pisces'].includes(saved.stage)?saved.stage:'shiva',bhriguFinished:(saved.bhriguFinished ?? saved.testBhriguFinished)===true,varunaFinished:(saved.varunaFinished ?? saved.testVarunaFinished)===true,indraJoined:saved.indraJoined===true,ariesRestored:saved.ariesRestored===true,taurusUnlocked:saved.taurusUnlocked===true,taurusRestored:saved.taurusRestored===true,geminiUnlocked:saved.geminiUnlocked===true,geminiRestored:saved.geminiRestored===true,cancerUnlocked:saved.cancerUnlocked===true,cancerRestored:saved.cancerRestored===true,leoUnlocked:saved.leoUnlocked===true,leoRestored:saved.leoRestored===true,virgoUnlocked:saved.virgoUnlocked===true,virgoRestored:saved.virgoRestored===true,libraUnlocked:saved.libraUnlocked===true,libraRestored:saved.libraRestored===true,scorpioUnlocked:saved.scorpioUnlocked===true,scorpioRestored:saved.scorpioRestored===true,sagittariusUnlocked:saved.sagittariusUnlocked===true,sagittariusRestored:saved.sagittariusRestored===true,capricornUnlocked:saved.capricornUnlocked===true,capricornRestored:saved.capricornRestored===true,aquariusUnlocked:saved.aquariusUnlocked===true,aquariusRestored:saved.aquariusRestored===true,piscesUnlocked:saved.piscesUnlocked===true,piscesRestored:saved.piscesRestored===true};
for (const key of ['kailash', 'varuna', ...signOrder]) {
  if (saved[key + 'Round']) state[key + 'Round'] = saved[key + 'Round'];
  if (saved[key + 'LectureHeard'] === true) state[key + 'LectureHeard'] = true;
}
state.ganeshaLessonStep=saved.ganeshaLessonStep || 0;
state.ganeshaRound=saved.ganeshaRound;
state.durga=saved.durga;
state.ganeshaIntroSeen=saved.ganeshaIntroSeen===true;
state.kailashLessonStep = saved.kailashLessonStep;
state.varunaLessonStep = saved.varunaLessonStep;
state.ariesLessonStep = saved.ariesLessonStep;
state.taurusLessonStep = saved.taurusLessonStep;
state.geminiLessonStep = saved.geminiLessonStep;
const varunaStepParam = local ? new URLSearchParams(location.search).get('varunaStep') : null;
if (varunaStepParam !== null && /^\d+$/.test(varunaStepParam)) {
  state.stage = 'coast';
  state.bhriguFinished = true;
  state.varunaFinished = false;
  state.varunaLessonStep = Number(varunaStepParam);
}
const previewAries = local && new URLSearchParams(location.search).get('aries') === '1';
if (previewAries) {
  state.stage = 'aries';
  state.bhriguFinished = true;
  state.varunaFinished = true;
  state.indraJoined = true;
}
if (previewTaurus) {
  state.stage = 'taurus';
  state.bhriguFinished = true;
  state.varunaFinished = true;
  state.indraJoined = true;
  state.ariesRestored = true;
  state.taurusUnlocked = true;
}
if (previewGemini) {
  state.stage = 'gemini';
  state.bhriguFinished = true;
  state.varunaFinished = true;
  state.indraJoined = true;
  state.ariesRestored = true;
  state.taurusUnlocked = true;
  state.taurusRestored = true;
  state.geminiUnlocked = true;
}
for(const sign of ['cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'])state[sign+'LessonStep']=saved[sign+'LessonStep'];
if(previewSign){
  state.stage=previewSign;state.bhriguFinished=true;state.varunaFinished=true;state.indraJoined=true;
  for(const sign of signOrder.slice(0,signOrder.indexOf(previewSign))){state[sign+'Unlocked']=true;state[sign+'Restored']=true;}
  state[previewSign+'Unlocked']=true;
}
if(local){
  const label=el('label','course-preview-select','Комната для проверки');
  const select=document.createElement('select');select.setAttribute('aria-label','Комната для проверки');
  const names=['Овен','Телец','Близнецы','Рак','Лев','Дева','Весы','Скорпион','Стрелец','Козерог','Водолей','Рыбы'];
  signOrder.forEach((sign,index)=>{const option=el('option','',names[index]);option.value=sign;select.append(option);});
  select.value=previewSign||(['aries','taurus','gemini'].includes(state.stage)?state.stage:'cancer');
  select.addEventListener('change',()=>{location.href='signs-preview.html?sign='+encodeURIComponent(select.value);});
  label.append(select);document.querySelector('.topbar').insertBefore(label,document.getElementById('resetPreview'));
}
const companion = window.createSignsCompanion(storageKey, () => state);
let revealGeneration=0;
function setView(intro) {
  document.body.classList.toggle('intro-active',intro);
  document.querySelector('.topbar').hidden=intro;
  companion.show(!intro);
}
let dialogue=null,returnFocus=null,typeTimer=null,finishTyping=null;
let stopStorySpeech = () => {};
function stopTyping(){clearInterval(typeTimer);typeTimer=null;finishTyping=null;stopStorySpeech();}
function typeText(node,text,done,speaker,options){
 stopTyping();node.textContent='';node.setAttribute('aria-label',text);node.setAttribute('aria-live','off');
 let i=0;
 const finish=()=>{clearInterval(typeTimer);typeTimer=null;node.textContent=text;finishTyping=null;stopStorySpeech();done?.();};
 finishTyping=finish;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
 if(speaker)stopStorySpeech=animateSpeech(speaker,text,options);
 typeTimer=setInterval(()=>{i+=2;node.textContent=text.slice(0,i);if(i>=text.length)finish();},28);
}
const dialog=document.getElementById('storyDialog');
function save(){
  if (signsSync) signsSync.save(state);
  else localStorage.setItem(storageKey,JSON.stringify(state));
}
function button(text,fn,className='',immediate=false){const b=document.createElement('button');b.textContent=text;b.className='btn '+(className==='primary'?'btn-primary':className||'btn-secondary');if(immediate){b.addEventListener('click',fn);return b;}return window.MokshaLessons.bindNavigation(b,fn);}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
function startStory(kind) {
  setView(true);
  returnFocus=document.activeElement;
  const scenes={
    shiva:world.shivaIntro,
    'shiva-depths':world.shivaDepths,
    'shiva-indra':world.shivaIndra,
    indra:world.indraMeeting,
    'indra-taurus':world.indraTaurus,
    'indra-gemini':world.indraGemini,
    'indra-cancer':world.indraCancer,
    'indra-leo':world.indraLeo,
    'indra-virgo':world.indraVirgo,
    'indra-libra':world.indraLibra,
    'indra-scorpio':world.indraScorpio,
    'indra-sagittarius':world.indraSagittarius,
    'indra-capricorn':world.indraCapricorn,
    'indra-aquarius':world.indraAquarius,
    'indra-pisces':world.indraPisces,
    'indra-ganesha':GaneshaScene.dialogue
  };
  dialogue={kind,index:0,lines:scenes[kind]};
  renderStory();
  if(!dialog.open)dialog.showModal();
}
function continueWithIndra(kind) {
  stopTyping();
  ++revealGeneration;
  state.stage=kind;
  save();
  root.replaceChildren();
  startStory(kind);
}
function afterRestoration(room, kind) {
  const generation=++revealGeneration;
  setTimeout(()=>{
    if(generation!==revealGeneration || state.stage!==room)return;
    continueWithIndra(kind);
  },1800);
}

const courseRooms={
  cancer:{name:'Рака',next:'leo'},leo:{name:'Льва',next:'virgo'},virgo:{name:'Девы',next:'libra'},
  libra:{name:'Весов',next:'scorpio'},scorpio:{name:'Скорпиона',next:'sagittarius'},sagittarius:{name:'Стрельца',next:'capricorn'},
  capricorn:{name:'Козерога',next:'aquarius'},aquarius:{name:'Водолея',next:'pisces'},pisces:{name:'Рыб'}
};
function lessonProgress(key) {
  const field = key + 'Round';
  const stepKey = key + 'LessonStep';
  return {
    getRound: index => state[field]?.step === index ? state[field] : null,
    onRound(index, done, total) {
      if (index !== (state[stepKey] || 0)) return;
      const attempt = (state[field]?.attempt || 0) + (done === 0 ? 1 : 0);
      state[field] = { step: index, done, total, attempt };
      save();
    },
    onProgress(step) {
      if (step <= (state[stepKey] || 0)) return;
      state[stepKey] = step;
      delete state[field];
      save();
    },
  };
}

function lessonList(game, key, options) {
  const panel = game.createTaskList({...options, round: state[key + 'Round']});
  const content = panel.querySelector('.kailash-tasks-content');
  const flag = key + 'LectureHeard';
  // Preserve access for pupils who started before lecture checks were added.
  const required = !state[flag] && !options.completed && !options.progress;
  const locked = required ? [...content.querySelectorAll('button:enabled')] : [];
  for (const button of locked) button.disabled = true;
  const scroll = el('section','lecture-scroll');
  const title = el('strong', '', 'Свиток учения');
  const instruction = el('p', '', 'Прослушай лекцию по теме урока, затем отметь её здесь.');
  const label = el('label');
  const box = el('input');
  box.type = 'checkbox';
  label.append(box, el('span', '', 'Я прослушал лекцию'));
  scroll.append(title, instruction, label);
  content.prepend(scroll);
  function confirmed() {
    box.checked = true;
    box.disabled = true;
    instruction.hidden = true;
    scroll.classList.add('is-heard');
    for (const button of locked) button.disabled = false;
  }
  if (state[flag]) confirmed();
  box.addEventListener('change', () => {
    if (!box.checked) return;
    state[flag] = true;
    save();
    confirmed();
  });
  return panel;
}

// The hall's shortcut must respect the same gate as individual task buttons.
function needsLecture(key) {
  if (state[key+'LectureHeard'] || state[key+'Restored'] || state[key+'LessonStep'] > 0) return false;
  const list = root.querySelector('.kailash-tasks');
  if (list) showLocationTaskList(list);
  return true;
}

function mountCourseTasks(sign,renderRoom,card){
  const info=courseRooms[sign];
  if(state[sign+'Restored']){
    card.querySelectorAll('.btn').forEach(node=>node.remove());
    if(info.next)card.append(button('Продолжить с Индрой',()=>continueWithIndra('indra-'+info.next),'primary'));
    else if(sign==='pisces')card.append(button('Поговорить с Индрой',openFinale,'primary'));
    else card.append(button('Вернуться в обитель',()=>{state.stage='map';save();renderMap();},'primary'));
  }
  const notice=el('p','course-load-status','Загружаем список заданий…');notice.setAttribute('role','status');card.append(notice);
  return window.MokshaSignLessons.load(sign).then(lesson=>{
    if(state.stage!==sign||!card.isConnected)return;
    notice.remove();
    root.append(lessonList(lesson,sign,{progress:state[sign+'LessonStep'],completed:state[sign+'Restored'],preview:local,
      onSelect:(startAt,progressFrom=0)=>openCourseLesson(sign,renderRoom,startAt,progressFrom),open:true}));
  }).catch(()=>{
    if(!card.isConnected)return;
    notice.textContent='Не удалось загрузить задания. Проверь соединение и попробуй ещё раз.';
    notice.append(button('Повторить',()=>{notice.remove();mountCourseTasks(sign,renderRoom,card);}));
  });
}
async function openCourseLesson(sign,renderRoom,startAt=state[sign+'LessonStep']||0,progressFrom=0){
  if (needsLecture(sign)) return;
  stopTyping();const generation=++revealGeneration;
  try{
    const lesson=await window.MokshaSignLessons.load(sign);
    if(generation!==revealGeneration||state.stage!==sign)return;
    setView(false);save();
    lesson.render(root,{startAt,progressFrom,onTasks:()=>showHallTasks(renderRoom),
      onSuccess:companion.celebrate,
      ...lessonProgress(sign),
      onFinish:()=>{
        state[sign+'Restored']=true;delete state[sign+'LessonStep'];save();renderRoom();
        const scene=root.querySelector('.location-scene');const image=scene?.querySelector('img');
        if(image){
          const ready=image.src;image.src=ready.replace('-ready','-ruined');scene.classList.add('is-restoring');
          const magic=el('div','aries-magic-overlay');scene.append(magic);
          setTimeout(()=>{image.src=ready;},650);
          setTimeout(()=>{magic.remove();scene.classList.remove('is-restoring');},1650);
        }
        const next=courseRooms[sign].next;if(next)afterRestoration(sign,'indra-'+next);
        else if(sign==='pisces'){
          const ticket=++revealGeneration;
          setTimeout(()=>{if(ticket===revealGeneration && state.stage==='pisces')openFinale();},1800);
        }
      }
    });
  }catch{
    if(state.stage!==sign)return;
    const message=el('p','lesson-feedback','Не удалось открыть урок. Попробуй ещё раз.');message.setAttribute('role','status');root.prepend(message);
  }
}

function openFinale(){
  if(!state.piscesRestored)return;
  ++revealGeneration;
  stopTyping();
  root.replaceChildren();
  window.scrollTo(0,0);
  GaneshaScene.prepare();
  dialog.setAttribute('aria-label','Индра и Шива');
  startStory('indra-ganesha');
}
function enterExam(){
 setView(true);
 openDurga(root,{state,save,typeText,stopTyping,completeText:()=>{if(!finishTyping)return false;finishTyping();return true},
 back:()=>{state.stage='map';save();renderMap()}});
}
function enterGanesha(preview,replay=false){
  setView(true);
  window.scrollTo(0,0);
  GaneshaScene.enter(root,{typeText,stopTyping,preview,replay,state,save,progress:lessonProgress('ganesha'),completeText:()=>{if(!finishTyping)return false;finishTyping();return true;},
    back:()=>{stopTyping();state.stage='map';save();renderMap();}});
}

function renderStory() {
  const line=dialogue.lines[dialogue.index];
  const shiva=document.getElementById('storyPortrait');
  const indra=document.getElementById('storyIndra');
  const meeting=dialogue.kind.startsWith('indra');
  const speaker=meeting ? line.speaker : 'shiva';
  const addressingPlayer=speaker==='indra-idle';
  shiva.hidden=addressingPlayer;
  indra.hidden=!meeting;
  dialog.classList.toggle('indra-meeting',meeting && !addressingPlayer);
  shiva.classList.toggle('story-listening',speaker!=='shiva');
  indra.classList.toggle('story-listening',speaker==='shiva');
  indra.classList.toggle('facing-shiva',speaker==='indra-dialogue');
  if(meeting)indra.src='assets/signs/characters/'+(addressingPlayer?'indra-idle':'indra-dialogue')+'.webp';
  const next=document.getElementById('storyNext');
  const lastLabels={'indra-ganesha':'К Ганеше','shiva-indra':'Призвать Индру',indra:'К обители','indra-taurus':'К обители','indra-gemini':'К обители','indra-cancer':'К обители','indra-leo':'К обители','indra-virgo':'К обители','indra-libra':'К обители','indra-scorpio':'К обители','indra-sagittarius':'К обители','indra-capricorn':'К обители','indra-aquarius':'К обители','indra-pisces':'К обители'};
  next.textContent='Показать весь текст';
  typeText(document.getElementById('storyText'),meeting?line.text:line,()=>{
    next.textContent=dialogue.index<dialogue.lines.length-1?'Далее':(lastLabels[dialogue.kind]||'Открыть обитель');
  },speaker==='shiva'?shiva:indra);
  document.getElementById('storyCounter').textContent=(dialogue.index+1)+' / '+dialogue.lines.length;
}
document.getElementById('storyNext').addEventListener('click',()=>{
  if(finishTyping){finishTyping();return;}
  if(++dialogue.index<dialogue.lines.length){renderStory();return;}
  const kind=dialogue.kind;
  if(kind==='shiva-indra'){
    state.stage='indra';
    save();
    startStory('indra');
    return;
  }
  dialog.close();
  dialogue=null;
  if(kind==='indra-ganesha'){
    dialog.setAttribute('aria-label','Начало пути');
    enterGanesha(null,true);
    return;
  }
  if(kind==='indra')state.indraJoined=true;
  if(kind==='indra-taurus')state.taurusUnlocked=true;
  if(kind==='indra-gemini')state.geminiUnlocked=true;
  if(kind==='indra-cancer')state.cancerUnlocked=true;
  if(kind==='indra-leo')state.leoUnlocked=true;
  if(kind==='indra-virgo')state.virgoUnlocked=true;
  if(kind==='indra-libra')state.libraUnlocked=true;
  if(kind==='indra-scorpio')state.scorpioUnlocked=true;
  if(kind==='indra-sagittarius')state.sagittariusUnlocked=true;
  const lateSign=kind.slice(6);
  if(kind.startsWith('indra-')&&Object.hasOwn(lateRooms,lateSign))state[lateSign+'Unlocked']=true;
  state.stage='map';
  save();
  renderMap(kind==='shiva');
});
dialog.addEventListener('cancel',event=>event.preventDefault());
dialog.addEventListener('close',()=>{stopTyping();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});});
if(local)document.getElementById('resetPreview').addEventListener('click',()=>{if(dialog.open)dialog.close();state={entered:true,stage:'shiva'};localStorage.removeItem(storageKey);if(previewSign||previewTaurus||previewGemini){location.reload();return;}if(directLocation)renderLocation(directLocation,{tasksOpen:true});else render();});
function render(){
 stopTyping();root.replaceChildren();
 if(state.stage==='kailash')renderLocation('kailash');
 else if(state.stage==='map')renderMap();
 else if(state.stage==='coast')renderLocation('coast');
 else if(state.stage==='indra')startStory('indra');
 else if(state.stage==='aries')renderAriesHall();
 else if(state.stage==='mangala')renderMangalaRooms();
 else if(state.stage==='shukra')renderShukraRooms();
 else if(state.stage==='taurus')renderTaurusKitchen();
 else if(state.stage==='indra-taurus')startStory('indra-taurus');
 else if(state.stage==='indra-gemini')startStory('indra-gemini');
 else if(state.stage==='budha')renderBudhaRooms();
 else if(state.stage==='gemini')renderGeminiHall();
 else if(state.stage==='indra-cancer')startStory('indra-cancer');
 else if(state.stage==='cancer')renderCancerBaths();
 else if(state.stage==='indra-leo')startStory('indra-leo');
 else if(state.stage==='leo')renderLeoHall();
 else if(state.stage==='indra-virgo')startStory('indra-virgo');
 else if(state.stage==='virgo')renderVirgoHall();
 else if(state.stage==='indra-libra')startStory('indra-libra');
 else if(state.stage==='libra')renderLibraHall();
 else if(state.stage==='indra-scorpio')startStory('indra-scorpio');
 else if(state.stage==='scorpio')renderScorpioHall();
 else if(state.stage==='indra-sagittarius')startStory('indra-sagittarius');
 else if(state.stage==='guru')renderGuruRooms();
 else if(state.stage==='sagittarius')renderSagittariusHall();
 else if(state.stage==='shani')renderShaniRooms();
 else if(Object.hasOwn(lateRooms,state.stage))renderLateHall(state.stage);
 else if(state.stage.startsWith('indra-')&&Object.hasOwn(lateRooms,state.stage.slice(6)))startStory(state.stage);
 else startStory(state.stage==='shiva-indra'?'shiva-indra':state.stage==='shiva-depths'?'shiva-depths':'shiva');
}
function addMapLabel(node, name) {
  const label=el('span','village-building-label signs-building-label',name);
  label.setAttribute('aria-hidden','true');
  node.append(label);
}
async function renderMap(reveal=false){
 const generation=++revealGeneration;
 stopTyping();setView(false);root.replaceChildren();
 const map=el('div','world-map');map.setAttribute('aria-label','Карта обители второго блока');
 const heading=el('div','section-heading signs-map-heading');
 heading.append(el('h2','','MOKSHA DHAMA QUEST'),el('p','section-subheading','Раси-таттва · блок 2'));
 const layout=el('div','map-only');layout.append(map);root.append(heading,layout);
 for(const [id,pos] of Object.entries(world.layout)){
  const building=planetBuildings[id];
  const previousRoom=id==='mangala'&&state.ariesRestored ? renderMangalaRooms
    : id==='shukra'&&state.taurusRestored ? renderShukraRooms
    : id==='budha'&&state.geminiRestored ? renderBudhaRooms
    : id==='chandra'&&state.cancerRestored ? renderCancerBaths
    : id==='surya'&&state.leoRestored ? renderLeoHall
    : id==='guru'&&state.sagittariusRestored ? renderGuruRooms
    : id==='shani'&&state.capricornUnlocked ? renderShaniRooms : null;
  const node=previousRoom
    ? button('',previousRoom,'map-building map-building-open')
    : el('div','map-building');
  node.style.left=pos[0]+'%';node.style.top=pos[1]+'%';node.style.width=id==='surya'?'30%':'24%';
  const img=el('img');img.src='assets/village/buildings/'+building.file+'.webp';img.alt=id==='mangala'?world.mangalaBuildingName:id==='chandra'?world.chandraBuildingName:building.name;node.append(img);
  addMapLabel(node,img.alt);
  map.append(node);
 }
 const target=!state.bhriguFinished ? 'kailash' : !state.varunaFinished ? 'coast'
   : signOrder.find(sign=>!state[sign+'Restored']);
 const markerClass={pisces:' sagittarius-call',aquarius:' shani-call',capricorn:' shani-call',sagittarius:' sagittarius-call',scorpio:' aries-call',libra:' taurus-call',virgo:' gemini-call',leo:' leo-call',cancer:' cancer-call',gemini:' gemini-call',taurus:' taurus-call',aries:' aries-call',coast:' coast-call',kailash:''};
 const markerLabel={pisces:planetBuildings.guru.name,aquarius:planetBuildings.shani.name,capricorn:planetBuildings.shani.name,sagittarius:planetBuildings.guru.name,scorpio:world.mangalaBuildingName,libra:planetBuildings.shukra.name,virgo:planetBuildings.budha.name,leo:planetBuildings.surya.name,cancer:world.chandraBuildingName,gemini:planetBuildings.budha.name,taurus:planetBuildings.shukra.name,aries:world.mangalaBuildingName,coast:'Побережье',kailash:'Кайлас'};
 for(const id of ['kailash','coast']){
  const completed=id==='kailash'?state.bhriguFinished:state.varunaFinished;
  if(!completed || id===target)continue;
  const revisit=button('',()=>renderLocation(id),'kailash-call location-revisit'+markerClass[id]);
  revisit.setAttribute('aria-label',markerLabel[id]);
  addMapLabel(revisit,markerLabel[id]);
  map.append(revisit);
 }
 if(!target){
   const portal=button('✦  Пространство Ганеши',()=>{setView(true);GaneshaScene.prepare();enterGanesha();},'primary');
   portal.classList.add('ganesha-portal');
   heading.append(portal);
   if(DurgaExam.ready(state)){
     const exam=state.durga;
     const label=!exam?'Экзамен Ма Дурги':exam.phase==='results'?'Итоги Ма Дурги':
       exam.phase==='play'||exam.phase==='intro'?'Продолжить · '+DurgaData.trials[exam.j].attr+' · Задание '+(exam.i+1):
       exam.phase==='review'?'Разбор · '+DurgaData.trials[exam.j].attr:'Продолжить у Ма Дурги';
     heading.append(button(label,enterExam,'primary'));
   }
   return;
 }
 const marker=button('',()=>{
  if(target==='coast' && pendingDepths){
   pendingDepths=false;
   return startStory('shiva-depths');
  }
  if(target==='aries' && !state.indraJoined)return startStory(saved.stage==='indra'?'indra':'shiva-indra');
  if(signOrder.indexOf(target)>0 && !state[target+'Unlocked'])return continueWithIndra('indra-'+target);
  if(target==='aries'||target==='scorpio')renderMangalaRooms();
  else if(target==='taurus'||target==='libra')renderShukraRooms();
  else if(target==='gemini'||target==='virgo')renderBudhaRooms();
  else if(target==='cancer')renderCancerBaths();
  else if(target==='leo')renderLeoHall();
  else if(target==='sagittarius'||target==='pisces')renderGuruRooms();
  else if(target==='capricorn'||target==='aquarius')renderShaniRooms();
  else renderLocation(target);
 },'kailash-call'+markerClass[target]);
 marker.setAttribute('aria-label',markerLabel[target]);
 addMapLabel(marker,markerLabel[target]);
 marker.disabled=true;
 map.append(marker);
 const enable=()=>{
  if(generation!==revealGeneration||!map.isConnected)return;
  marker.disabled=false;
  marker.classList.add('is-calling');
 };
 if(!reveal){enable();return;}
 map.setAttribute('aria-busy','true');
 const cover=el('img','rashi-cloud-cover');cover.src='assets/village/clouds/cloud-cover-play.webp';cover.alt='';map.append(cover);
 const clouds=el('div','village-clouds');clouds.setAttribute('aria-hidden','true');
 for(const [n,x,y,size]of [[1,22,24,55],[2,74,20,48],[3,50,50,62],[4,20,76,50],[5,78,74,46]]){
  const puff=el('img','village-cloud-puff village-cloud-puff-'+n);
  puff.src='assets/village/clouds/cloud-puff-'+n+'-play.webp';puff.alt='';puff.style.left=x+'%';puff.style.top=y+'%';puff.style.width=size+'%';clouds.append(puff);
 }
 map.append(clouds);
 // Load the actual first-block clouds and all buildings before starting the reveal.
 await Promise.all([...map.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
 if(generation!==revealGeneration||!map.isConnected)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const finish=()=>{if(generation!==revealGeneration||!map.isConnected)return;cover.remove();clouds.remove();map.removeAttribute('aria-busy');enable();};
 if(reduced){finish();return;}
 setTimeout(()=>{
  if(generation!==revealGeneration||!map.isConnected)return;
  cover.classList.add('village-ground-whiteout');
  clouds.classList.add('village-clouds-disperse');
  setTimeout(finish,1800);
 },650);
}
function animateLandscape(scene, kailash) {
  const landscape = scene.querySelector('.location-landscape');
  const teacher = scene.querySelector('.teacher-figure');
  function addLayer(className) {
    const layer = landscape.cloneNode(true);
    layer.classList.add(className);
    layer.setAttribute('aria-hidden', 'true');
    layer.querySelector('img').alt = '';
    scene.insertBefore(layer, teacher);
  }

  addLayer('wind-canopy');
  if (kailash) {
    addLayer('wind-meadow');
    const clouds=el('div','kailash-clouds');
    clouds.setAttribute('aria-hidden','true');
    for(const [index,top,width,duration,delay] of [[1,4,17,49,-16],[2,13,12,65,-42],[3,1,21,80,-63]]){
      const cloud=el('img');
      cloud.src='assets/village/clouds/cloud-puff-'+index+'-play.webp';
      cloud.alt='';
      cloud.style.top=top+'%';
      cloud.style.width=width+'%';
      cloud.style.animationDuration=duration+'s';
      cloud.style.animationDelay=delay+'s';
      clouds.append(cloud);
    }
    scene.insertBefore(clouds,teacher);
  } else {
    addLayer('shore-water');
  }

  const overlay = el('div', 'landscape-motion');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = kailash
    ? '<svg viewBox="0 0 768 432"><g class="mountain-flock"><path d="M0 4l4-3 4 3 4-3 4 3"/><path d="M24 13l3-2 3 2 3-2 3 2"/><path d="M43 3l3-2 3 2 3-2 3 2"/></g></svg>'
    : '<svg viewBox="0 0 768 432"><defs><filter id="coast-ripples" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".008 .035" numOctaves="1" seed="4" result="current"><animate attributeName="baseFrequency" values=".008 .035;.01 .045;.008 .035" dur="6s" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="current" scale="5" xChannelSelector="R" yChannelSelector="G"><animate attributeName="scale" values="2;7;2" dur="4.2s" repeatCount="indefinite"/></feDisplacementMap></filter></defs></svg>';
  scene.insertBefore(overlay, teacher);
}
function renderLocation(id,{tasksOpen=false}={}){
 ++revealGeneration;setView(false);stopTyping();root.replaceChildren();
 const kailash=id==='kailash';
 const heading=el('div','page-heading location-heading');heading.append(button('← К обители',()=>{state.stage='map';save();renderMap();}),el('p','eyebrow',kailash?'Небесные высоты':'Вселенские воды'),el('h1','',kailash?'Кайлас':'Побережье'));
 const scene=el('section','location-scene '+id);scene.setAttribute('aria-label',kailash?'Место встречи с Бхригу Муни':'Место встречи с Варуной');
 if(kailash){
 const picture=el('picture','location-landscape');
 const source=el('source');source.type='image/webp';source.srcset='assets/signs/locations/kailash-small-display.webp 768w, assets/signs/locations/kailash-display.webp 1280w';source.sizes='(max-width: 850px) calc(100vw - 32px), min(1260px, calc(100vw - 60px))';
 const bg=el('img');bg.src='assets/signs/locations/kailash.png';bg.alt='Снежные вершины Кайласа над каменной площадкой';bg.width=1280;bg.height=720;bg.decoding='async';
 picture.append(source,bg);
 const teacher=el('picture','teacher-figure');
 const ti=el('img');ti.src='assets/signs/characters/bhrigu-seated.webp';ti.alt='Бхригу Муни сидит на фоне Кайласа';ti.width=512;ti.height=512;ti.decoding='async';teacher.append(ti);scene.append(picture,teacher);
 }else{
 const picture=el('picture','location-landscape');
 const source=el('source');source.type='image/webp';source.srcset='assets/signs/locations/coast-small-display.webp 768w, assets/signs/locations/coast-display.webp 1280w';source.sizes='(max-width: 850px) calc(100vw - 32px), min(1260px, calc(100vw - 60px))';
 const bg=el('img');bg.src='assets/signs/locations/coast.png';bg.alt='Бирюзовое мелководье у берега океана';bg.width=1280;bg.height=720;bg.decoding='async';picture.append(source,bg);
 const teacher=el('picture','teacher-figure varuna-figure');
 const ti=el('img');ti.src='assets/signs/characters/varuna-standing.webp';ti.alt='Варуна стоит в водах океана';ti.width=512;ti.height=768;ti.decoding='async';teacher.append(ti);scene.append(picture,teacher);
 }
 animateLandscape(scene, kailash);
 const copy=el('div','location-conversation');copy.append(el('p','eyebrow',kailash?'Первый урок':'Второй урок'),el('h2','',kailash?'Взгляд с небесных высот':'Знание из глубин'),el('p','',kailash?'В этой локации тебя встретит Бхригу Муни. Он познакомит тебя с устройством небес.':'У океана тебя встречает Варуна — здесь начнётся знакомство с природой и стихиями.'));
 const lines=kailash?world.bhriguIntro:world.varunaIntro;
 const lesson=locationLessons[id];
 let index=-1;
 const speech=el('p','teacher-speech location-speech');
 speech.hidden=true;
 scene.append(speech);
 const talk=button(kailash?'Поговорить с Бхригу Муни':'Поговорить с Варуной',()=>{
  if(finishTyping){finishTyping();return;}
  if(index>=lines.length-1){
   stopTyping();++revealGeneration;
   showLocationTaskList(taskList);
   return;
  }
  index++;talk.textContent='Показать весь текст';
  if(speech.hidden){
   speech.hidden=false;
   scene.scrollIntoView({block:'nearest',behavior:motionBehavior()});
  }
  typeText(speech,lines[Math.min(index,lines.length-1)],()=>{
   if(index<lines.length-1)talk.textContent='Далее';
   else talk.textContent='К заданиям';
  },scene.querySelector('.teacher-figure img'),{ layered: true });
 },'primary',true);
 copy.append(talk);

 root.append(heading,scene,copy);
 const taskList=lessonList(lesson.game,id==='coast'?'varuna':id,{
  progress:state[lesson.progress],
  completed:state[lesson.completed],
  preview:id==='coast' && previewVarunaTasks,
  onSelect:(...options)=>openLocationLesson(id,...options),
  open:tasksOpen,
 });
 root.append(taskList);
 state.stage=id;save();
}

const locationLessons={
 kailash:{game:window.kailashLesson,progress:'kailashLessonStep',completed:'bhriguFinished',next:'shiva-depths'},
 coast:{game:window.varunaLesson,progress:'varunaLessonStep',completed:'varunaFinished',next:'shiva-indra'},
};
function motionBehavior(){return matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';}
function showLocationTaskList(list) {
 list.open=true;
 list.querySelector('summary').focus({preventScroll:true});
 list.scrollIntoView({block:'start',behavior:motionBehavior()});
}
function openLocationLesson(id,startAt,progressFrom=0) {
 const lesson=locationLessons[id];
 stopTyping();
 ++revealGeneration;
 setView(false);
 state.stage=id;
 save();
 lesson.game.render(root,{
  startAt, progressFrom,
  onTasks:()=>{
   renderLocation(id,{tasksOpen:true});
  },
  onSuccess:companion.celebrate,
  ...lessonProgress(id === 'coast' ? 'varuna' : 'kailash'),
  onFinish:()=>{
   state[lesson.completed]=true;
   delete state[lesson.progress];
   state.stage=lesson.next;
   save();
   root.replaceChildren();
   startStory(state.stage);
  },
 });
}
function renderMangalaRooms() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='mangala';
  save();

  const header=el('div','page-heading');
  header.append(button('← К обители',()=>{
    state.stage='map';
    save();
    renderMap();
  }),el('h1','',world.mangalaBuildingName));

  const ruler=el('div','mangala-ruler');
  const portrait=el('img');
  portrait.src='assets/characters/mangala-pixel-512.webp';
  portrait.alt='Мангала';
  ruler.append(portrait,el('p','eyebrow','Мангала'));
  if(!state.ariesRestored){
    const speech=el('p','teacher-speech mangala-speech');
    ruler.append(speech);
    typeText(speech,'Помоги мне восстановить Зал сражений, чтобы мы могли защищать наших граждан.',null,portrait);
  }

  const rooms=el('div','mangala-rooms');
  const aries=button('',renderAriesHall,'mangala-room'+(state.ariesRestored?'':' room-calling'));
  const ariesImage=el('img');
  ariesImage.src='assets/signs/locations/fine-pixel/aries-'+(state.ariesRestored?'ready':'unfinished')+'.webp';
  ariesImage.alt='';
  aries.append(ariesImage,el('span','room-sign','Овен'),el('strong','','Зал сражений'));

  const scorpio=button('',renderScorpioHall,'mangala-room'+(!state.scorpioUnlocked?' room-locked':state.scorpioRestored?'':' room-calling'));
  scorpio.disabled=!state.scorpioUnlocked;
  const forge=el('img');
  forge.src=state.scorpioUnlocked?scorpioHallImage():'assets/village/buildings/voinskiy-zal.webp';
  forge.alt='';
  scorpio.append(forge);
  if(!state.scorpioUnlocked){
    const lock=el('span','room-lock','🔒');
    lock.setAttribute('aria-hidden','true');
    scorpio.append(lock);
  }
  scorpio.append(el('span','room-sign','Скорпион'),el('strong','','Горнило преображения'));
  rooms.append(aries,scorpio);
  root.append(header,ruler,rooms);
}
const hallHosts = {
  aries: ['Мангала','mangala-pixel','Помоги мне восстановить Зал сражений. Воинам нужно место, где они смогут тренироваться вместе и учиться защищать обитель.'],
  taurus: ['Шукра','shukra-pixel','Помоги мне восстановить Божественную кухню. Разожжём очаги, наполним кладовые и приготовим угощение для всей обители!'],
  gemini: ['Буддха','budha-indra-style','Помоги мне восстановить Зал вестей. Вернём на место доску объявлений и расставим скамьи, чтобы каждому нашлось место за беседой.'],
  cancer: ['Чандра','chandra-indra-style','Помоги мне восстановить Купальни Сомы. Наполним купели тёплой водой, украсим их цветами и подадим Сому уставшим путникам.'],
  leo: ['Сурья','surya-pixel','Помоги мне восстановить Тронный зал. Жители ждут у дверей Ратуши. Я хочу выслушать каждого и помочь им выбрать верный путь.'],
  virgo: ['Буддха','budha-indra-style','Помоги мне восстановить Палату ремёсел. Сперва разберём рукописи и чертежи, потом приведём в порядок инструменты в мастерской.'],
  libra: ['Шукра','shukra-pixel','Помоги мне восстановить Зал искусств. Музыканты уже настраивают инструменты, а нам ещё нужно привести в порядок сцену и встретить гостей!'],
  scorpio: ['Мангала','mangala-pixel','Помоги мне восстановить Горнило преображения. Здесь мы встретимся с тем, что прячем даже от самих себя, и научимся превращать горечь в любовь.'],
  sagittarius: ['Гуру','guru-indra-style',world.guruAltarRequest],
  capricorn: ['Шани','shani-pixel'],
  aquarius: ['Шани','shani-pixel'],
  pisces: ['Гуру','guru-indra-style'],
};

let returningToTasks=false;
function showHallTasks(renderRoom){
  returningToTasks=true;
  try { return renderRoom(); }
  finally { returningToTasks=false; }
}
function presentHall(scene,card){
  const sign=state.stage;
  if(!state[sign+'Restored']){
    const [name,sprite,request]=hallHosts[sign];
    const text=request || lateRooms[sign].request;
    const host=el('div','hall-host');
    const portrait=el('img');
    portrait.alt=name;
    portrait.src='assets/characters/'+sprite+'-512.webp';
    const bubble=el('button','hall-speech');
    bubble.type='button';
    const line=el('span');
    const spacer=el('span','',text);
    spacer.setAttribute('aria-hidden','true');
    bubble.append(spacer,line);
    host.append(portrait,bubble);
    root.append(host);
    const speak=()=>{
      bubble.setAttribute('aria-label',name+'. '+text+' Показать весь текст');
      typeText(line,text,()=>bubble.setAttribute('aria-label',name+'. '+text+' Повторить реплику'),portrait);
    };
    bubble.addEventListener('click',()=>finishTyping ? finishTyping() : speak());
    if(returningToTasks){
      line.textContent=text;
      bubble.setAttribute('aria-label',name+'. '+text+' Повторить реплику');
    }else speak();
  }
  root.append(scene,card);
}

function renderAriesHall({ tasksOpen = true, justRestored = false } = {}) {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='aries';
  save();
  const header=el('div','page-heading');
  header.append(button('← К Мангале',renderMangalaRooms),el('p','eyebrow','Мангала · Овен'),el('h1','','Зал сражений'));
  const scene=el('section','location-scene aries-hall');
  const image=el('img','aries-hall-image');
  image.src='assets/signs/locations/fine-pixel/aries-'+(state.ariesRestored && !justRestored?'ready':'unfinished')+'.webp';
  image.alt=state.ariesRestored?'Четыре бойца тренируются в восстановленном зале':'Тёмный недостроенный зал с лесами и горами за проёмами';
  image.width=1280;
  image.height=720;
  scene.append(image);
  if(justRestored){
    scene.classList.add('is-restoring');
    const magic=el('div','aries-magic-overlay');
    scene.append(magic);
    setTimeout(()=>{
      image.src='assets/signs/locations/fine-pixel/aries-ready.webp';
      scene.classList.add('is-restored-flash');
    },650);
    setTimeout(()=>{
      magic.remove();
      scene.classList.remove('is-restoring','is-restored-flash');
    },1650);
  }
  const card=el('div','location-conversation');
  if(state.ariesRestored){
    card.append(el('h2','','Зал восстановлен'),el('p','','Защитники обители приступили к тренировкам.'));
    card.append(button('Продолжить с Индрой',()=>continueWithIndra('indra-taurus'),'primary'));
  }else{
    card.append(
      el('p','eyebrow','Испытания Овна'),
      el('h2','','Семь планет в Зале сражений'),
      el('p','','Разбери семь живых примеров того, как Овен действует прямо и даёт энергии выход.'),
      button('Начать с текущего задания',()=>openAriesLesson(state.ariesLessonStep || 0),'primary')
    );
  }
  root.append(header);
  presentHall(scene,card);
  if(window.ariesLesson){
    const taskList=lessonList(window.ariesLesson,'aries',{
      progress:state.ariesLessonStep,
      completed:state.ariesRestored,
      preview:local,
      onSelect:(...options)=>openAriesLesson(...options),
      open:tasksOpen
    });
    root.append(taskList);
  }
}
function openAriesLesson(startAt, progressFrom = 0) {
  if (needsLecture('aries')) return;
  if(!window.ariesLesson)return;
  stopTyping();
  ++revealGeneration;
  setView(false);
  state.stage='aries';
  save();
  window.ariesLesson.render(root,{
    startAt,
    progressFrom,
    onTasks:()=>showHallTasks(renderAriesHall),
    onSuccess:companion.celebrate,
    ...lessonProgress('aries'),
    onFinish:()=>{
      state.ariesRestored=true;
      delete state.ariesLessonStep;
      save();
      renderAriesHall({justRestored:true});
      afterRestoration('aries','indra-taurus');
    }
  });
}
function renderShukraRooms() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='shukra';
  save();
  const header=el('div','page-heading');
  header.append(button('← К обители',()=>{
    state.stage='map';
    save();
    renderMap();
  }),el('h1','',planetBuildings.shukra.name));

  const ruler=el('div','mangala-ruler');
  const portrait=el('img');
  portrait.src='assets/characters/shukra-pixel-512.webp';
  portrait.alt='Шукра';
  ruler.append(portrait,el('p','eyebrow','Шукра'));

  const rooms=el('div','mangala-rooms');
  const taurus=button('',renderTaurusKitchen,'mangala-room'+(state.taurusRestored?'':' room-calling'));
  const kitchenPreview=el('img');
  kitchenPreview.src='assets/signs/locations/fine-pixel/taurus-'+(state.taurusRestored?'ready':'ruined')+'.webp';
  kitchenPreview.alt='';
  taurus.append(kitchenPreview,el('span','room-sign','Телец'),el('strong','','Божественная кухня'));
  const libra=button('',renderLibraHall,'mangala-room'+(!state.libraUnlocked?' room-locked':state.libraRestored?'':' room-calling'));
  libra.disabled=!state.libraUnlocked;
  if(state.libraUnlocked){
    const theater=el('img');
    theater.src=libraHallImage();
    theater.alt='';
    libra.append(theater);
  }else{
    libra.append(el('span','shukra-room-symbol','♎'),el('span','room-lock','🔒'));
  }
  libra.append(el('span','room-sign','Весы'),el('strong','','Зал искусств'));
  rooms.append(taurus,libra);
  root.append(header,ruler,rooms);
}
function renderTaurusKitchen({tasksOpen = true, justRestored = false} = {}) {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='taurus';
  save();
  const header=el('div','page-heading');
  header.append(button('← К Чертогам Шукры',renderShukraRooms),el('p','eyebrow','Шукра · Телец'),el('h1','','Божественная кухня'));
  const scene=el('section','location-scene taurus-kitchen');
  const image=el('img','aries-hall-image');
  image.src='assets/signs/locations/fine-pixel/taurus-'+(state.taurusRestored && !justRestored?'ready':'ruined')+'.webp';
  image.alt=state.taurusRestored?'В восстановленной кухне работают повара':'Разрушенная кухня с погасшими очагами';
  image.width=1280;
  image.height=720;
  scene.append(image);
  if(justRestored){
    scene.classList.add('is-restoring');
    const magic=el('div','aries-magic-overlay');
    scene.append(magic);
    setTimeout(()=>{image.src='assets/signs/locations/fine-pixel/taurus-ready.webp';},650);
    setTimeout(()=>{magic.remove();scene.classList.remove('is-restoring');},1650);
  }
  const card=el('div','location-conversation');
  if(state.taurusRestored){
    card.append(el('h2','','Кухня восстановлена'),el('p','','Повара снова готовят для обители.'));
    card.append(button('Продолжить с Индрой',()=>continueWithIndra('indra-gemini'),'primary'));
  }else{
    card.append(
      el('p','eyebrow','Испытания Тельца'),
      el('h2','','Семь планет на Божественной кухне'),
      el('p','','Исследуй, как вкус, красота, ресурсы и устойчивое усилие проявляются через семь планет в Тельце.'),
      button('Начать с текущего задания',()=>openTaurusLesson(state.taurusLessonStep || 0),'primary')
    );
  }
  root.append(header);
  presentHall(scene,card);
  if(window.taurusLesson){
    root.append(lessonList(window.taurusLesson,'taurus',{
      progress:state.taurusLessonStep,
      completed:state.taurusRestored,
      preview:local,
      onSelect:(...options)=>openTaurusLesson(...options),
      open:tasksOpen
    }));
  }
}
function openTaurusLesson(startAt, progressFrom = 0) {
  if (needsLecture('taurus')) return;
  if(!window.taurusLesson)return;
  stopTyping();
  ++revealGeneration;
  setView(false);
  state.stage='taurus';
  save();
  window.taurusLesson.render(root,{
    startAt,progressFrom,
    onTasks:()=>showHallTasks(renderTaurusKitchen),
    onSuccess:companion.celebrate,
    ...lessonProgress('taurus'),
    onFinish:()=>{
      state.taurusRestored=true;
      delete state.taurusLessonStep;
      save();
      renderTaurusKitchen({justRestored:true});
      afterRestoration('taurus','indra-gemini');
    }
  });
}
function renderBudhaRooms() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='budha';
  save();

  const header=el('div','page-heading');
  header.append(button('← К обители',()=>{
    state.stage='map';
    save();
    renderMap();
  }),el('h1','',planetBuildings.budha.name));

  const ruler=el('div','mangala-ruler');
  const portrait=el('img');
  portrait.src='assets/characters/budha-indra-style-512.webp';
  portrait.alt='Буддха';
  ruler.append(portrait,el('p','eyebrow','Буддха'));

  const rooms=el('div','mangala-rooms');
  const gemini=button('',renderGeminiHall,'mangala-room'+(state.geminiRestored?'':' room-calling'));
  const preview=el('img');
  preview.src='assets/signs/locations/fine-pixel/gemini-'+(state.geminiRestored?'ready':'ruined')+'.webp';
  preview.alt='';
  gemini.append(preview,el('span','room-sign','Близнецы'),el('strong','','Зал вестей'));
  const virgo=button('',renderVirgoHall,'mangala-room'+(!state.virgoUnlocked?' room-locked':state.virgoRestored?'':' room-calling'));
  virgo.disabled=!state.virgoUnlocked;
  if(state.virgoUnlocked){
    const workshop=el('img');
    workshop.src=virgoHallImage();
    workshop.alt='';
    virgo.append(workshop);
  }else{
    virgo.append(el('span','shukra-room-symbol','♍'),el('span','room-lock','🔒'));
  }
  virgo.append(el('span','room-sign','Дева'),el('strong','','Палата ремёсел'));
  rooms.append(gemini,virgo);
  root.append(header,ruler,rooms);
}
function renderGeminiHall({tasksOpen = true, justRestored = false} = {}) {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='gemini';
  save();
  const header=el('div','page-heading');
  header.append(button('← К Торговой гильдии',renderBudhaRooms),el('p','eyebrow','Буддха · Близнецы'),el('h1','','Зал вестей'));
  const scene=el('section','location-scene gemini-hall');
  const image=el('img','aries-hall-image');
  image.src='assets/signs/locations/fine-pixel/gemini-'+(state.geminiRestored && !justRestored?'ready':'ruined')+'.webp';
  image.alt=state.geminiRestored?'В восстановленном зале жители обмениваются вестями':'Заброшенный Зал вестей с разбитой доской объявлений';
  image.width=1280;
  image.height=720;
  scene.append(image);
  if(justRestored){
    scene.classList.add('is-restoring');
    const magic=el('div','aries-magic-overlay');
    scene.append(magic);
    setTimeout(()=>{image.src='assets/signs/locations/fine-pixel/gemini-ready.webp';},650);
    setTimeout(()=>{magic.remove();scene.classList.remove('is-restoring');},1650);
  }
  const card=el('div','location-conversation');
  if(state.geminiRestored){
    card.append(el('h2','','Зал вестей восстановлен'),el('p','','Жители снова собираются здесь и обмениваются новостями.'));
    card.append(button('Продолжить с Индрой',()=>continueWithIndra('indra-cancer'),'primary'));
  }else{
    card.append(
      el('p','eyebrow','Испытания Близнецов'),
      el('h2','','Семь планет в Зале вестей'),
      el('p','','Посмотри, как речь, обмен знаниями, смена точки зрения и быстрый отклик проявляются через семь планет в Близнецах.'),
      button('Начать с текущего задания',()=>openGeminiLesson(state.geminiLessonStep || 0),'primary')
    );
  }
  root.append(header);
  presentHall(scene,card);
  if(window.geminiLesson){
    root.append(lessonList(window.geminiLesson,'gemini',{
      progress:state.geminiLessonStep,
      completed:state.geminiRestored,
      preview:local,
      onSelect:(...options)=>openGeminiLesson(...options),
      open:tasksOpen
    }));
  }
}
function openGeminiLesson(startAt, progressFrom = 0) {
  if (needsLecture('gemini')) return;
  if(!window.geminiLesson)return;
  stopTyping();
  ++revealGeneration;
  setView(false);
  state.stage='gemini';
  save();
  window.geminiLesson.render(root,{
    startAt,progressFrom,
    onTasks:()=>showHallTasks(renderGeminiHall),
    onSuccess:companion.celebrate,
    ...lessonProgress('gemini'),
    onFinish:()=>{
      state.geminiRestored=true;
      delete state.geminiLessonStep;
      save();
      renderGeminiHall({justRestored:true});
      afterRestoration('gemini','indra-cancer');
    }
  });
}
function renderCancerBaths() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='cancer';
  save();

  const header=el('div','page-heading');
  header.append(button('← К обители',()=>{
    state.stage='map';
    save();
    renderMap();
  }),el('p','eyebrow','Чандра · Рак'),el('h1','','Купальни Сомы'));
  root.append(header);


  const scene=el('section','location-scene cancer-baths');
  const image=el('img','aries-hall-image');
  image.src='assets/signs/locations/fine-pixel/cancer-'+(state.cancerRestored?'ready':'ruined')+'.webp';
  image.alt=state.cancerRestored?'Чандра на троне среди цветущих купален':'Разрушенные купальни с пустыми бассейнами и троном';
  image.width=1280;
  image.height=720;
  scene.append(image);

  const card=el('div','location-conversation');
  if(state.cancerRestored){
    card.append(el('h2','','Купальни восстановлены'),el('p','','Тёплая вода вернулась в купели, и Чандра заняла трон.'));
    if(!state.leoUnlocked)card.append(button('Далее',()=>{
      state.stage='indra-leo';
      save();
      render();
    },'primary'));
  }else{
    card.append(el('h2','','Испытания Рака'),button('Начать задания',()=>openCourseLesson('cancer',renderCancerBaths),'primary'));
  }
  presentHall(scene,card);
  return mountCourseTasks('cancer',renderCancerBaths,card);
}
function renderLeoHall() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='leo';
  save();

  const header=el('div','page-heading');
  header.append(button('← К обители',()=>{
    state.stage='map';
    save();
    renderMap();
  }),el('p','eyebrow','Сурья · Лев'),el('h1','','Тронный зал Ратуши'));
  root.append(header);



  const scene=el('section','location-scene');
  const image=el('img','aries-hall-image');
  image.src='assets/signs/locations/fine-pixel/surya-town-hall-'+(state.leoRestored?'ready':'ruined')+'.webp';
  image.alt=state.leoRestored?'Сурья на троне в восстановленной ратуше с четырьмя столами':'Разрушенный зал ратуши с пустым троном';
  image.width=1280;
  image.height=720;
  scene.append(image);

  const card=el('div','location-conversation');
  if(state.leoRestored){
    card.append(el('h2','','Тронный зал восстановлен'),el('p','','Сурья занял трон. Ратуша снова открыта для жителей обители.'));
    if(!state.virgoUnlocked)card.append(button('Далее',()=>{
      state.stage='indra-virgo';
      save();
      render();
    },'primary'));
  }else{
    card.append(el('h2','','Испытания Льва'),button('Начать задания',()=>openCourseLesson('leo',renderLeoHall),'primary'));
  }
  presentHall(scene,card);
  return mountCourseTasks('leo',renderLeoHall,card);
}

function virgoHallImage() {
  return 'assets/signs/locations/fine-pixel/virgo-'+(state.virgoRestored?'ready':'ruined')+'.webp';
}

function renderVirgoHall() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='virgo';
  save();

  const header=el('div','page-heading');
  header.append(button('← В Торговую гильдию',renderBudhaRooms),el('p','eyebrow','Буддха · Дева'),el('h1','','Палата ремёсел'));
  const scene=el('section','location-scene');
  const image=el('img','aries-hall-image');
  image.src=virgoHallImage();
  image.alt=state.virgoRestored?'Восстановленная библиотека и работающая мастерская':'Разрушенные книжные полки и сломанные верстаки';
  image.width=1280;
  image.height=720;
  scene.append(image);

  const card=el('div','location-conversation');
  if(state.virgoRestored){
    card.append(el('h2','','Палата ремёсел восстановлена'),el('p','','В библиотеке снова можно найти чертёж, а в мастерской — проверить его в деле.'));
    if(!state.libraUnlocked)card.append(button('Далее',()=>{
      state.stage='indra-libra';
      save();
      render();
    },'primary'));
  }else{
    card.append(el('h2','','Испытания Девы'),button('Начать задания',()=>openCourseLesson('virgo',renderVirgoHall),'primary'));
  }
  root.append(header);
  presentHall(scene,card);
  return mountCourseTasks('virgo',renderVirgoHall,card);
}

function libraHallImage() {
  return 'assets/signs/locations/fine-pixel/libra-'+(state.libraRestored?'ready':'ruined')+'.webp';
}

function renderLibraHall() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='libra';
  save();

  const header=el('div','page-heading');
  header.append(button('← К Чертогам Шукры',renderShukraRooms),el('p','eyebrow','Шукра · Весы'),el('h1','','Зал искусств'));
  const scene=el('section','location-scene');
  const image=el('img','aries-hall-image');
  image.src=libraHallImage();
  image.alt=state.libraRestored?'Музыканты и танцовщица на сцене, гости в боковых галереях':'Разрушенная сцена с порванным занавесом и опрокинутой мебелью';
  image.width=1280;
  image.height=720;
  scene.append(image);

  const card=el('div','location-conversation');
  if(state.libraRestored){
    card.append(el('h2','','Зал искусств восстановлен'),el('p','','На сцену вернулись музыканты и танцоры. В галереях гости снова встречаются и обсуждают общие дела.'));
    if(!state.scorpioUnlocked)card.append(button('Далее',()=>{
      state.stage='indra-scorpio';
      save();
      render();
    },'primary'));
  }else{
    card.append(el('h2','','Испытания Весов'),button('Начать задания',()=>openCourseLesson('libra',renderLibraHall),'primary'));
  }
  root.append(header);
  presentHall(scene,card);
  return mountCourseTasks('libra',renderLibraHall,card);
}

function scorpioHallImage() {
  return 'assets/signs/locations/fine-pixel/scorpio-'+(state.scorpioRestored?'ready':'ruined')+'.webp';
}

function renderScorpioHall() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='scorpio';
  save();

  const header=el('div','page-heading');
  header.append(button('← В Воинскую крепость',renderMangalaRooms),el('p','eyebrow','Мангала · Скорпион'),el('h1','','Горнило преображения'));
  const scene=el('section','location-scene');
  const image=el('img','aries-hall-image');
  image.src=scorpioHallImage();
  image.alt=state.scorpioRestored?'Над печью поднимается золотой свет, расплав течёт внутри защитного круга':'Погасшая печь, расколотый защитный круг и протекающий расплав';
  image.width=1280;
  image.height=720;
  scene.append(image);

  const card=el('div','location-conversation');
  if(state.scorpioRestored){
    card.append(el('h2','','Горнило восстановлено'),el('p','','Печь снова горит. Тёмный расплав течёт по желобам, а из Горнила к своду поднимается тонкий свет.'));
    if(!state.sagittariusUnlocked)card.append(button('Далее',()=>{
      state.stage='indra-sagittarius';
      save();
      render();
    },'primary'));
  }else{
    card.append(el('h2','','Испытания Скорпиона'),button('Начать задания',()=>openCourseLesson('scorpio',renderScorpioHall),'primary'));
  }
  root.append(header);
  presentHall(scene,card);
  return mountCourseTasks('scorpio',renderScorpioHall,card);
}

function sagittariusHallImage() {
  return 'assets/signs/locations/fine-pixel/sagittarius-'+(state.sagittariusRestored?'ready':'ruined')+'.webp';
}

function renderGuruRooms() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='guru';
  save();

  const header=el('div','page-heading');
  header.append(button('← К обители',()=>{state.stage='map';save();renderMap();}),el('h1','',planetBuildings.guru.name));
  const ruler=el('div','mangala-ruler');
  const portrait=el('img');
  portrait.src='assets/characters/guru-indra-style-512.webp';
  portrait.alt='Гуру';
  ruler.append(portrait,el('p','eyebrow','Гуру'));

  const rooms=el('div','mangala-rooms');
  const sagittarius=button('',renderSagittariusHall,'mangala-room'+(state.sagittariusRestored?'':' room-calling'));
  const preview=el('img');
  preview.src=sagittariusHallImage();
  preview.alt='';
  sagittarius.append(preview,el('span','room-sign','Стрелец'),el('strong','','Зал Тримурти'));
  rooms.append(sagittarius,lateRoomButton('pisces'));
  root.append(header,ruler,rooms);
}

function renderSagittariusHall() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='sagittarius';
  save();

  const header=el('div','page-heading');
  header.append(button('← В Храм мудрости',renderGuruRooms),el('p','eyebrow','Гуру · Стрелец'),el('h1','','Зал Тримурти'));
  const scene=el('section','location-scene');
  const image=el('img','aries-hall-image');
  image.src=sagittariusHallImage();
  image.alt=state.sagittariusRestored?'Восстановленный алтарь Брахмы, Вишну и Шивы':'Разрушенный алтарь с тремя пустыми нишами';
  image.width=1280;
  image.height=720;
  scene.append(image);
  const card=el('div','location-conversation');
  if(state.sagittariusRestored){
    card.append(el('h2','','Алтарь Тримурти восстановлен'),el('p','','Изваяния Брахмы, Вишну и Шивы снова на алтаре. Свет из Горнила поднимается к чаше.'));
    appendNextRoom(card,'capricorn');
  }else{
    card.append(el('h2','','Восстанови алтарь Тримурти'),button('Начать задания',()=>openCourseLesson('sagittarius',renderSagittariusHall),'primary'));
  }
  root.append(header);
  presentHall(scene,card);
  return mountCourseTasks('sagittarius',renderSagittariusHall,card);
}

const lateRooms = {
  capricorn: {
    sign:'Козерог', symbol:'♑', title:'Палата предприятий', restoredTitle:'Палата предприятий восстановлена', ruler:'Шани',
    test:'Испытания Козерога', request:'Помоги мне восстановить Палату предприятий. Мастерам нужно снова собраться за одним столом, чтобы воплотить божественный план в материальном мире.',
    restored:'Мастера снова сверяют чертежи, распределяют материалы и планируют общую работу.', next:'aquarius', pixelSuffix:'-pixel',
  },
  aquarius: {
    sign:'Водолей', symbol:'♒', title:'Зал инноваций', restoredTitle:'Зал инноваций восстановлен', ruler:'Шани',
    test:'Испытания Водолея', request:'Помоги мне восстановить Зал инноваций, чтобы учёные снова могли испытывать свои изобретения.',
    restored:'Насос снова подаёт воду, подъёмник поднимает грузы, а учёные записывают результаты испытаний.', next:'pisces', pixelSuffix:'-pixel',
  },
  pisces: {
    sign:'Рыбы', symbol:'♓', title:'Берег прощания', restoredTitle:'Берег прощания восстановлен', ruler:'Гуру',
    test:'Испытания Рыб', request:'Помоги мне восстановить Берег прощания, чтобы близкие могли побыть рядом и проводить тех, кому пора дальше.',
    restored:'У берега снова можно посидеть вместе. Светильники плывут по воде и постепенно скрываются за дальней аркой.', pixelSuffix:'',
  }
};

function lateRoomImage(id) {
  const condition=state[id+'Restored']?'ready':'ruined';
  return 'assets/signs/locations/fine-pixel/'+id+'-'+condition+lateRooms[id].pixelSuffix+'.webp';
}

function appendNextRoom(card,id) {
  if(state[id+'Unlocked'])return;
  card.append(button('Далее',()=>{
    state.stage='indra-'+id;
    save();
    render();
  },'primary'));
}

function lateRoomButton(id) {
  const room=lateRooms[id];
  const unlocked=state[id+'Unlocked'];
  const entry=button('',()=>renderLateHall(id),'mangala-room'+(!unlocked?' room-locked':state[id+'Restored']?'':' room-calling'));
  entry.disabled=!unlocked;
  if(unlocked){
    const preview=el('img');
    preview.src=lateRoomImage(id);
    preview.alt='';
    entry.append(preview);
  }else{
    entry.append(el('span','shukra-room-symbol',room.symbol),el('span','room-lock','🔒'));
  }
  entry.append(el('span','room-sign',room.sign),el('strong','',room.title));
  return entry;
}

function renderShaniRooms() {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage='shani';
  save();
  const header=el('div','page-heading');
  header.append(button('← К обители',()=>{state.stage='map';save();renderMap();}),el('h1','',planetBuildings.shani.name));
  const ruler=el('div','mangala-ruler');
  const portrait=el('img');
  portrait.src='assets/characters/shani-pixel-512.webp';
  portrait.alt='Шани';
  ruler.append(portrait,el('p','eyebrow','Шани'));
  const rooms=el('div','mangala-rooms');
  rooms.append(lateRoomButton('capricorn'),lateRoomButton('aquarius'));
  root.append(header,ruler,rooms);
}

function renderLateHall(id) {
  stopTyping();
  setView(false);
  root.replaceChildren();

  state.stage=id;
  save();
  const room=lateRooms[id];
  const restored=state[id+'Restored'];
  const back=id==='pisces'?renderGuruRooms:renderShaniRooms;
  const header=el('div','page-heading');
  header.append(button(id==='pisces'?'← В Храм мудрости':'← В Ремесленный двор',back),el('p','eyebrow',room.ruler+' · '+room.sign),el('h1','',room.title));
  const scene=el('section','location-scene');
  const image=el('img','aries-hall-image');
  image.src=lateRoomImage(id);
  image.alt=room.title+(restored?' после восстановления':' до восстановления');
  image.width=960;
  image.height=540;
  scene.append(image);
  const card=el('div','location-conversation');
  if(restored){
    card.append(el('h2','',room.restoredTitle),el('p','',room.restored));
    if(room.next)appendNextRoom(card,room.next);
  }else{
    card.append(el('h2','',room.test),button('Начать задания',()=>openCourseLesson(id,()=>renderLateHall(id)),'primary'));
  }
  root.append(header);
  presentHall(scene,card);
  return mountCourseTasks(id,()=>renderLateHall(id),card);
}

// Resume the lesson only when the student chooses it on the map.
const previewRoute=directLocation||previewSign||previewAries||previewTaurus||previewGemini||varunaStepParam!==null;
let pendingDepths=state.stage==='shiva-depths';
if(!previewRoute && state.stage!=='shiva')state.stage='map';
if(previewFinale){
  state.piscesRestored=true;state.stage='pisces';
  if(examPreview){state.ganeshaLessonStep=12;state.ganeshaIntroSeen=true;enterExam()}
  else if(ganeshaPreview){GaneshaScene.prepare();enterGanesha(ganeshaPreview);}
  else openFinale();
}
else if(directLocation)renderLocation(directLocation,{tasksOpen:true});else render();
})();
