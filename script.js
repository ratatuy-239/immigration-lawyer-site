const isEnglish = document.documentElement.lang === 'en';
const t = (ru, en) => (isEnglish ? en : ru);
const burger = document.querySelector('.burger');
const nav = document.getElementById('nav');

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? t('Закрыть меню', 'Close menu') : t('Открыть меню', 'Open menu'));
}

burger.addEventListener('click', () => {
  setMenu(burger.getAttribute('aria-expanded') !== 'true');
});
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});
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
const YES_NO = [['yes', t('Да', 'Yes')], ['no', t('Нет', 'No')]];

const QUESTIONS = {
  where: {
    text: t('Где вы сейчас?', 'Where are you now?'),
    answers: [['abroad', t('Ещё не в Италии', 'Not in Italy yet')], ['italy', t('Уже в Италии', 'Already in Italy')]],
  },
  plan: {
    text: t('Что вы планируете делать в Италии?', 'What do you plan to do in Italy?'),
    answers: [
      ['study', t('Учиться', 'Study')],
      ['work', t('Работать по найму в итальянской компании', 'Work for an Italian company')],
      ['remote', t('Работать удалённо на зарубежную компанию или клиентов', 'Work remotely for a foreign company or clients')],
      ['self', t('Работать на себя', 'Work for myself')],
      ['income', t('Жить на пассивный доход', 'Live on passive income')],
      ['family', t('Переехать к родственнику', 'Join a relative')],
      ['protection', t('Мне нужна международная защита', 'I need international protection')],
    ],
  },
  relatives: {
    text: t('Живёт ли в Италии ваш близкий родственник?', 'Do you have a close relative living in Italy?'),
    answers: YES_NO,
  },
  need: {
    text: t('Что вам нужно?', 'What do you need?'),
    answers: [
      ['renewal', t('Продлить ВНЖ или сменить его основание', 'Renew my residence permit or convert it to a different type')],
      ['first', t('Оформить первые документы: codice fiscale, медкарту, прописку', 'Get my first documents: codice fiscale, health card, and registered residence')],
      ['cohesion', t('Остаться с родственником, который живёт в Италии', 'Stay in Italy with a relative who lives here')],
      ['pmzh', t('Получить ПМЖ или гражданство', 'Get permanent residence or citizenship')],
      ['business', t('Открыть ИП или разобраться с налогами', 'Register as self-employed or sort out my taxes')],
      ['admission', t('Поступить учиться', 'Apply to study in Italy')],
      ['papers', t('Получить справку: о жилье или о несудимости', 'Get a housing or criminal record certificate')],
      ['protection', t('Мне нужна международная защита', 'I need international protection')],
    ],
  },
};
const PLANS = {
  study: {
    card: 'study',
    check: t('Знаете ли вы английский или итальянский на уровне B2 или выше?', 'Is your English or Italian at B2 level or higher?'),
    warn: t('английский или итальянский не ниже B2.', 'English or Italian at B2 level or higher.'),
  },
  work: {
    card: 'work',
    check: t('Есть ли у вас работодатель в Италии, готовый оформить разрешение на работу (nulla osta)?', 'Do you have an employer in Italy who is willing to get you work authorization (nulla osta)?'),
    warn: t('работодатель в Италии, который оформит для вас nulla osta.', 'an employer in Italy who will get you a nulla osta.'),
  },
  remote: {
    card: 'nomad',
    check: t('Ваш доход от удалённой работы — от 26 000 евро в год?', 'Do you earn at least €26,000 a year from remote work?'),
    warn: t('доход от удалённой работы от 26 000 евро в год.', 'income from remote work of at least €26,000 a year.'),
  },
  self: {
    card: 'self',
    check: t('Ваш доход — более 8500 евро в год?', 'Is your income more than €8,500 a year?'),
    warn: t('доход более 8500 евро в год.', 'income of more than €8,500 a year.'),
  },
  income: {
    card: 'elettiva',
    check: t('Ваш пассивный доход — от 31 000 евро в год?', 'Is your passive income at least €31,000 a year?'),
    warn: t('подтверждённый пассивный доход от 31 000 евро в год.', 'documented passive income of at least €31,000 a year.'),
  },
  family: { card: 'family' },
  protection: { card: 'protection' },
};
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
function nextQuestion(answers) {
  if (!answers.where) return QUESTIONS.where;
  if (answers.where === 'italy') return answers.need ? null : QUESTIONS.need;

  if (!answers.plan) return QUESTIONS.plan;
  const plan = PLANS[answers.plan];
  if (plan.check && !answers.check) return { key: 'check', text: plan.check, answers: YES_NO };
  if (plan.check && !answers.relatives) return QUESTIONS.relatives;
  return null;
}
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
    el('p', 'quiz__step', `${t('Вопрос', 'Question')} ${quizPath.length + 1}`),
    quizHeading(question.text),
    list,
  );
  if (quizPath.length) quizBody.append(quizButton('quiz__link', t('← Назад', '← Back'), quizBack));
}

function showResult() {
  const list = el('ul', 'quiz__options');

  pickVariants(quizAnswers).forEach(({ id, warn }) => {
    const card = document.getElementById(`opt-${id}`);
    const button = el('div', 'quiz__option quiz__option--variant');
    const sub = card.querySelector('.way__sub');
    button.append(el('strong', '', card.querySelector('.way__title').textContent));
    if (sub) button.append(el('span', '', sub.textContent));
    if (warn) button.append(el('span', 'quiz__warn', t(`Минимальное требование: ${warn} Разберём на консультации, как быть.`, `Minimum requirement: ${warn} During the consultation, we’ll work out what you can do.`)));
    const item = el('li');
    item.append(button);
    list.append(item);
  });

  const actions = el('div', 'quiz__actions');
  const book = el('a', 'button button--accent button--large', t('Записаться на консультацию', 'Book a consultation'));
  book.href = '#contact';
  book.addEventListener('click', () => quiz.close());
  actions.append(book, quizButton('quiz__link', t('Пройти заново', 'Start over'), startQuiz));

  quizBody.replaceChildren(
    quizHeading(list.children.length > 1 ? t('Вам могут подойти:', 'These options may work for you:') : t('Вам может подойти:', 'This option may work for you:')),
    list,
    el('p', 'quiz__note', t('Это предварительный ответ. Точный план с документами и сроками вы получите на консультации.', 'This is a preliminary answer. In the consultation, you’ll get a detailed plan with the documents you need and a timeline.')),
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
function closeOnBackdrop(dialog) {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right
      && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) dialog.close();
  });
}

closeOnBackdrop(quiz);
const reviewDialog = document.getElementById('review-dialog');

if (reviewDialog) {
  document.querySelectorAll('[data-review-open]').forEach((button) => {
    button.addEventListener('click', () => {
      const card = button.closest('.review');
      document.getElementById('review-dialog-title').textContent = card.querySelector('.review__who').textContent;
      const what = document.getElementById('review-dialog-what');
      what.textContent = card.querySelector('.review__what')?.textContent ?? '';
      what.hidden = !what.textContent;
      document.getElementById('review-dialog-text').innerHTML = card.querySelector('.review__full').innerHTML;
      reviewDialog.showModal();
      reviewDialog.scrollTop = 0;
    });
  });
  document.querySelector('[data-review-close]').addEventListener('click', () => reviewDialog.close());
  closeOnBackdrop(reviewDialog);
}
document.querySelectorAll('[data-note-play]').forEach((button) => {
  const card = button.closest('.review');
  const video = card.querySelector('video');
  button.addEventListener('click', () => video.play());
  video.addEventListener('click', () => (video.paused ? video.play() : video.pause()));
  video.addEventListener('play', () => card.classList.add('is-playing'));
  video.addEventListener('pause', () => card.classList.remove('is-playing'));
  video.addEventListener('ended', () => video.load()); // возвращаем обложку
});
document.querySelectorAll('.insta__toggle').forEach((button) => {
  const item = button.closest('.insta__item');
  const video = item.querySelector('video');
  const label = button.querySelector('[data-insta-label]');
  const show = (playing) => {
    item.classList.toggle('is-playing', playing);
    label.textContent = playing ? t('Пауза', 'Pause') : t('Смотреть', 'Watch');
  };
  button.addEventListener('click', () => (video.paused ? video.play() : video.pause()));
  video.addEventListener('play', () => show(true));
  video.addEventListener('pause', () => show(false));
  video.addEventListener('ended', () => video.load()); // возвращаем обложку
});
document.addEventListener('play', (event) => {
  document.querySelectorAll('video').forEach((video) => {
    if (video !== event.target) video.pause();
  });
}, true);
const revealItems = [...document.querySelectorAll('[data-reveal]')];
const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !calmMotion) {
  document.documentElement.classList.add('reveal-on');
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
const reviewsTrack = document.querySelector('.reviews__track');
const reviewsPrev = document.querySelector('[data-reviews-prev]');
const reviewsNext = document.querySelector('[data-reviews-next]');
function scrollReviews(direction) {
  const cards = [...reviewsTrack.children];
  const starts = cards.map((card) => card.offsetLeft - cards[0].offsetLeft);
  const now = reviewsTrack.scrollLeft;
  const target = direction > 0
    ? starts.find((start) => start > now + 2)
    : starts.findLast((start) => start < now - 2);
  if (target !== undefined) reviewsTrack.scrollTo({ left: target, behavior: 'smooth' });
}

function updateReviewArrows() {
  const max = reviewsTrack.scrollWidth - reviewsTrack.clientWidth;
  reviewsPrev.disabled = reviewsTrack.scrollLeft <= 2;
  reviewsNext.disabled = reviewsTrack.scrollLeft >= max - 2;
}

reviewsPrev.addEventListener('click', () => scrollReviews(-1));
reviewsNext.addEventListener('click', () => scrollReviews(1));
reviewsTrack.addEventListener('scroll', updateReviewArrows, { passive: true });
window.addEventListener('resize', updateReviewArrows);
updateReviewArrows();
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
