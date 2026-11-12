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

// Тест «Какой ВНЖ мне подходит»
// Черновик: пять вопросов, в конце список подходящих карточек со страницы.
const QUESTIONS = [
  {
    key: 'where',
    text: 'Где вы сейчас?',
    answers: [['italy', 'В Италии'], ['eu', 'В другой стране ЕС'], ['outside', 'За пределами ЕС']],
  },
  {
    key: 'plan',
    text: 'Что вы планируете делать в Италии?',
    answers: [
      ['study', 'Учиться'],
      ['work', 'Работать по найму'],
      ['self', 'Работать на себя или удалённо'],
      ['income', 'Жить на свои доходы'],
      ['family', 'Переехать к семье'],
    ],
  },
  {
    key: 'doc',
    text: 'Есть ли у вас уже итальянский документ?',
    answers: [['none', 'Нет'], ['tourist', 'Туристическая виза'], ['student', 'Студенческий ВНЖ'], ['other', 'Другой ВНЖ']],
  },
  {
    key: 'relatives',
    text: 'Есть ли в Италии близкие родственники с гражданством или ВНЖ?',
    answers: [['yes', 'Да'], ['no', 'Нет']],
  },
  {
    key: 'language',
    text: 'Говорите ли вы по-итальянски или по-английски на уровне B2?',
    answers: [['yes', 'Да'], ['no', 'Нет']],
  },
];

// Какие карточки показать в результате. Возвращает id карточек без приставки «opt-».
// ЧЕРНОВАЯ ЛОГИКА, её нужно согласовать с Катей:
// — есть итальянский ВНЖ → варианты из группы «Уже в Италии», иначе из «Хочу переехать»;
// — дальше выбор по планам; родственники в Италии добавляют семейный вариант;
// — ответы «Где вы сейчас?» и про язык пока на результат не влияют.
function pickVariants({ plan, doc, relatives }) {
  const hasPermit = doc === 'student' || doc === 'other';
  let variants;

  if (hasPermit) {
    if (plan === 'family') variants = ['family-reasons'];
    else if (doc === 'student' && plan === 'study') variants = ['renewal'];
    else if (doc === 'student' && (plan === 'work' || plan === 'self')) variants = ['after-study', 'conversion'];
    else variants = ['conversion', 'renewal'];
    if (relatives === 'yes') variants.push('family-reasons');
  } else {
    variants = {
      study: ['study', 'research'],
      work: ['work', 'bluecard'],
      self: ['nomad', 'self'],
      income: ['elettiva'],
      family: ['family'],
    }[plan];
    if (relatives === 'yes') variants.push('family');
  }

  return [...new Set(variants)];
}

const quiz = document.getElementById('quiz');
const quizBody = document.getElementById('quiz-body');
let quizAnswers = {};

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

function showQuestion(index) {
  const question = QUESTIONS[index];
  const list = el('ul', 'quiz__options');

  question.answers.forEach(([value, label]) => {
    const item = el('li');
    item.append(quizButton('quiz__option', label, () => {
      quizAnswers[question.key] = value;
      if (index + 1 < QUESTIONS.length) showQuestion(index + 1);
      else showResult();
    }));
    list.append(item);
  });

  quizBody.replaceChildren(
    el('p', 'quiz__step', `Вопрос ${index + 1} из ${QUESTIONS.length}`),
    quizHeading(question.text),
    list,
  );
  if (index > 0) quizBody.append(quizButton('quiz__link', '← Назад', () => showQuestion(index - 1)));
}

function showResult() {
  const list = el('ul', 'quiz__options');

  pickVariants(quizAnswers).forEach((id) => {
    const card = document.getElementById(`opt-${id}`);
    const button = quizButton('quiz__option quiz__option--variant', '', () => {
      quiz.close();
      selectTab(document.getElementById(card.closest('.help__panel').getAttribute('aria-labelledby')));
      card.scrollIntoView({ block: 'center' });
    });
    button.append(
      el('strong', '', card.querySelector('.card__title').textContent),
      el('span', '', card.querySelector('.card__text').textContent),
    );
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
    quizHeading('Вам могут подойти:'),
    list,
    el('p', 'quiz__note', 'Это предварительный ответ. Точный план с документами и сроками вы получите на консультации.'),
    actions,
  );
}

function startQuiz() {
  quizAnswers = {};
  showQuestion(0);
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

// Появление блоков по прокрутке и прилипание первого экрана.
const revealItems = [...document.querySelectorAll('[data-reveal]')];
const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Условие должно совпадать с медиазапросом в styles.css
const pinQuery = window.matchMedia('(min-width: 901px) and (min-height: 720px)');

if ('IntersectionObserver' in window && !calmMotion) {
  document.documentElement.classList.add('reveal-on');

  // Блоки с data-reveal появляются, когда входят в экран; соседние — по очереди
  const revealObserver = new IntersectionObserver((entries) => {
    let order = 0;
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.style.transitionDelay = `${order * 120}ms`;
      order += 1;
      entry.target.classList.add('is-revealed');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  revealItems.forEach((item) => revealObserver.observe(item));

  // Линии-стрелки в схеме заданы в условных единицах 1000×120 и растянуты на ширину сетки.
  // Чтобы линию можно было «рисовать», пересчитываем её в реальные пиксели блока.
  const connectors = [...document.querySelectorAll('.connector svg')].map((svg) => ({
    svg,
    paths: [...svg.querySelectorAll('path')].map((path) => ({ path, d: path.getAttribute('d') })),
  }));

  function layoutConnectors() {
    connectors.forEach(({ svg, paths }) => {
      const width = svg.clientWidth;
      const height = svg.clientHeight;
      if (!width || !height) return;
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.removeAttribute('preserveAspectRatio');
      paths.forEach(({ path, d }) => {
        path.setAttribute('d', d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (match, x, y) => (
          `${((x * width) / 1000).toFixed(1)},${((y * height) / 120).toFixed(1)}`
        )));
      });
    });
  }

  layoutConnectors();
  window.addEventListener('resize', layoutConnectors);

  // Первый экран стоит на месте, пока прокручивается высота .intro.
  // До порога слева текст первого экрана, после — рассказ о Кате;
  // сама смена — это движение в styles.css, оно всегда доезжает до конца.
  const intro = document.querySelector('.intro');
  const introPin = intro.querySelector('.hero');
  const introTexts = intro.querySelector('.intro__texts');
  const INTRO_SWITCH = 0.3; // доля прокрутки экрана, после которой текст меняется

  function introDistance() {
    return intro.offsetHeight - introPin.offsetHeight;
  }

  function updateIntro() {
    let second = false;
    if (pinQuery.matches) {
      const stickTop = parseFloat(getComputedStyle(introPin).top) || 0;
      const progress = (stickTop - introPin.parentElement.getBoundingClientRect().top) / introDistance();
      second = progress >= INTRO_SWITCH;
    }
    introTexts.classList.toggle('is-second', second);
  }

  // Пункт меню «Обо мне»: прокручиваем до места, где уже виден рассказ
  document.querySelectorAll('a[href="#about"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!pinQuery.matches) return;
      event.preventDefault();
      const start = intro.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: start + introDistance() * 0.65 });
    });
  });

  // Колёсико и тачпад: с первого экрана любая прокрутка, даже очень сильная,
  // приводит ровно к рассказу о Кате и не дальше. Пока идёт смена текста (INTRO_HOLD),
  // остаток инерции гасится. Обратно — так же, по одному шагу.
  const INTRO_HOLD = 900; // мс
  let introHoldUntil = 0;

  function introPositions() {
    const stickTop = parseFloat(getComputedStyle(introPin).top) || 0;
    const base = Math.max(0, intro.getBoundingClientRect().top + window.scrollY - stickTop);
    const distance = introDistance();
    return {
      first: base,
      threshold: base + distance * INTRO_SWITCH,
      second: base + distance * 0.65,
    };
  }

  function introGo(top) {
    introHoldUntil = performance.now() + INTRO_HOLD;
    window.scrollTo({ top, behavior: 'instant' });
    updateIntro();
  }

  window.addEventListener('wheel', (event) => {
    if (!pinQuery.matches || event.ctrlKey || quiz.open) return;

    if (performance.now() < introHoldUntil) {
      event.preventDefault();
      return;
    }

    const y = window.scrollY;
    const { first, threshold, second } = introPositions();
    const down = event.deltaY > 0;
    const up = event.deltaY < 0;

    if (down && y < threshold) {
      // с первого текста вниз → рассказ о Кате
      event.preventDefault();
      introGo(second);
    } else if (up && y >= threshold && y <= second + 2) {
      // с рассказа вверх → первый текст
      event.preventDefault();
      introGo(first);
    } else if (up && y > second && y + event.deltaY < second) {
      // возвращаемся снизу страницы: останавливаемся на рассказе, а не пролетаем к началу
      event.preventDefault();
      introGo(second);
    }
  }, { passive: false });

  let pinFrame = 0;
  function requestPinUpdate() {
    if (pinFrame) return;
    pinFrame = requestAnimationFrame(() => {
      pinFrame = 0;
      updateIntro();
    });
  }

  window.addEventListener('scroll', requestPinUpdate, { passive: true });
  window.addEventListener('resize', requestPinUpdate);
  pinQuery.addEventListener('change', updateIntro);
  updateIntro();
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

// Ролики на странице (первый экран, блок о Кате): идут по кругу, замедленно.
// Скорость берётся из data-rate у контейнера.
document.querySelectorAll('[data-rate] video').forEach((video) => {
  if (calmMotion) {
    // «Уменьшение движения»: остаётся неподвижный первый кадр
    video.autoplay = false;
    video.pause();
    return;
  }
  const rate = Number(video.closest('[data-rate]').dataset.rate) || 1;
  video.defaultPlaybackRate = rate;
  video.playbackRate = rate;
  video.play().catch(() => {});
});
