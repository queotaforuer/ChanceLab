const root = document.documentElement;
const languageButton = document.querySelector<HTMLButtonElement>('.language-toggle')!;
const languageKey = 'portfolio-language';
let language: 'ru' | 'en' = localStorage.getItem(languageKey) === 'en' ? 'en' : 'ru';
const projectLanguage = { signal: { type: ['Концепты', 'Concepts'], description: ['Рабочее пространство для заметок, где идеи превращаются в ясные планы.', 'A workspace for notes that turns ideas into clear plans.'], detail: ['Концепт объединяет быстрый захват заметок и обзор следующих действий.', 'The concept brings together quick note capture and a clear view of next actions.'] }, northstar: { type: ['Эксперименты', 'Experiments'], description: ['Экспериментальный интерфейс для работы с персональными AI-агентами.', 'An experimental interface for working with personal AI agents.'], detail: ['Эксперимент исследует, как показывать пользователю ход работы AI-агента.', 'This experiment explores how to make an AI agent’s progress clear to its user.'] }, local: { type: ['Инструменты', 'Tools'], description: ['Лёгкий конструктор форм с фокусом на скорость и доступность.', 'A lightweight form builder focused on speed and accessibility.'], detail: ['Концепт фокусируется на создании форм, доступных с клавиатуры и на мобильных устройствах.', 'The concept focuses on creating forms that work well with keyboards and on mobile devices.'] } };
const languageText = {
  ru: { menu: 'Меню', about: 'Обо мне', projects: 'Проекты', skills: 'Навыки и интересы', contact: 'Контакты', featured: 'Избранные проекты', search: 'Поиск проектов', placeholder: 'Название или технология', all: 'Все', aboutProject: 'О проекте', copy: 'Копировать', top: 'Наверх', now: 'Сейчас', focus: 'Фокус', skillsTitle: 'От идеи до интерфейса.', development: 'Разработка', ai: 'Искусственный интеллект', design: 'Продуктовый дизайн', bio: 'Любопытство<br>как метод.', results: 'Найдено проектов', lang: 'Switch language to English' },
  en: { menu: 'Menu', about: 'About', projects: 'Projects', skills: 'Skills & interests', contact: 'Contact', featured: 'Selected projects', search: 'Search projects', placeholder: 'Name or technology', all: 'All', aboutProject: 'About project', copy: 'Copy', top: 'Back to top', now: 'Now', focus: 'Focus', skillsTitle: 'From idea to interface.', development: 'Development', ai: 'Artificial intelligence', design: 'Product design', bio: 'Curiosity<br>as a method.', results: 'Projects found', lang: 'Переключить язык на русский' },
} as const;
function applyLanguage(next: 'ru' | 'en') {
  language = next;
  const text = languageText[language];
  document.documentElement.lang = language;
  document.querySelector('#site-nav')?.setAttribute('aria-label', language === 'ru' ? 'Основная навигация' : 'Main navigation');
  document.querySelectorAll<HTMLAnchorElement>('#site-nav a').forEach((link, index) => link.textContent = [text.about, text.projects, text.skills, text.contact][index]);
  const menu = document.querySelector<HTMLButtonElement>('.menu-toggle'); if (menu) menu.textContent = text.menu;
  const aboutLabel = document.querySelector<HTMLElement>('.identity .section-label'); if (aboutLabel) aboutLabel.textContent = text.about;
  const aboutLocation = document.querySelector<HTMLElement>('.identity small'); if (aboutLocation) aboutLocation.textContent = language === 'ru' ? 'Екатеринбург, Россия' : 'Yekaterinburg, Russia';
  const bioTitle = document.querySelector<HTMLElement>('.bio h2'); if (bioTitle) bioTitle.innerHTML = text.bio;
  const bioLead = document.querySelector<HTMLElement>('.bio .lead'); if (bioLead) bioLead.textContent = language === 'ru' ? 'Мне нравится превращать сложные идеи в спокойные, полезные интерфейсы. Сейчас я исследую, как AI меняет привычный процесс создания продуктов — от первого прототипа до готового опыта.' : 'I enjoy turning complex ideas into calm, useful interfaces. I am exploring how AI is changing the way digital products are made, from the first prototype to the finished experience.';
  const bioNote = document.querySelector<HTMLElement>('.bio .muted'); if (bioNote) bioNote.textContent = language === 'ru' ? 'В работе ценю ясность, хороший ритм и маленькие детали, которые делают взаимодействие естественным.' : 'I value clarity, a thoughtful rhythm, and the small details that make an interaction feel natural.';
  document.querySelectorAll<HTMLElement>('.bio dt').forEach((item, index) => item.textContent = index ? text.focus : text.now);
  const directionTitles = [text.development, text.ai, text.design]; const directionTexts = language === 'ru' ? ['Веб-интерфейсы и инструменты', 'Прототипы с генеративным AI', 'Интерфейсы и дизайн-системы'] : ['Web interfaces and tools', 'Generative AI prototypes', 'Interfaces and design systems'];
  document.querySelectorAll<HTMLElement>('.direction').forEach((item, index) => { item.querySelector('h3')!.textContent = directionTitles[index]; item.querySelector('p')!.textContent = directionTexts[index]; });
  const skillsTitle = document.querySelector<HTMLElement>('#skills h2'); if (skillsTitle) skillsTitle.textContent = text.skillsTitle;
  document.querySelectorAll<HTMLElement>('.project-card').forEach(card => { const project = projectLanguage[card.querySelector('[data-project]')?.getAttribute('data-project') as keyof typeof projectLanguage]; if (!project) return; const index = language === 'ru' ? 0 : 1; card.querySelector('.section-label')!.textContent = project.type[index]; card.querySelector('.project-info > p:not(.section-label)')!.textContent = project.description[index]; });
  document.querySelectorAll<HTMLElement>('.project-detail').forEach(detail => { const project = projectLanguage[detail.id.replace('detail-', '') as keyof typeof projectLanguage]; if (!project) return; const index = language === 'ru' ? 0 : 1; detail.querySelector('.section-label')!.textContent = project.type[index]; const paragraphs = detail.querySelectorAll('p'); if (paragraphs[0]) paragraphs[0].textContent = project.description[index]; if (paragraphs[1]) paragraphs[1].textContent = project.detail[index]; });
  document.querySelectorAll<HTMLButtonElement>('.filters [data-filter]').forEach(button => { if (button.dataset.filter) button.textContent = language === 'ru' ? button.dataset.filter : ({ Концепты: 'Concepts', Эксперименты: 'Experiments', Инструменты: 'Tools' } as Record<string, string>)[button.dataset.filter] ?? button.dataset.filter; });
  const heroTitle = document.querySelector<HTMLElement>('.hero h1'); if (heroTitle) heroTitle.innerHTML = language === 'ru' ? 'Код. Дизайн.<br><em>Новые идеи.</em>' : 'Code. Design.<br><em>New ideas.</em>';
  const heroButton = document.querySelector<HTMLAnchorElement>('.hero .primary'); if (heroButton) heroButton.childNodes[0].textContent = language === 'ru' ? 'Смотреть проекты ' : 'Explore projects ';
  const label = document.querySelector<HTMLElement>('.projects > .section-label'); if (label) label.textContent = text.featured;
  const projectsHeading = document.querySelector<HTMLElement>('.projects-heading h2'); if (projectsHeading) projectsHeading.innerHTML = language === 'ru' ? 'Работаю на<br/><em>пересечениях.</em>' : 'Working at the<br/><em>intersections.</em>';
  const projectsIntro = document.querySelector<HTMLElement>('.projects-heading p'); if (projectsIntro) projectsIntro.textContent = language === 'ru' ? 'Несколько направлений, в которых я сейчас думаю, проектирую и собираю.' : 'A few areas I am thinking, designing, and building in right now.';
  const aboutTitle = document.querySelector<HTMLElement>('.bio h2'); if (aboutTitle) aboutTitle.innerHTML = language === 'ru' ? 'Любопытство<br>как метод.' : 'Curiosity<br>as a method.';
  const skillsHeading = document.querySelector<HTMLElement>('#skills h2'); if (skillsHeading) skillsHeading.textContent = text.skillsTitle;
  const contactTitle = document.querySelector<HTMLElement>('.contact h2'); if (contactTitle) contactTitle.innerHTML = language === 'ru' ? 'Есть идея?<br/><em>Давайте обсудим.</em>' : 'Have an idea?<br/><em>Let’s talk.</em>';
  const searchLabel = document.querySelector<HTMLLabelElement>('.project-tools label'); if (searchLabel) { searchLabel.childNodes[0].textContent = text.search; searchLabel.querySelector('input')!.placeholder = text.placeholder; }
  const all = document.querySelector<HTMLButtonElement>('[data-filter=""]'); if (all) all.textContent = text.all;
  document.querySelectorAll<HTMLElement>('[data-project]').forEach(link => link.textContent = `${text.aboutProject} ↗`);
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(button => button.textContent = text.copy);
  const top = document.querySelector('.contact-footer a'); if (top) top.textContent = `${text.top} ↑`;
  languageButton.textContent = language === 'ru' ? 'EN' : 'RU'; languageButton.setAttribute('aria-label', text.lang); languageButton.dataset.tooltip = text.lang;
  localStorage.setItem(languageKey, language);
}
languageButton.hidden = false;
languageButton.addEventListener('click', () => applyLanguage(language === 'ru' ? 'en' : 'ru'));
const themeButton = document.querySelector<HTMLButtonElement>('.theme-toggle')!;
const themeKey = 'portfolio-theme';

function setTheme(dark: boolean) {
  root.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.setAttribute('aria-label', dark ? (language === 'ru' ? 'Включить светлую тему' : 'Enable light theme') : (language === 'ru' ? 'Включить тёмную тему' : 'Enable dark theme'));
  themeButton.dataset.tooltip = language === 'ru' ? 'Переключить тему' : 'Switch theme';
}

try {
  setTheme(localStorage.getItem(themeKey) === 'dark');
  applyLanguage(language);
} catch {
  setTheme(false);
}
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'dark');
  try {
    localStorage.setItem(themeKey, root.dataset.theme!);
  } catch {
    // The current theme still works when storage is unavailable.
  }
});

const menu = document.querySelector<HTMLButtonElement>('.menu-toggle')!;
const nav = document.querySelector<HTMLElement>('#site-nav')!;
const mobile = matchMedia('(max-width: 760px)');
function setMenu(open: boolean) {
  menu.hidden = !mobile.matches;
  menu.setAttribute('aria-expanded', String(open));
  nav.hidden = mobile.matches && !open;
}
setMenu(false);
mobile.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.querySelectorAll<HTMLAnchorElement>('a').forEach(link => {
  link.addEventListener('click', () => {
    setMenu(false);
    if (mobile.matches) {
      const section = document.getElementById(link.hash.slice(1));
      section?.setAttribute('tabindex', '-1');
      section?.focus({ preventScroll: true });
    }
  });
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const filters = document.querySelector<HTMLElement>('.filters')!;
const filterButtons = filters.querySelectorAll<HTMLButtonElement>('[data-filter]');
const cards = document.querySelectorAll<HTMLElement>('.project-card');
const tools = document.querySelector<HTMLElement>('.project-tools')!;
const search = tools.querySelector<HTMLInputElement>('input')!;
const empty = document.querySelector<HTMLElement>('.empty')!;
const results = document.querySelector<HTMLElement>('#project-results')!;
let activeFilter = '';

function updateProjects() {
  const query = search.value.trim().toLocaleLowerCase('ru');
  let visible = 0;
  cards.forEach(card => {
    const matches = card.textContent?.toLocaleLowerCase('ru').includes(query);
    card.hidden = !matches || Boolean(activeFilter && card.dataset.category !== activeFilter);
    if (!card.hidden) visible++;
  });
  filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === activeFilter)));
  empty.hidden = visible > 0;
  results.textContent = `${languageText[language].results}: ${visible}`;
}

tools.hidden = false;
filters.hidden = filterButtons.length < 2;
search.addEventListener('input', updateProjects);
filterButtons.forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter ?? '';
  updateProjects();
}));
empty.querySelector('button')?.addEventListener('click', () => {
  search.value = '';
  activeFilter = '';
  updateProjects();
  search.focus();
});
updateProjects();

const dialog = document.querySelector<HTMLDialogElement>('.project-dialog')!;
const dialogContent = dialog.querySelector<HTMLElement>('.dialog-content')!;
if (typeof dialog.showModal === 'function') {
  document.querySelectorAll<HTMLAnchorElement>('[data-project]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const detail = document.getElementById(`detail-${link.dataset.project}`);
      if (!detail) return;
      event.preventDefault();
      const content = detail.cloneNode(true) as HTMLElement;
      content.removeAttribute('id');
      dialogContent.replaceChildren(content);
      dialog.showModal();
    });
  });
}

const copyStatus = document.querySelector<HTMLElement>('.copy-status')!;
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(button => {
  const value = button.closest('li')?.querySelector<HTMLElement>('.contact-value');
  if (!value) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    const text = value.textContent ?? '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const field = document.createElement('textarea');
      field.value = text;
      field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none';
      document.body.append(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* Clipboard blocked. */ }
      field.remove();
      button.focus({ preventScroll: true });
      if (!copied) {
        const selection = getSelection();
        selection?.selectAllChildren(value);
        copyStatus.textContent = language === 'ru' ? 'Контакт выделен. Скопируйте его вручную.' : 'Contact selected. Copy it manually.';
        return;
      }
    }
    copyStatus.textContent = `${language === 'ru' ? 'Скопировано' : 'Copied'}: ${text}`;
  });
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('section-enter');
      observer.unobserve(target);
    });
  });
  document.querySelectorAll('[data-reveal], .projects-heading, .contact-main').forEach(label => {
    if (label.getBoundingClientRect().top >= innerHeight) observer.observe(label);
  });
}
