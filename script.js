// Меню-бургер на узких экранах
const burger = document.querySelector('.burger');
const nav = document.getElementById('nav');

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

burger.addEventListener('click', () => {
  setMenu(burger.getAttribute('aria-expanded') !== 'true');
});

// Закрываем меню после перехода по пункту и по Escape
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

// Переключатель «Хочу переехать в Италию» / «Я уже в Италии»
const tabs = [...document.querySelectorAll('.tabs__tab')];

function selectTab(tab, focus = false) {
  tabs.forEach((item) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
  if (focus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const step = event.key === 'ArrowRight' ? 1 : -1;
    selectTab(tabs[(index + step + tabs.length) % tabs.length], true);
  });
});

// Тест «Не знаю, что выбрать»
// Вопросы идут по развилке: сначала «где вы сейчас», дальше ветка «хочу переехать»
// или «уже в Италии». В конце — названия подходящих карточек со страницы (сами варианты
// никуда не ведут) и кнопка записи на консультацию.
// ЧЕРНОВАЯ ЛОГИКА, её нужно согласовать с Катей.
const YES_NO = [['yes', 'Да'], ['no', 'Нет']];

const QUESTIONS = {
  where: {
    text: 'Где вы сейчас?',
    answers: [['abroad', 'Ещё не в Италии'], ['italy', 'Уже в Италии']],
  },

  // Ветка «хочу переехать»: цель → проверка главного требования → родственники
  plan: {
    text: 'Что вы планируете делать в Италии?',
    answers: [
      ['study', 'Учиться'],
      ['work', 'Работать по найму в итальянской компании'],
      ['remote', 'Работать удалённо на зарубежную компанию или клиентов'],
      ['self', 'Работать на себя'],
      ['income', 'Жить на пассивный доход'],
      ['family', 'Переехать к родственнику'],
      ['protection', 'Мне нужна международная защита'],
    ],
  },
  relatives: {
    text: 'Живёт ли в Италии ваш близкий родственник?',
    answers: YES_NO,
  },

  // Ветка «уже в Италии»: что нужно сделать
  need: {
    text: 'Что вам нужно?',
    answers: [
      ['renewal', 'Продлить ВНЖ или сменить его основание'],
      ['first', 'Оформить первые документы: codice fiscale, медкарту, прописку'],
      ['cohesion', 'Остаться с родственником, который живёт в Италии'],
      ['pmzh', 'Получить ПМЖ или гражданство'],
      ['business', 'Открыть ИП или разобраться с налогами'],
      ['admission', 'Поступить учиться'],
      ['papers', 'Получить справку: о жилье или о несудимости'],
      ['protection', 'Мне нужна международная защита'],
    ],
  },
};

// Цель переезда → карточка и вопрос про её главное требование.
// Если ответ «нет», карточка всё равно показывается, но с предупреждением:
// «Минимальное требование: <warn> Разберём на консультации, как быть.»
const PLANS = {
  study: {
    card: 'study',
    check: 'Знаете ли вы английский или итальянский на уровне B2 или выше?',
    warn: 'английский или итальянский не ниже B2.',
  },
  work: {
    card: 'work',
    check: 'Есть ли у вас работодатель в Италии, готовый оформить разрешение на работу (nulla osta)?',
    warn: 'работодатель в Италии, который оформит для вас nulla osta.',
  },
  remote: {
    card: 'nomad',
    check: 'Ваш доход от удалённой работы — от 26 000 евро в год?',
    warn: 'доход от удалённой работы от 26 000 евро в год.',
  },
  self: {
    card: 'self',
    check: 'Ваш доход — более 8500 евро в год?',
    warn: 'доход более 8500 евро в год.',
  },
  income: {
    card: 'elettiva',
    check: 'Ваш пассивный доход — от 31 000 евро в год?',
    warn: 'подтверждённый пассивный доход от 31 000 евро в год.',
  },
  family: { card: 'family' },
  protection: { card: 'protection' },
};

// Что нужно в Италии → карточки вкладки «Я уже в Италии» (защита — карточка из первой вкладки)
const NEEDS = {
  renewal: ['renewal'],
  first: ['first'],
  cohesion: ['cohesion'],
  pmzh: ['pmzh'],
  business: ['partita', 'taxes'],
  admission: ['admission'],
  papers: ['idoneita', 'nesud'],
  protection: ['protection'],
};

// Какой вопрос задать следующим. null — вопросы кончились, пора показывать результат.
function nextQuestion(answers) {
  if (!answers.where) return QUESTIONS.where;
  if (answers.where === 'italy') return answers.need ? null : QUESTIONS.need;

  if (!answers.plan) return QUESTIONS.plan;
  const plan = PLANS[answers.plan];
  if (plan.check && !answers.check) return { key: 'check', text: plan.check, answers: YES_NO };
  // про родственников спрашиваем всех, кроме тех, кто и так едет к семье или за защитой
  if (plan.check && !answers.relatives) return QUESTIONS.relatives;
  return null;
}

// Какие карточки показать в результате: [{ id — без приставки «opt-», warn — предупреждение }]
function pickVariants(answers) {
  if (answers.where === 'italy') return NEEDS[answers.need].map((id) => ({ id }));

  const plan = PLANS[answers.plan];
  const variants = [{ id: plan.card, warn: answers.check === 'no' ? plan.warn : '' }];
  if (answers.relatives === 'yes') variants.push({ id: 'family' });
  return variants;
}

Object.entries(QUESTIONS).forEach(([key, question]) => { question.key = key; });

const quiz = document.getElementById('quiz');
const quizBody = document.getElementById('quiz-body');
let quizAnswers = {};
let quizPath = []; // ключи вопросов, на которые уже ответили, по порядку

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function quizButton(className, text, onClick) {
  const button = el('button', className, text);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

function quizHeading(text) {
  const heading = el('h2', 'quiz__heading', text);
  heading.id = 'quiz-heading';
  return heading;
}

function quizBack() {
  delete quizAnswers[quizPath.pop()];
  showNext();
}

// Показывает следующий вопрос или, если вопросы кончились, результат
function showNext() {
  const question = nextQuestion(quizAnswers);
  if (!question) {
    showResult();
    return;
  }

  const list = el('ul', 'quiz__options');
  question.answers.forEach(([value, label]) => {
    const item = el('li');
    item.append(quizButton('quiz__option', label, () => {
      quizAnswers[question.key] = value;
      quizPath.push(question.key);
      showNext();
    }));
    list.append(item);
  });

  quizBody.replaceChildren(
    el('p', 'quiz__step', `Вопрос ${quizPath.length + 1}`),
    quizHeading(question.text),
    list,
  );
  if (quizPath.length) quizBody.append(quizButton('quiz__link', '← Назад', quizBack));
}

function showResult() {
  const list = el('ul', 'quiz__options');

  pickVariants(quizAnswers).forEach(({ id, warn }) => {
    const card = document.getElementById(`opt-${id}`);
    // Вариант только называется: это не кнопка и никуда не ведёт
    const button = el('div', 'quiz__option quiz__option--variant');
    const sub = card.querySelector('.way__sub');
    button.append(el('strong', '', card.querySelector('.way__title').textContent));
    if (sub) button.append(el('span', '', sub.textContent));
    if (warn) button.append(el('span', 'quiz__warn', `Минимальное требование: ${warn} Разберём на консультации, как быть.`));
    const item = el('li');
    item.append(button);
    list.append(item);
  });

  const actions = el('div', 'quiz__actions');
  const book = el('a', 'button button--accent button--large', 'Записаться на консультацию');
  book.href = '#contact';
  book.addEventListener('click', () => quiz.close());
  actions.append(book, quizButton('quiz__link', 'Пройти заново', startQuiz));

  quizBody.replaceChildren(
    quizHeading(list.children.length > 1 ? 'Вам могут подойти:' : 'Вам может подойти:'),
    list,
    el('p', 'quiz__note', 'Это предварительный ответ. Точный план с документами и сроками вы получите на консультации.'),
    actions,
  );
}

function startQuiz() {
  quizAnswers = {};
  quizPath = [];
  showNext();
}

document.querySelectorAll('[data-quiz-open]').forEach((button) => {
  button.addEventListener('click', () => {
    startQuiz();
    quiz.showModal();
  });
});

document.querySelector('[data-quiz-close]').addEventListener('click', () => quiz.close());

// Клик по затемнению вокруг окна закрывает тест
quiz.addEventListener('click', (event) => {
  if (event.target !== quiz) return;
  const box = quiz.getBoundingClientRect();
  const inside = event.clientX >= box.left && event.clientX <= box.right
    && event.clientY >= box.top && event.clientY <= box.bottom;
  if (!inside) quiz.close();
});

// Появление блоков по прокрутке.
const revealItems = [...document.querySelectorAll('[data-reveal]')];
const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !calmMotion) {
  document.documentElement.classList.add('reveal-on');

  // Блоки с data-reveal появляются, когда входят в экран; соседние — по очереди
  const revealObserver = new IntersectionObserver((entries) => {
    let order = 0;
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.style.transitionDelay = `${Math.min(order, 6) * 90}ms`;
      order += 1;
      entry.target.classList.add('is-revealed');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.1 });

  revealItems.forEach((item) => revealObserver.observe(item));
}

// Галерея отзывов: стрелки листают по одной карточке
const reviewsTrack = document.querySelector('.reviews__track');
const reviewsPrev = document.querySelector('[data-reviews-prev]');
const reviewsNext = document.querySelector('[data-reviews-next]');

function reviewStep() {
  const cards = reviewsTrack.children;
  return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : reviewsTrack.clientWidth;
}

function updateReviewArrows() {
  const max = reviewsTrack.scrollWidth - reviewsTrack.clientWidth;
  reviewsPrev.disabled = reviewsTrack.scrollLeft <= 2;
  reviewsNext.disabled = reviewsTrack.scrollLeft >= max - 2;
}

reviewsPrev.addEventListener('click', () => reviewsTrack.scrollBy({ left: -reviewStep(), behavior: 'smooth' }));
reviewsNext.addEventListener('click', () => reviewsTrack.scrollBy({ left: reviewStep(), behavior: 'smooth' }));
reviewsTrack.addEventListener('scroll', updateReviewArrows, { passive: true });
window.addEventListener('resize', updateReviewArrows);
updateReviewArrows();

// На первом экране меню скрыто, видна только фотография.
// Меню появляется, когда экран с фото пройден.
const siteHeader = document.querySelector('.site-header');
const heroBlock = document.querySelector('.hero');

function updateHeader() {
  const overHero = heroBlock.getBoundingClientRect().bottom > siteHeader.offsetHeight;
  siteHeader.classList.toggle('is-over-hero', overHero);
  if (overHero && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
}

window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
updateHeader();
