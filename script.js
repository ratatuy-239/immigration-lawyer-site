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

// Переключатель «Хочу переехать» / «Уже в Италии»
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

// Тест «Какой тип ВНЖ подойдёт мне?»
// Черновая логика: два вопроса, ответ ведёт к карточке на странице.
// result — это id карточки без приставки «opt-»; название и описание берутся из неё.
const QUIZ = {
  move: {
    tab: 'tab-move',
    question: 'Что лучше всего описывает вашу ситуацию?',
    answers: [
      ['Буду учиться: вуз, языковые курсы или академия', 'study'],
      ['Меня берёт на работу итальянский работодатель', 'work'],
      ['У меня высшее образование и контракт в Италии', 'bluecard'],
      ['Работаю удалённо на зарубежную компанию или клиентов', 'nomad'],
      ['Я фрилансер или предприниматель и хочу работать в Италии на себя', 'self'],
      ['Живу на пассивный доход и не планирую работать в Италии', 'elettiva'],
      ['Еду к супругу, родителю или ребёнку, который уже живёт в Италии', 'family'],
      ['Вкладываю в итальянскую компанию или запускаю свой проект', 'investor'],
      ['Еду по приглашению университета или исследовательского центра', 'research'],
    ],
  },
  here: {
    tab: 'tab-here',
    question: 'Что вам нужно сделать?',
    answers: [
      ['Хочу продлить ВНЖ вовремя и без разрыва в статусе', 'renewal'],
      ['Хочу сменить основание, например с учёбы на работу', 'conversion'],
      ['Я супруг или родственник гражданина Италии или резидента', 'family-reasons'],
      ['У меня диплом итальянского вуза, хочу остаться и найти работу', 'after-study'],
      ['Прошу международную защиту, опекаю ребёнка или прохожу лечение', 'special'],
      ['Давно живу в Италии и хочу подаваться на постоянный статус', 'longterm'],
    ],
  },
};

const quiz = document.getElementById('quiz');
const quizBody = document.getElementById('quiz-body');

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

function renderQuiz(step, heading, answers, onBack) {
  const list = el('ul', 'quiz__options');
  answers.forEach(([label, onPick]) => {
    const item = el('li');
    item.append(quizButton('quiz__option', label, onPick));
    list.append(item);
  });

  const title = el('h2', 'quiz__heading', heading);
  title.id = 'quiz-heading';
  quizBody.replaceChildren(el('p', 'quiz__step', step), title, list);
  if (onBack) quizBody.append(quizButton('quiz__link', '← Назад', onBack));
}

function showWhere() {
  renderQuiz('Вопрос 1 из 2', 'Где вы сейчас?', [
    ['Только собираюсь переехать в Италию', () => showSituation('move')],
    ['Уже живу в Италии', () => showSituation('here')],
  ]);
}

function showSituation(branch) {
  const { question, answers } = QUIZ[branch];
  renderQuiz(
    'Вопрос 2 из 2',
    question,
    answers.map(([label, result]) => [label, () => showResult(branch, result)]),
    showWhere,
  );
}

function showResult(branch, result) {
  const row = document.getElementById(`opt-${result}`);

  const title = el('h2', 'quiz__result', row.querySelector('.card__title').textContent);
  title.id = 'quiz-heading';

  const actions = el('div', 'quiz__actions');
  const book = el('a', 'button button--accent button--large', 'Записаться на консультацию');
  book.href = '#contact';
  book.addEventListener('click', () => quiz.close());
  actions.append(
    book,
    quizButton('quiz__link', 'Показать в списке', () => {
      quiz.close();
      selectTab(document.getElementById(QUIZ[branch].tab));
      row.scrollIntoView({ block: 'center' });
    }),
    quizButton('quiz__link', 'Пройти заново', showWhere),
  );

  quizBody.replaceChildren(
    el('p', 'quiz__step', 'Похоже, вам подойдёт'),
    title,
    el('p', 'quiz__text', row.querySelector('.card__text').textContent),
    el('p', 'quiz__note', 'Это предварительный ответ. Точный вариант подберём на консультации.'),
    actions,
  );
}

document.querySelectorAll('[data-quiz-open]').forEach((button) => {
  button.addEventListener('click', () => {
    showWhere();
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
