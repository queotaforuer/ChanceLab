export type Language = 'ru' | 'en';

export const translations = {
  ru: {
    menu: 'Меню', navigation: 'Основная навигация', about: 'Обо мне', projects: 'Проекты', skills: 'Навыки и интересы', contact: 'Контакты',
    switchLanguage: 'Switch language to English', enableDark: 'Включить тёмную тему', switchTheme: 'Переключить тему',
    heroTitle: 'Код. Дизайн.<br><em>Новые идеи.</em>', viewProjects: 'Смотреть проекты', aboutTitle: 'Любопытство<br>как метод.', now: 'Сейчас', focus: 'Фокус',
    aboutProject: 'О проекте', openProject: 'Перейти к проекту', featuredProjects: 'Избранные проекты', projectsTitle: 'Работаю на<br/><em>пересечениях.</em>',
    projectsIntro: 'Несколько направлений, в которых я сейчас думаю, проектирую и собираю.', searchProjects: 'Поиск проектов', searchPlaceholder: 'Название или технология',
    categories: 'Категории проектов', all: 'Все', noProjects: 'Проекты не найдены.', resetSearch: 'Сбросить поиск и фильтры', projectDetails: 'Подробности проекта', close: 'Закрыть',
    skillsTitle: 'От идеи до интерфейса.', development: 'Разработка', developmentText: 'Веб-интерфейсы и инструменты', artificialIntelligence: 'Искусственный интеллект', aiText: 'Прототипы с генеративным AI', productDesign: 'Продуктовый дизайн', designText: 'Интерфейсы и дизайн-системы',
    contactTitle: 'Есть идея?<br/><em>Давайте обсудим.</em>', copy: 'Копировать', backToTop: 'Наверх', copied: 'Скопировано', copyFailed: 'Контакт выделен. Скопируйте его вручную.', results: 'Найдено проектов',
  },
  en: {
    menu: 'Menu', navigation: 'Main navigation', about: 'About', projects: 'Projects', skills: 'Skills & interests', contact: 'Contact',
    switchLanguage: 'Переключить язык на русский', enableDark: 'Enable dark theme', switchTheme: 'Switch theme',
    heroTitle: 'Code. Design.<br><em>New ideas.</em>', viewProjects: 'Explore projects', aboutTitle: 'Curiosity<br>as a method.', now: 'Now', focus: 'Focus',
    aboutProject: 'About project', openProject: 'Visit project', featuredProjects: 'Selected projects', projectsTitle: 'Working at the<br/><em>intersections.</em>',
    projectsIntro: 'A few areas I am thinking, designing, and building in right now.', searchProjects: 'Search projects', searchPlaceholder: 'Name or technology',
    categories: 'Project categories', all: 'All', noProjects: 'No projects found.', resetSearch: 'Reset search and filters', projectDetails: 'Project details', close: 'Close',
    skillsTitle: 'From idea to interface.', development: 'Development', developmentText: 'Web interfaces and tools', artificialIntelligence: 'Artificial intelligence', aiText: 'Generative AI prototypes', productDesign: 'Product design', designText: 'Interfaces and design systems',
    contactTitle: 'Have an idea?<br/><em>Let’s talk.</em>', copy: 'Copy', backToTop: 'Back to top', copied: 'Copied', copyFailed: 'Contact selected. Copy it manually.', results: 'Projects found',
  },
} satisfies Record<Language, Record<string, string>>;
