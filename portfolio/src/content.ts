export const profile = {
  name: 'Алексей Морозов',
  initials: 'AM',
  aboutNote: 'В работе ценю ясность, хороший ритм и детали, которые делают взаимодействие естественным.',
  focus: 'AI · продукт · интерфейсы',
  currentWork: 'Фриланс и личные проекты',
  intro: 'Создаю понятные цифровые продукты на стыке кода, искусственного интеллекта и визуального мышления.',
  about: 'Мне нравится превращать сложные идеи в спокойные, полезные интерфейсы. Сейчас я исследую, как AI меняет привычный процесс создания продуктов — от первого прототипа до готового опыта.',
  location: 'Екатеринбург, Россия',
  availability: 'Открыт к интересным задачам',
};

export type Project = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  type: string;
  year: string;
  accent: 'violet' | 'blue' | 'yellow';
  detail: string;
  categoryEn: string;
  descriptionEn: string;
  detailEn: string;
  href?: string;
};

export const projects: Project[] = [
  { id: 'signal', detail: 'Концепт объединяет быстрый захват заметок и обзор следующих действий.', title: 'Signal Notes', description: 'Рабочее пространство для заметок, где идеи превращаются в ясные планы.', tags: ['TypeScript', 'Product design'], type: 'Концепты', categoryEn: 'Concepts', descriptionEn: 'A workspace for notes that turns ideas into clear plans.', detailEn: 'The concept brings together quick note capture and a clear view of next actions.', year: '2025', accent: 'violet' },
  { id: 'northstar', detail: 'Эксперимент исследует, как показывать пользователю ход работы AI-агента.', title: 'Northstar AI', description: 'Экспериментальный интерфейс для работы с персональными AI-агентами.', tags: ['AI', 'UX research'], type: 'Эксперименты', categoryEn: 'Experiments', descriptionEn: 'An experimental interface for working with personal AI agents.', detailEn: 'This experiment explores how to make an AI agent’s progress clear to its user.', year: '2024', accent: 'blue' },
  { id: 'local', detail: 'Концепт фокусируется на создании форм, доступных с клавиатуры и на мобильных устройствах.', title: 'Local Forms', description: 'Лёгкий конструктор форм с фокусом на скорость и доступность.', tags: ['React', 'Open source'], type: 'Инструменты', categoryEn: 'Tools', descriptionEn: 'A lightweight form builder focused on speed and accessibility.', detailEn: 'The concept focuses on creating forms that work well with keyboards and on mobile devices.', year: '2024', accent: 'yellow' },
];

export const skills = ['TypeScript', 'React', 'AI tooling', 'UX / UI', 'Prototyping', 'Design systems'];
export const interests = ['Генеративные интерфейсы', 'Городская фотография', 'Музыка и синтезаторы', 'Новые инструменты'];
export const email = { label: 'Email', value: 'hello@example.com', href: 'mailto:hello@example.com' };

export const contacts = [
  { label: 'Telegram', value: 't.me/your_handle', href: 'https://t.me/your_handle' },
  { label: 'GitHub', value: 'github.com/your-handle', href: 'https://github.com/your-handle' },
  email,
];
