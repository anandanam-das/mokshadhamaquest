'use strict';
window.openDurga=function(root,{state,save,back,typeText,stopTyping,completeText}){

const E=DurgaExam,D=DurgaData,T=D.trials;
if(!E.ready(state))return;
stopTyping();
const d=state.durga||{version:0,attempt:1,phase:'ganesha',page:0,j:0,i:0,answers:{},complete:[],drafts:{},runs:{}};
const previewGift=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).get('durga')==='gift';
const keep=()=>{d.version++;state.durga=d;save()};
const add=(p,tag,text='',cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;p.append(el);return el};
const btn=(p,s,fn,cls='')=>{const b=add(p,'button',s,cls);b.type='button';b.onclick=fn;return b};
const img=(p,src,alt,cls='')=>{const x=add(p,'img','',cls);x.src=src;x.alt=alt;return x};
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){let k=Math.floor(Math.random()*(i+1));[b[k],b[i]]=[b[i],b[k]]}return b};
const fmt=x=>+x.toFixed(2);
const exit=()=>{stopTyping();if(previewGift){location.assign('signs-preview.html?durga=1');return}keep();back()};
const go=(phase,page=0)=>{d.phase=phase;d.page=page;keep();draw()};
const symbols=Array.from('♈♉♊♋♌♍♎♏♐♑♒♓');
let area, panel;
function frame(){
 stopTyping();root.replaceChildren();
 const stage=add(root,'section','','ma-stage '+(previewGift?'victory':d.phase));
 area=add(stage,'div','','ma-area');
 const bar=add(area,'header','','ma-bar');
 const t=T[d.j], n=d.complete.reduce((n,j)=>n+T[j].tasks.length,0)+(d.phase==='play'?d.i:0);
 const label=add(bar,'div');
 add(label,'strong',previewGift?'Шакти и Шива':['play','intro','review'].includes(d.phase)?t.attr+' · '+t.name:'Десять рук Великой Матери');
 add(label,'small',previewGift?'Просмотр награды':(d.phase==='play'?'Задание '+(d.i+1)+'/'+t.tasks.length+'  ·  ':'')+n+'/100  ·  Испытания '+d.complete.length+'/10');
 btn(bar,previewGift?'К экзамену':'Сохранить и выйти',exit);
 const rail=add(bar,'div','','ma-rail');
 T.forEach((t,j)=>{const x=add(rail,'i','',d.complete.includes(j)?'lit':j===d.j?'now':'');x.title=t.attr});
 window.scrollTo({top:0,behavior:'instant'});
}
function orbit(p){
 const ring=add(p,'div','','ma-orbit');
 symbols.forEach((s,i)=>{add(ring,'b',s+'︎').style.setProperty('--a',i*30+'deg');if(i<6)add(ring,'i').style.setProperty('--a',i*30+'deg')});
}
function deity(g=false){
 const art=add(area,'div','','ma-art');
 if(g||d.complete.length===10)orbit(art);if(d.complete.length===10)art.classList.add('lit');
 img(art,g?'assets/signs/characters/ganesha.webp':'durga.webp',g?'Ганеша':'Ма Дурга');
 if(!g)[[27,13],[18,22],[14,32],[13,44],[41,35],[74,13],[83,21],[87,33],[85,44],[58,35]].forEach(([x,y],j)=>{
 const b=add(art,'i','',d.complete.includes(j)?'lit':j===d.j?'now':'');b.style.left=x+'%';b.style.top=y+'%';b.title=T[j].attr});
 if(g&&d.page>=6)img(art,'durga.webp','Силуэт','ma-shadow');
}
function conch(){
 if(!window.AudioContext)return;
 const c=new AudioContext(),o=c.createOscillator(),v=c.createGain();
 o.type='triangle';o.frequency.value=210;o.frequency.linearRampToValueAtTime(236,c.currentTime+.35);
 v.gain.value=0;v.gain.linearRampToValueAtTime(.09,c.currentTime+.25);v.gain.exponentialRampToValueAtTime(.001,c.currentTime+2);
 o.connect(v).connect(c.destination);o.start();o.stop(c.currentTime+2);o.onended=()=>c.close();
}
function story(pages,end,next){
 const g=d.phase==='ganesha',gate=d.phase==='next'&&d.page===4;
 if(gate)add(area,'div','✦','ma-door');
 else if(d.phase==='next'){const sky=add(area,'div','','ma-art');orbit(sky);add(sky,'div','','ma-earth')}
 else deity(g);
 if(d.phase==='welcome'&&!d.page){const gate=add(area,'div','','ma-gate');add(gate,'i','','ma-eyes');add(area,'div','Обитель Великой Матери','ma-location')}
 const card=add(area,'section','','ma-card ma-dialog');
 add(card,'b',(gate?'Врата закрыты':g?'Ганеша':'Ма Дурга')+' · '+(d.page+1)+'/'+pages.length);
 const line=add(card,'p');
 const last=d.page===pages.length-1;
 const b=btn(card,'Показать текст',()=>{
 if(completeText())return;
 if(last)next();else go(d.phase,d.page+1);
 },'gold');
 typeText(line,pages[d.page],()=>b.textContent=last?end:'Далее');
 if(d.phase==='intro'){
   const tip=add(card,'div','','ma-tip');
   add(tip,'strong','Испытание '+(d.j+1)+' из 10 · '+T[d.j].tasks.length+(T[d.j].tasks.length===4?' задания':' заданий'));
   add(tip,'p','Проходи в своём темпе. '+(T[d.j].tasks.length>5?'После каждых пяти заданий можно отдохнуть. ':'')+'Каждый ответ сохраняется. Выйти можно в любой момент.');
   const parts=add(tip,'details');
   add(parts,'summary','Все части экзамена и условия зачёта');
   T.forEach((trial,j)=>add(parts,'div',(d.complete.includes(j)?'✓ ':'')+trial.name+' · '+trial.tasks.length));
   add(parts,'small','Всего 100 заданий без ограничения времени. Для зачёта нужно 80 баллов и минимум 60% в каждом испытании. Разбор откроется после каждого испытания.');
   card.insertBefore(tip,b);
 }
}
function rooms(p){
 const hall=add(p,'div','','ma-rooms');
 D.grahas.forEach((g,i)=>{const house=add(hall,'div');const b=planetBuildings[['surya','chandra','mangala','budha','guru','shukra','shani'][i]];img(house,'assets/village/buildings/'+b.file+'.webp',b.name);add(house,'strong',g);D.signs.forEach(s=>add(house,'i').title=g+' · '+s)});
 add(p,'p','Семь обителей · 84 комнаты восстановлены в твоей памяти.');
}
function wheel(p,labels,tap){
 const w=add(p,'div','','ma-wheel');
 labels.forEach((s,i)=>{const a=(i-3.5)*Math.PI/6;
 const x=tap?btn(w,s,()=>tap(i)):add(w,'span',s);
 x.title=s;x.style.left=(50+40*Math.sin(a))+'%';x.style.top=(50-42*Math.cos(a))+'%'});
 return w;
}
const casesByPlanet=[
'Первым веду спасателей на лёд. Для меня важно лично показать, что переход возможен.|Горжусь тем, что сад деда до сих пор даёт урожай и кормит три семьи.|Чувствую свой вес, когда за одним столом мне удаётся собрать журналистов разных изданий.|Меня выбрали старшим в родовом доме. Свою роль вижу в сохранении семейной памяти.|Я основал фестиваль и сам решаю, какой у него будет творческий почерк.|Моё имя в клинике стало гарантией того, что ни одна мелочь не ускользнёт при проверке.|Мой авторитет в совете зависит от того, сумею ли я примирить два района.|Я руковожу закрытым отделом расследований. Моя сила в понимании тайных рычагов власти.|Я создал школу, чтобы передать следующему поколению своё понимание справедливости.|Оцениваю себя по числу домов, которые наш трест успел сдать за десять лет.|Для меня честь вести сообщество инженеров, меняющих городскую среду новыми технологиями.|Своё призвание вижу в служении тем, кто остался один. В приюте я нашёл смысл жизни.',
'После резкого замечания я вспыхиваю, высказываюсь и через минуту опять спокоен.|После переезда мне вернули покой любимая чашка и привычный запах домашнего хлеба.|Когда тревожно, переключаюсь между новостями и разговорами с друзьями.|Тоску по дому снимает вечер с бабушкой за семейным альбомом.|Без аплодисментов мне грустно даже после удачного выступления.|Когда на душе неспокойно, сортирую бумаги, проверяю списки, навожу порядок.|Чувствую напряжение даже при вежливой ссоре соседей. Легче становится, когда они мирятся.|После предательства долго ищу в словах друзей скрытый подвох, хотя внешне спокоен.|Если тяжело, вспоминаю слова наставника. Вера в смысл пути возвращает надежду.|Вместо жалоб берусь за очередную смену. Мне спокойнее, когда все дела под контролем.|Среди друзей из научного клуба чувствую себя дома. Здесь можно быть непохожим на других.|За музыкой переживаю чувства героев как свои, иногда трудно вернуться к реальности.',
'Едва прозвучал сигнал, я рванул вперёд, решив взять высоту первым.|Упрямо удерживаю за мастерской каждый метр земли и не отступаю в споре о границах.|В споре быстро меняю тактику и атакую оппонента встречными вопросами.|Могу избегать конфликта, пока дело не касается безопасности моих детей.|В соревновании бросаю вызов капитану, хочу сам вести команду к победе.|На тренировке раз за разом исправляю угол удара, пока движение не станет точным.|Перед атакой согласую каждый шаг с напарником, добиваюсь синхронности.|Изучаю слабое место обороны и жду момента для одного решающего удара.|Выхожу защищать право людей поступать по совести, даже рискуя должностью.|Разбиваю восхождение на этапы и месяцами держу режим подготовки ради вершины.|Мобилизую волонтёров на создание нового способа распределять помощь по всему городу.|Работаю в ночной службе спасения животных, часто действую по наитию и без огласки.',
'Ещё не закончилась планёрка, а я уже прямо озвучил первое решение.|Лучше усваиваю материал, когда могу потрогать образец и посчитать его стоимость.|Собираю сведения из десятка источников и быстро пересказываю их разным собеседникам.|Восстанавливаю разговор по интонациям и воспоминаниям о том, как тогда чувствовал себя дома.|Рассказываю о находке как на сцене, с эффектными паузами и яркими образами.|Сверяю архив по датам, нахожу расхождения и разбиваю записи по категориям.|Веду переговоры, подбирая формулировки, которые устроят обе стороны.|Сопоставляю оговорки свидетелей, чтобы вычислить скрытый мотив.|В каждой хронике стараюсь найти общую идею и объяснить, чему учит эта история.|Пишу инструкцию с этапами, сроками и измеримыми результатами.|Изучаю принципы связи между городами, моделирую непривычные схемы обмена данными.|Передаю смысл сна через метафоры, но трудно разложить его по пунктам.',
'Учу ребят смело приниматься за новое дело и сам показываю первый шаг.|Учу детей беречь землю и разумно распоряжаться тем, что даёт хозяйство.|Объясняю одну идею на множестве примеров из разных языков и книг.|Передаю семейную мудрость, за общим столом каждый воспитанник чувствует себя принятым.|Учу юных артистов великодушию и ответственности за тех, кто смотрит на них со сцены.|Обучаю врачей через пошаговые упражнения и внимательный разбор ошибок.|Помогаю супругам понять, что они должны друг другу и что означает честное соглашение.|С учениками исследуем, как утрата меняет взгляды человека на жизнь и смерть.|Веду семинар о смысле жизни, ищу принципы, объединяющие разные учения.|Признаю ценность методики, только когда ученики показывают измеримый результат.|Считаю, что знания должны служить всему обществу, создаю свободный университет будущего.|Учу видеть за различиями единство и относиться с состраданием к каждому существу.',
'В любви мне нравится самому сделать первый шаг и завоевать внимание.|Наслаждаюсь фактурой ткани, вкусом спелой груши и уютом своего сада.|Меня очаровывает остроумная переписка, люблю лёгкую игру слов.|Самый дорогой подарок для меня — вечер с близкими за домашней выпечкой.|Люблю роскошные постановки, блеск костюмов и восхищение публики.|Выбираю украшение неделями, крошечная неровность портит удовольствие от красоты.|Счастлив в парном танце, где каждый жест уравновешен ответом партнёра.|Люблю драматичные полотна, в которых страсть соседствует со страхом потери.|Меня привлекают путешествия с любимым человеком и общие духовные идеалы.|Ценю проверенную годами верность и сдержанную красоту строгих форм.|Вместе с друзьями создаём экспериментальную музыку, ценю свободу каждого участника.|В музыке ищу совершенную красоту, от которой исчезает ощущение границ между людьми.',
'Мне тяжело ждать разрешения на старт. Учусь сдерживать порыв начать немедленно.|Годами откладываю понемногу на ремонт дома, ограничивая расходы.|Приходится долго учиться выражать мысли кратко, проверяю каждое слово перед отправкой.|Много лет отвечаю за уход за пожилыми родственниками, поддерживаю устойчивый быт.|Даже после долгих репетиций боюсь выйти на сцену под своим именем.|Каждый день проверяю сотни маленьких деталей по строгому регламенту.|Десятилетиями слежу, чтобы правила труда одинаково защищали обе стороны договора.|Во время тяжёлого кризиса сохраняю выдержку и беру на себя самые трудные решения.|Долгие годы соблюдаю строгие обеты и отвечаю за сохранение традиции школы.|Строю систему, в которой на годы вперёд распределены обязанности и ресурсы.|Создаю устойчивые правила для международной сети независимых исследователей.|Регулярно дежурю в удалённом хосписе, учусь спокойно оставаться рядом с чужой болью.'
].map(x=>x.split('|'));
const nature=['инициатива и прямой вызов','устойчивость и сохранение ценного','подвижность мысли и обмен сведениями','защита близких и память о доме','личное творчество и признание','точность, отбор и исправление деталей','согласование интересов и равновесие','скрытые мотивы и трансформация в кризисе','поиск смысла и принципов','долгий труд ради результата','сети единомышленников и обновление общества','сострадание, воображение и единство'];
const functionOf=['ощущение своего авторитета','эмоциональный отклик','способ действовать и бороться','работа мысли и речи','передача знания и ценностей','вкус, удовольствие и отношения','долг, ограничения и выдержка'];
function scenario(t,j,run){
 if(!run)return t;
 if(j===1)return {...t,prompt:casesByPlanet[run%7][t.id-11]+' Определите пространство, в котором это проявляется.'};
 if(j===7)return {...t,prompt:[
 'Медиатор всегда находит общее решение. Но когда приходится без совета коллег выбирать свой путь, он неделями откладывает первый шаг.',
 'Следователь умеет разгадывать самые опасные дела, а после работы будто ищет новый кризис. Он хочет обустроить дом и научиться спокойно копить.',
 'Преподаватель видит смысл любого события, но теряется в фактах. Теперь он берёт интервью и учится слышать вопросы собеседника.',
 'Начальница смены наладила работу цеха, но с сыном говорит только о расписании. Она хочет, чтобы дома ему было тепло и спокойно.',
 'Музыкант привык играть в оркестре. Друзья предложили ему представить собственную композицию и самому вести репетиции.',
 'Дизайнер легко представляет будущий сад до последнего оттенка. Заказчик ждёт точного плана посадки, а тот не знает, за что взяться.',
 'Спортсмен привык один прокладывать трассу. В парной гонке предстоит учитывать ритм и замечания партнёра.',
 'Хозяин семейного магазина умеет создавать запасы. После потери помещения ему предстоит принять перемены и разобраться в причинах кризиса.',
 'Корреспондент быстро собирает факты из десятков источников. Редактор просит сформулировать главный принцип, который связывает их воедино.',
 'Волонтёр согреет каждого ребёнка и создаст ощущение дома. Теперь нужно наладить работу центра на годы вперёд.',
 'Солисту легко зажечь зал. Ему хочется создать движение, где смогут проявиться и люди, привыкшие оставаться за сценой.',
 'Реставратор замечает каждый скол. В собственной живописи он учится отпускать контроль и доверять общему настроению картины.'
 ][t.id-79]};
 if(j===8){
 const claims=['Поэтому ему нельзя поручить исследование архива, он не способен мыслить сложными категориями.','Поэтому будущий супруг точно сохранит ей верность, а семейная жизнь сложится без потрясений.','Он наверняка станет блестящим переводчиком с выдающейся памятью и писательским талантом.','На переговорах обе грахи проявятся с равной силой и дадут одну и ту же реакцию.','Поэтому даже в новом театре он с первого дня уверенный лидер и зрелый артист.','Ему следует бросить технические упражнения, забыть о точности и полагаться исключительно на вдохновение.'];
 const opts=[t.fields[0].o[0],claims[t.id-91]];
 return {...t,prompt:opts.join(' '),fields:[{...t.fields[0],o:opts,c:[opts[1]]},...t.fields.slice(1)]};
 }
 if(j===9)return {...t,story:[
 'Готовлю выставку о городе своего детства. Стоит представить двор, и я слышу музыку, вижу сотни оттенков. Пока подбираю краски, уже рисую другую улицу. Галерея ждёт хотя бы одну законченную работу. Как сохранить вдохновение и успеть?',
 'Когда дочь потеряла работу, я в тот же вечер составил ей график поиска и оплатил аренду. Она расплакалась и сказала, что хотела просто поговорить. Я привык доказывать заботу делом. Что я упускаю?',
 'На фестивале я помогаю друзьям с аранжировками. Меня попросили спеть своё произведение. Представляю реакцию зала и хочу опять спрятаться за чужим именем. Придётся ли мне уйти из группы, чтобы найти свой голос?',
 'Друзья попросили меня провести курс. Я собрал библиотеку примеров из разных традиций, чувствую настроение аудитории и с удовольствием объясняю отдельные темы. Но каждый новый источник меняет план. Как решить, чему я хочу научить слушателей, и довести курс до первого занятия?'
 ][t.id-97]};
 if(j<3||j>6)return t;
 const target=[0,1,2,4,5,7,11][t.id-72];
 return {...t,fields:t.fields.map(f=>{
 if(f.type!=='scene')return f;
 const g=j===6?D.grahas.indexOf(f.c[0]):Math.floor((t.id-30)%14/2);
 const s=j===6?target:D.signs.indexOf(f.c[0]);
 return {...f,l:casesByPlanet[g][s]};
 })};
}
function explain(t,j){
 if(j===0)return ['','Полный оборот равен 360°. Делим на 12 равных секторов, получаем 30° на знак.','Созвездия имеют разные границы. В зодиаке измеряют равные угловые участки эклиптики.','В тропической системе точка весеннего равноденствия задаёт 0° Овна.','Изменяется направление оси вращения Земли, поэтому точка равноденствия сдвигается относительно звёзд.','Движение оси — процесс. Айанамша измеряет угол, эклиптика задаёт путь, а раси — его часть.','','','Одна точка может иметь разные координаты, если начала двух шкал не совпадают.'][t.id-1];
 if(j===1)return nature[t.id-11]+'. Стихия связывает варну и цель · '+[2,5,6].map(k=>t.fields[k].c[0]).join(' → ');
 if(j>=3&&j<=6)return t.fields.filter(f=>f.type==='scene').map(f=>f.c[0]+' · '+(j===6?functionOf[D.grahas.indexOf(f.c[0])]:nature[D.signs.indexOf(f.c[0])])).join('\n');
 if(j===7)return 'Кету показывает привычный навык · '+t.fields[2].c[0]+'. Раху указывает, что развивать · '+t.fields[3].c[0]+'. Крайность этого стремления · '+t.fields[4].c[0]+'.';
}
function checkpoint(){
 frame();
 const t=T[d.j],left=t.tasks.length-d.i;
 const p=add(area,'section','','ma-card ma-stop');
 add(p,'b','✦  Часть '+d.i/5+' пройдена');
 add(p,'h2',t.attr+' · '+d.i+' из '+t.tasks.length);
 const meter=add(p,'progress');meter.max=t.tasks.length;meter.value=d.i;
 add(p,'p','Ответы сохранены на этом устройстве. Если остановишься сейчас, продолжишь с задания '+(d.i+1)+'. Разбор откроется в конце испытания.');
 btn(p,'Продолжить · '+Math.min(5,left)+' '+(left===1?'задание':left<5?'задания':'заданий'),draw,'gold');
 btn(p,'Сделать перерыв и выйти',exit);
}
function celebration(){
 const stage=add(area,'div','','ma-blessing');
 img(stage,'durga.webp','Шакти в образе Ма Дурги');
 img(stage,'assets/prologue/shiva.webp','Шива');
 const p=add(area,'section','','ma-card ma-dialog');
 const words=[
 ['Шакти','Поздравляю тебя, дитя моё! Ты узнал мою силу в двенадцати знаках. Когда встретишь человека, чьи поступки тебе непонятны, вспомни, как по-разному одна и та же сила звучала в каждом зале.'],
 ['Шива','А я поздравляю тебя с тем, что ты научился видеть за этими различиями единство. Сохрани эту ясность. Мы с Шакти дарим тебе зодиак и звание «Раси-таттва-гья».']
 ];
 let k=0;
 const name=add(p,'b'),line=add(p,'p');
 function speak(){
   name.textContent=words[k][0];
   stage.dataset.speaker=k;
   b.textContent='Показать текст';
   typeText(line,words[k][1],()=>b.textContent=k?'Открыть подарок':'Выслушать Шиву');
 }
 const b=btn(p,'',()=>{
   if(completeText())return;
   if(!k){k++;speak();return}
   if(previewGift){
     frame();
     const p=add(area,'section','','ma-card');
     reward(p);
     btn(p,'Вернуться к экзамену',()=>location.assign('signs-preview.html?durga=1'),'gold');
   }else go('results');
   const prize=area.querySelector('.ma-prize');
   if(prize){
     prize.classList.add('unseal');
     for(let n=0;n<24;n++)add(prize,'i','','ma-spark').style.setProperty('--angle',15*n+'deg');
   }
 },'gold');
 speak();
}
function play(){
 const t=scenario(T[d.j].tasks[d.i],d.j,d.runs[d.j]), fields=t.fields, row=d.answers[t.id]??=[];
 panel=add(area,'section','','ma-card');
 add(panel,'h2',t.prompt);
 if(t.story){
 add(panel,'div','','ma-person').style.backgroundPosition=(t.id-97)*100/3+'% 50%';
 add(panel,'p',t.story);add(panel,'strong','Учебная карта · вымышленная история');
 const chart=add(panel,'div','','ma-chart');t.chart.forEach(s=>add(chart,'span',s));
 add(panel,'p','Сформулируйте разбор своими словами. Затем соберите его из карточек. Оцениваются только связи между карточками и вопросами.');
 const draft=add(panel,'textarea');draft.placeholder='Мой разбор…';draft.maxLength=2400;draft.value=d.drafts[t.id]||'';draft.oninput=()=>{d.drafts[t.id]=draft.value;keep()};
 }
 const update=[];
 function changed(){keep();update.forEach(fn=>fn())}
 function field(k,p=panel){
 const f=fields[k],box=add(p,'section','','ma-field');
 if(f.l)add(box,'strong',f.l);
 if(f.type==='num'){
 const n=add(box,'input');n.inputMode='numeric';n.maxLength=3;n.placeholder='Введите число';n.value=row[k]??'';n.setAttribute('aria-label',f.l);
 n.oninput=()=>{row[k]=n.value=n.value.replace(/\D/g,'');changed()};return;
 }
 const many=f.type==='multi'||f.c.length>1;
 if(many)add(box,'small','Отметьте несколько вариантов');
 const choose=i=>{
 let x=row[k]||[];
 row[k]=x.includes(i)?x.filter(n=>n!==i):many?[...x,i]:[i];
 changed();
 };
 if(f.type==='wheel'){
 const w=wheel(box,f.o,choose);update.push(()=>Array.from(w.children).forEach((b,i)=>b.setAttribute('aria-pressed',!!row[k]?.includes(i))));return;
 }
 const grid=add(box,'div','',f.o.every(x=>x.length<16)?'ma-grid':'ma-list');
 if(f.type==='idea'){
 const sel=add(grid,'select');sel.setAttribute('aria-label',f.l);sel.add(new Option('Выберите смысловой блок',''));
 shuffle(f.o).forEach(x=>sel.add(new Option(x,f.o.indexOf(x))));
 sel.value=row[k]?.[0]??'';sel.onchange=()=>{if(sel.value!=='')row.forEach((v,i)=>{if(v?.[0]===+sel.value)row[i]=[]});row[k]=sel.value===''?[]:[+sel.value];changed()};
 const caption=add(box,'p');update.push(()=>{sel.value=row[k]?.[0]??'';caption.textContent=f.o[row[k]?.[0]]||''});return;
 }
 shuffle(f.o).forEach(x=>{const i=f.o.indexOf(x),b=btn(grid,x,()=>choose(i));update.push(()=>b.setAttribute('aria-pressed',!!row[k]?.includes(i)))});
 }
 if(t.id===10){
 let focus=Math.max(0,fields.slice(0,12).findIndex((_,i)=>!row[i]?.length));
 const w=wheel(panel,signsBlank(),i=>{focus=i;changed()});
 function signsBlank(){return D.signs.map((_,i)=>String(i+1))}
 const grid=add(panel,'div','','ma-grid');
 shuffle(D.signs).forEach(s=>btn(grid,s,()=>{for(let i=0;i<12;i++)if(row[i]?.[0]===D.signs.indexOf(s))row[i]=[];row[focus]=[D.signs.indexOf(s)];focus=(focus+1)%12;changed()}));
 update.push(()=>Array.from(w.children).forEach((b,i)=>{b.textContent=D.signs[row[i]?.[0]]||i+1;b.setAttribute('aria-pressed',focus===i)}));
 add(panel,'h3','Границы секторов');const cols=add(panel,'div','','ma-cols');
 for(let k=12;k<24;k++)field(k,cols);
 add(panel,'h3','Соедините противоположные знаки');
 const pairs=wheel(panel,D.signs,null);
 for(let k=24;k<30;k++){
 field(k);
 const link=add(pairs,'i');
 update.push(()=>{
 const end=row[k]?.[0],start=k-24;link.hidden=end==null;
 if(end==null)return;
 const point=i=>[50+40*Math.sin((i-3.5)*Math.PI/6),50-42*Math.cos((i-3.5)*Math.PI/6)];
 const [x,y]=point(start),[u,v]=point(end);
 link.style.cssText='left:'+x+'%;top:'+y+'%;width:'+Math.hypot(u-x,v-y)+'%;transform:rotate('+Math.atan2(v-y,u-x)+'rad)';
 });
 }
 }else{
 let ids=fields.map((_,i)=>i);
 if(fields[0].type==='scene'){
 const scenes=ids.filter(i=>fields[i].type==='scene');
 ids=[...shuffle(scenes),...ids.slice(scenes.length)];
 }
 ids.forEach(k=>field(k));
 }
 const n=add(panel,'small');
 const submit=btn(panel,d.i+1===T[d.j].tasks.length?'Завершить испытание':'Принять ответ',()=>{
 if(d.i+1<T[d.j].tasks.length){d.i++;if(d.i%5===0){keep();checkpoint()}else go('play');return}
 d.complete.push(d.j);
 const r=E.result(d);
 if(r.pass)d.award={title:'RĀŚI-TATTVA-JÑA',date:new Date().toISOString(),scores:r.scores,total:r.total,attempt:d.attempt,blessing:D.victory[5]};
 go('review');
 },'gold');
 update.push(()=>{const count=fields.filter((f,k)=>E.valid(f,row[k])).length;n.textContent='Заполнено '+count+' из '+fields.length;submit.disabled=count!==fields.length});
 update.forEach(fn=>fn());
}
function report(j,p){
 const t=T[j],r=E.result(d),weak=new Map();
 add(p,'h3',t.name+' · '+fmt(r.scores[j])+'/'+t.tasks.length);
 const box=add(p,'div');
 t.tasks.forEach(original=>{
 const task=scenario(original,j,d.runs[j]);
 const x=add(p,'details');
 add(x,'summary',task.id+'. '+task.prompt.slice(0,60)+(task.prompt.length>60?'…':'')+' · '+fmt(E.score(task,d))+'/1');
 add(x,'p',task.prompt);
 if(task.story)add(x,'p',task.story+'\n'+task.chart.join(' · '));
 if(d.drafts[task.id])add(x,'p','Ваш разбор\n'+d.drafts[task.id]);
 task.fields.forEach((f,i)=>{
 const value=d.answers[task.id][i],wrong=E.points(f,value)<1;
 const label=f.l||'Ответ',given=f.type==='num'?value:value.map(n=>f.o[n]).join(', ');
 if(wrong){
 const topic=f.type==='scene'||['Знак','Кету','Раху'].includes(label)?given+' → '+f.c.join(', '):j===2?task.prompt+' · '+label:j===7?task.fields[0].c+' — '+task.fields[1].c:j===8?task.note.split('.')[0]:label==='Ответ'?task.prompt:label;
 weak.set(topic,(weak.get(topic)||0)+1);
 }
 add(x,'p',label+'\n'+(wrong?'Ваш выбор · '+given+'\nВерно · ':'✓ ')+f.c.join(', '),wrong?'miss':'');
 });
 const note=task.note||explain(task,j);if(note)add(x,'p',note,'note');
 });
 add(box,'p',weak.size?'Повторите · '+[...weak].sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+(n>1?' ×'+n:'')).join(' · '):'Все связи определены верно.');
 if(weak.size)add(box,'small','Куда вернуться · '+['Кайлас, урок Бхригу','Побережье, урок Варуны','Достоинства грах в залах знаков','Овен — Рак','Лев — Скорпион','Стрелец — Рыбы','Обители управителей','Уроки Ганеши','Сила и функции грах, оси узлов','Грахи в знаках и уроки Ганеши'][j]);
}
function certificatePanel(p){
 const box=add(p,'section','','ma-certificate');
 add(box,'strong','Сертификат «Раси-таттва»');
 const note=add(box,'p');
 if(['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
   note.textContent='Локальная проверка. Выдача и отправка сертификата доступны на сайте после сохранения результата в профиле.';
   return;
 }
 const issue=btn(box,'Получить сертификат',async()=>{
   issue.disabled=true;
   note.textContent='Проверяем результат…';
   try{
     const cert=await issueQuestCertificate('signs');
     if(!cert.ok||cert.block!=='signs')throw Error('pending');
     issue.remove();
     const pdf=add(box,'a','Скачать PDF');
     pdf.href=MOKSHA_CONFIG.questApiBaseUrl+'/api/certificate/'+encodeURIComponent(cert.id)+'/pdf';
     pdf.target='_blank';pdf.rel='noopener';
     const verify=add(box,'a','Проверить подлинность');
     verify.href='verify.html?id='+encodeURIComponent(cert.id);verify.target='_blank';verify.rel='noopener';
     note.textContent='Копию можно отправить на подтверждённую почту из профиля.';
     const mail=btn(box,'Отправить на почту',async()=>{
       mail.disabled=true;
       note.textContent='Отправляем…';
       const reply=await emailCertificate('signs').catch(()=>({ok:false}));
       if(reply.ok){note.textContent='Сертификат отправлен.';mail.remove();return}
       mail.disabled=false;
       if(['no_email','email_not_verified'].includes(reply.error)){
         note.textContent='Сначала подтвердите почту в личном кабинете.';
         const link=add(note,'a','Перейти в кабинет');link.href='profile.html#emailPanel';
       }else note.textContent='Отправить пока не удалось. Попробуйте ещё раз.';
     });
   }catch{
     issue.disabled=false;
     note.textContent='Сервер пока не подтвердил результат. Проверьте соединение и повторите попытку. Сертификат также доступен в кабинете после синхронизации.';
   }
 });
}
function reward(p){
 const prize=add(p,'div','','ma-prize');
 img(prize,'durga-badge.svg?v=2','Золотой зодиак Ма Дурги','ma-badge');
 add(prize,'strong','Раси-таттва-гья');
 add(prize,'span','Знающий природу знаков зодиака');
 add(prize,'small','✦ Награда в личном кабинете');
}
function results(){
 const r=E.result(d),p=add(area,'section','','ma-card');
 if(r.pass){
 reward(p);
 add(p,'h2','Глава II завершена · Знаки зодиака');

 add(p,'p','Благословение Великой Матери получено.');
 certificatePanel(p);
 btn(p,'К вратам следующей главы',()=>go('next'),'gold');
 }else add(p,'p',D.fail);
 add(p,'h2',r.level+' · '+fmt(r.total)+'/100');
 add(p,'small','Попытка '+d.attempt+' · Нужно 80/100 и не меньше 60% в каждом испытании.');
 const best=Math.max(...r.scores.map((x,j)=>x/T[j].tasks.length));
 if(best)add(p,'p','Сильные темы · '+T.filter((t,j)=>r.scores[j]/t.tasks.length===best).map(t=>t.name).join(' · '));
 T.forEach((t,j)=>{
 const x=add(p,'details');add(x,'summary',t.name+' · '+fmt(r.scores[j])+'/'+t.tasks.length+(r.weak.includes(j)?' · повторить':''));
 x.ontoggle=()=>{if(x.open&&x.childElementCount===1)report(j,x)};
 if(!r.pass&&(r.weak.length?r.weak.includes(j):r.scores[j]<t.tasks.length)){
 btn(p,'Повторить · '+t.attr,()=>{
 d.complete=d.complete.filter(n=>n!==j);d.attempt++;d.runs[j]=(d.runs[j]||0)+1;
 t.tasks.forEach(q=>{delete d.answers[q.id];delete d.drafts[q.id]});
 d.j=j;d.i=0;go('intro');
 });
 }
 });
 btn(p,'Вернуться в мир MOKSHA',exit,'gold');
}
function draw(){
 frame();
 const t=T[d.j];
 switch(d.phase){
 case 'ganesha':return story(D.ganesha,'Отправиться к Великой Ма',()=>{conch();go('welcome')});
 case 'welcome':return story(D.welcome,'Я готов, Ма',()=>go('intro'));
 case 'intro':return story([t.intro],'Начать испытание',()=>{if(!d.j)conch();go('play')});
 case 'play':return play();
 case 'review':{
 deity();
 const p=add(area,'section','','ma-card');
 if(d.j===5)rooms(p);
 if(t.outro)add(p,'p',t.outro);
 report(d.j,p);
 btn(p,d.complete.length===10?'Итоги экзамена':'К следующему испытанию',()=>{
 if(d.complete.length===10)return go('final');
 d.j=T.findIndex((_,j)=>!d.complete.includes(j));d.i=0;go('intro');
 },'gold');
 if(d.complete.length<10)btn(p,'Отдохнуть и продолжить позже',()=>{
   d.j=T.findIndex((_,j)=>!d.complete.includes(j));d.i=0;d.page=0;d.phase='intro';exit();
 });
 break}
 case 'final':{
 deity();const p=add(area,'section','','ma-card');
 const teachers=add(p,'div','','ma-teachers');
 ['bhrigu-seated','varuna-standing','ganesha'].forEach(x=>img(teachers,'assets/signs/characters/'+x+'.webp',x));
 rooms(p);btn(p,'Выслушать Ма Дургу',()=>go(E.result(d).pass?'victory':'results'),'gold');break}
 case 'victory':return d.page===7?celebration():story(D.victory,'Получить благословение',()=>go('victory',7));
 case 'next':return story(D.next,'Вернуться в мир MOKSHA',()=>{d.phase='results';exit()});
 default:results();
 }
}

if(previewGift){frame();celebration()}else{keep();draw()}
};
