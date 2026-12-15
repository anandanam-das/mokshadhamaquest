'use strict';

window.createIndraCompanion = function (storageKey, stage) {
  const widget = document.getElementById('indraWidget');
  const portrait = document.getElementById('indraCompanion');
  const bubble = document.getElementById('indraSpeech');
  const reopen = document.getElementById('indraReopen');
  const talk = document.getElementById('indraTalk');
  const preference = storageKey + ':collapsed';
  let collapsed = localStorage.getItem(preference) === 'yes';
  let visible = false;
  let timer;
  let stop = () => {};

  const thoughts = [
    'Даже Царю Небес порой приходится выслушать всех, прежде чем принять решение. Прочти каждый вариант.',
    'Попробуй пересказать эпизод одной фразой. Какой поступок ты выберешь?',
    'Попробуй разделить два вопроса. За что отвечает граха? Как это проявляется в знаке?',
    'Представь, что имя героя тебе неизвестно. По какой детали ты узнаешь граху?',
    'В обители у каждого своё дело. А за что отвечает граха, которую ты сейчас изучаешь?',
    'Если два ответа кажутся верными, найди в истории деталь, которая поможет их различить.',
    'Знаешь, что я ценю в советниках? Умение объяснить свой выбор. Попробуй убедить меня!',
    'Посмотри на героя ещё раз. Что он чувствует, чего хочет и как действует?',
  ];
  const mapLines = [
    'Слышишь, как оживает обитель? Ещё недавно в этих залах гулял один ветер.',
    'Я присмотрю за обителью. Если захочешь вернуться к пройденному, загляни в любой восстановленный зал.',
    'С небес видна вся обитель. А чтобы понять, как здесь живут, нужно заглянуть внутрь каждого зала.',
  ];
  const signs = {
    aries: 'Отлично! В Овне особенно интересно, кто решается сделать первый шаг.',
    taurus: 'Верно! Телец умеет придать замыслу форму, которую можно увидеть и ощутить.',
    gemini: 'Вот это наблюдательность! В Близнецах одна деталь ведёт к другой.',
    cancer: 'Точно! В Раке многое становится яснее, когда понимаешь, что человеку дорого.',
    leo: 'Блестяще! Во Льве особенно заметно, как человек раскрывает себя перед другими.',
    virgo: 'Верно! В Деве порой одна мелочь объясняет, как устроено целое.',
    libra: 'Прекрасно! В Весах важно увидеть обе стороны и то, что происходит между ними.',
    scorpio: 'Хорошая работа! В Скорпионе самое важное часто скрыто за первым впечатлением.',
    sagittarius: 'В самую точку! В Стрельце за поступком проступает убеждение.',
    capricorn: 'Так держать! В Козероге к цели ведёт целая цепочка решений.',
    aquarius: 'Отлично! В Водолее интересно проследить, как идея связывает разных людей.',
    pisces: 'Верно! В Рыбах отдельные образы складываются в одно переживание.',
  };
  const praise = [
    'Три вопроса позади! А теперь попробуй найти похожий пример в собственной жизни.',
    'Хорошая работа! Какую деталь из этой истории ты вспомнишь завтра?',
    'Вот теперь я понимаю, почему Шива позвал именно тебя!',
    'Ещё одна победа! Пожалуй, на следующем совете богов мне пригодится твоя помощь.',
    'Прекрасно! Теперь попробуй объяснить эту связь тому, кто впервые слышит о грахах.',
    'Три верных ответа! Мне по душе такая внимательность.',
  ];

  let lastLine;
  function dismiss() {
    clearTimeout(timer);
    stop();
    bubble.hidden = true;
  }
  function say(lines) {
    if (!visible || collapsed) return;
    dismiss();
    const choices = lines.filter(line => line !== lastLine);
    lastLine = choices[Math.floor(Math.random() * choices.length)];
    bubble.textContent = lastLine;
    bubble.hidden = false;
    stop = animateSpeech(portrait, lastLine);
    timer = setTimeout(dismiss, 6500);
  }
  function show(active) {
    visible = Boolean(active);
    dismiss();
    widget.hidden = !visible || collapsed;
    reopen.hidden = !visible || !collapsed;
    if (visible && !portrait.hasAttribute('src')) {
      portrait.src = reopen.querySelector('img').src = 'assets/signs/characters/indra-idle.webp';
    }
  }
  talk.addEventListener('click', () => say(stage() === 'map' ? mapLines : thoughts));
  bubble.addEventListener('click', dismiss);
  document.getElementById('indraHide').addEventListener('click', () => {
    collapsed = true;
    localStorage.setItem(preference, 'yes');
    show(visible);
    reopen.focus({preventScroll:true});
  });
  reopen.addEventListener('click', () => {
    collapsed = false;
    localStorage.removeItem(preference);
    show(visible);
    talk.focus({preventScroll:true});
  });

  return {
    show,
    celebrate(index) {
      const line = signs[stage()];
      if (line && index % 3 === 0 && lastLine !== line) say([line]);
      else say(line ? praise : ['Отлично! Даже знакомая тропа открывается по-новому.', 'Хорошая работа! Знание крепнет с каждым повторением.']);
    },
  };
};
