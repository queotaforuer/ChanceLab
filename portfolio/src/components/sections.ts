import { contacts, email, interests, profile, projects, skills } from '../content.ts';
import { translations, type Language } from '../translations.ts';
let language: Language = 'ru';
const t = () => translations[language];
const tr = (ru: string, en: string) => language === 'ru' ? ru : en;
export const setLanguage = (next: Language) => { language = next; };

export const header = () => `<header class="site-header">
  <a class="brand" href="#top" aria-label="На главную">${profile.initials}<span>.</span></a>
  <button class="control menu-toggle" type="button" aria-controls="site-nav" aria-expanded="false" hidden>${t().menu}</button>
  <nav id="site-nav" aria-label="Основная навигация">
    <a href="#about">${t().about}</a><a href="#projects">${t().projects}</a><a href="#skills">${t().skills}</a><a href="#contact">${t().contact}</a>
  </nav>
  <div class="header-actions">
  <button class="language-toggle" type="button" aria-label="${t().switchLanguage}" data-tooltip="${t().switchLanguage}" hidden>EN</button>
  <button class="theme-toggle" type="button" aria-pressed="false" aria-label="Включить тёмную тему" data-tooltip="Переключить тему" hidden><svg class="theme-icon sun-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg><svg class="theme-icon moon-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.1A8.5 8.5 0 0 1 8.9 3.5 8.5 8.5 0 1 0 20.5 15.1Z"/></svg></button></div>
</header>`;

const directions = () => [
  { name: tr('Разработка', 'Development'), icon: '⌘', text: tr('Веб-интерфейсы и инструменты', 'Web interfaces and tools'), tools: ['TypeScript', 'React'] },
  { name: tr('Искусственный интеллект', 'Artificial intelligence'), icon: '✦', text: tr('Прототипы с генеративным AI', 'Generative AI prototypes'), tools: ['AI tooling', 'Prototyping'] },
  { name: tr('Продуктовый дизайн', 'Product design'), icon: '◫', text: tr('Интерфейсы и дизайн-системы', 'Interfaces and design systems'), tools: ['UX / UI', 'Design systems'] },
];

export const hero = () => `<section class="hero" id="top" tabindex="-1">
  <div class="hero-copy"><p class="section-label">${profile.name}</p>
  <h1>${t().heroTitle}</h1>
  <p class="intro">${tr(profile.intro, 'I create thoughtful digital products at the intersection of code, artificial intelligence, and visual thinking.')}</p>
  <a class="primary" href="#projects">${t().viewProjects} <span aria-hidden="true">↘</span></a></div>
  <div class="hero-art" aria-hidden="true"><div class="object"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>
</section>`;

export const about = () => `<section class="section wrap" id="about">
  <div class="about-grid" data-reveal>
    <div class="identity"><p class="section-label">${t().about}</p><span aria-hidden="true">${profile.initials}</span><p>${profile.name}<br><small>${tr(profile.location, 'Yekaterinburg, Russia')}</small></p></div>
    <div class="bio"><h2>${t().aboutTitle}</h2><p class="lead">${tr(profile.about, 'I enjoy turning complex ideas into calm, useful interfaces. I am exploring how AI is changing the way digital products are made, from the first prototype to the finished experience.')}</p><p class="muted">${tr(profile.aboutNote, 'I value clarity, a thoughtful rhythm, and the small details that make an interaction feel natural.')}</p><dl><dt>${t().now}</dt><dd>${tr(profile.currentWork, 'Freelance and personal projects')}</dd><dt>${t().focus}</dt><dd>${tr(profile.focus, 'AI · product · interfaces')}</dd></dl></div>
  </div>
</section>`;

const tags = (items: string[]) => `<div class="tags">${items.map(item => `<span>${item}</span>`).join('')}</div>`;

export const projectCard = (project: typeof projects[number]) => `
  <article class="project-card" data-category="${project.type}">
    <div class="project-visual ${project.accent}" aria-hidden="true"><div class="mock"><div class="mock-bar"><i></i><i></i><i></i></div><div class="mock-body"><b>${project.title}</b><span></span><span></span><span></span></div></div></div>
    <div class="project-info"><p class="section-label">${project.type}</p>
      <h3>${project.title}</h3><p>${tr(project.description, project.descriptionEn)}</p>
      <div class="project-footer">${tags(project.tags)}<span class="year">${project.year}</span></div>
      <a class="project-link" href="#detail-${project.id}" data-project="${project.id}" aria-label="${t().aboutProject} ${project.title}">${t().aboutProject} ↗</a>
    </div>
  </article>`;

const projectDetail = (project: typeof projects[number]) => `
  <article class="project-detail" id="detail-${project.id}">
    <div class="section-label">${tr(project.type, project.categoryEn)} · ${project.year}</div>
    <h3>${project.title}</h3>
    <p>${tr(project.description, project.descriptionEn)}</p><p>${tr(project.detail, project.detailEn)}</p>
    ${tags(project.tags)}
    ${project.href ? `<p><a class="project-link" href="${project.href}">${t().openProject} ↗</a></p>` : ''}
  </article>`;

export const projectsSection = () => `<section class="section projects wrap" id="projects">
  <div class="section-label">${t().featuredProjects}</div>
  <div class="projects-heading"><h2>${t().projectsTitle}</h2><p>${t().projectsIntro}</p></div>
  <div class="project-tools" hidden><label>${t().searchProjects}<input type="search" placeholder="${t().searchPlaceholder}" aria-controls="project-list"></label>
  <div class="filters" role="group" aria-label="${t().categories}" hidden>
    <button class="control" type="button" data-filter="" aria-pressed="true">${t().all}</button>
    ${[...new Set(projects.map(project => project.type))].map(type => `<button class="control" type="button" data-filter="${type}" aria-pressed="false">${type}</button>`).join('')}
  </div>
  </div><p class="sr-only" role="status" id="project-results"></p><div class="empty" hidden><p>${t().noProjects}</p><button class="control" type="button" data-reset>${t().resetSearch}</button></div>
  <div class="project-list" id="project-list">${projects.map(projectCard).join('')}</div>
  ${projects.map(projectDetail).join('')}
  <dialog class="project-dialog" aria-label="${t().projectDetails}">
    <form method="dialog"><button class="control" autofocus>${t().close}</button></form>
    <div class="dialog-content"></div>
  </dialog>
</section>`;

export const skillsSection = () => `<section class="section wrap" id="skills" data-reveal>
  <p class="section-label">${t().skills}</p><h2>${t().skillsTitle}</h2>
  <div class="direction-grid">${directions().map(direction => `<article class="direction"><span aria-hidden="true">${direction.icon}</span><h3>${direction.name}</h3><p>${direction.text}</p>${tags(skills.filter(skill => direction.tools.includes(skill)))}</article>`).join('')}</div>
  <p class="interest-list">${interests.map(item => tr(item, interestTranslations[item] ?? item)).join(' · ')}</p>
</section>`;
const interestTranslations: Record<string, string> = { 'Генеративные интерфейсы': 'Generative interfaces', 'Городская фотография': 'Urban photography', 'Музыка и синтезаторы': 'Music and synthesizers', 'Новые инструменты': 'New tools' };

export const contact = () => `<footer class="contact" id="contact"><div class="wrap">
  <div class="section-label">${t().contact}</div>
  <div class="contact-main"><h2>${t().contactTitle}</h2><a class="email-link" href="${email.href}">${email.value} <span>↗</span></a></div>
  <ul class="contact-list">${contacts.map(item => `<li>
    <a href="${item.href}"><small>${item.label}</small><span class="contact-value">${item.value}</span></a>
    <button class="control" type="button" data-copy aria-label="${t().copy} ${item.label}" hidden>${t().copy}</button>
  </li>`).join('')}</ul>
  <p class="copy-status" role="status"></p>
  <div class="contact-footer"><span>© ${new Date().getFullYear()} ${profile.name}</span><a href="#top">${t().backToTop} ↑</a></div>
</div></footer>`;
