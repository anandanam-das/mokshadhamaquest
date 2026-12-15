'use strict';

window.createSignsCompanion = function (storageKey, getState) {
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

  function shivaLines({ stage, bhriguFinished }) {
    if (stage === 'kailash') return [
      'Представь, что ты стоишь на вершине Кайласа. Где на небесном круге ты отметишь начало отсчёта?',
      'Закрой глаза и мысленно пройди круг от Овна до Рыб. Какие знаки ты встретишь по пути?',
      'Если собьёшься, вспомни, сколько градусов в одном знаке. Так ты снова найдёшь своё место на круге.',
    ];
    if (stage === 'coast') return [
      'Прислушайся к прибою. Какую стихию ты узнаёшь в самой волне, а какую — в ветре, что её поднимает?',
      'Вспомни три знака одной стихии. Что у них общего? А чем они отличаются друг от друга?',
      'Варуна открыл тебе природу стихий. Попробуй заметить их проявления в том, что окружает тебя прямо сейчас.',
    ];
    return bhriguFinished ? [
      'С вершины ты увидел небесный круг. Теперь спустись к океану. Там тебя ждёт Варуна.',
      'Видишь, как мерцает побережье? Иди туда. Я буду рядом.',
    ] : [
      'Видишь вершину Кайласа? Коснись её. Там тебя ждёт Бхригу Муни.',
      'Я рядом. Когда захочешь спросить меня о пути, просто коснись меня.',
      'Чтобы понять, как устроена обитель, сперва взгляни на неё с высоты. Начни с Кайласа.',
    ];
  }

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
    if (!visible) return;
    const indra = getState().indraJoined;
    const src = indra ? 'assets/signs/characters/indra-idle.webp' : 'assets/prologue/shiva.webp';
    if (portrait.getAttribute('src') !== src) {
      portrait.src = reopen.querySelector('img').src = src;
      portrait.alt = indra ? 'Индра' : 'Шива';
      widget.setAttribute('aria-label', portrait.alt);
      talk.setAttribute('aria-label', indra ? 'Поговорить с Индрой' : 'Поговорить с Шивой');
      document.getElementById('indraHide').setAttribute('aria-label', indra ? 'Свернуть Индру' : 'Свернуть Шиву');
      reopen.setAttribute('aria-label', indra ? 'Развернуть Индру' : 'Развернуть Шиву');
    }
  }
  talk.addEventListener('click', () => {
    const state = getState();
    if (!state.indraJoined) say(shivaLines(state));
    else say(state.stage === 'map' ? mapLines : thoughts);
  });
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
      const { stage, indraJoined } = getState();
      if (!indraJoined) {
        say(stage === 'kailash' ? [
          'Верно! С каждым шагом небесный круг становится тебе знакомее.',
          'Ещё один шаг к вершине. Запомни, что помогло тебе найти ответ.',
        ] : [
          'Верно! Ты уже различаешь то, что скрыто под поверхностью.',
          'Хорошая работа! Попробуй теперь объяснить свой ответ Варуне своими словами.',
        ]);
        return;
      }
      const line = signs[stage];
      if (line && index % 3 === 0 && lastLine !== line) say([line]);
      else say(line ? praise : ['Отлично! Даже знакомая тропа открывается по-новому.', 'Хорошая работа! Знание крепнет с каждым повторением.']);
    },
  };
};
