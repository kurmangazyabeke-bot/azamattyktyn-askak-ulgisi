import type { BookMemoir, UiLanguage } from '../types/book';

export const LOCALIZED_META: Record<
  UiLanguage,
  {
    title: string;
    fullTitle: string;
    subtitle: string;
    author: string;
    publisher: string;
    city: string;
    address: string;
    editorialBoard: {
      editor: string;
      technicalEditor: string;
      artEditor: string;
      proofreader: string;
      typesetter: string;
    };
  }
> = {
  kk: {
    title: 'Азаматтықтың асқақ үлгісі',
    fullTitle: 'Азаматтықтың асқақ үлгісі - Құттықожаев Ибадулла Дүйсенбайұлы',
    subtitle: 'Естелік кітап',
    author: 'Бердібекова Рахия Шалқарқызы',
    publisher: '«СӨЗ» баспасы',
    city: 'Астана',
    address: '010000, Астана қаласы, Қабанбай батыр к., 46 Б',
    editorialBoard: {
      editor: 'Рахия Шалқарқызы',
      technicalEditor: 'Калдыгуль Пернебекқызы',
      artEditor: 'Дана Жасжанова',
      proofreader: 'Ерлан Аскар',
      typesetter: 'Ғалия Наурыз',
    },
  },
  ru: {
    title: 'Высокий образец гражданственности',
    fullTitle: 'Высокий образец гражданственности - Куттыкожаев Ибадулла Дуйсенбайулы',
    subtitle: 'Книга воспоминаний',
    author: 'Бердибекова Рахия Шалкаркызы',
    publisher: 'Издательство «СӨЗ»',
    city: 'Астана',
    address: '010000, г. Астана, ул. Кабанбай батыра, 46 Б',
    editorialBoard: {
      editor: 'Рахия Шалкаркызы',
      technicalEditor: 'Калдыгуль Пернебеккызы',
      artEditor: 'Дана Жасжанова',
      proofreader: 'Ерлан Аскар',
      typesetter: 'Галия Наурыз',
    },
  },
  en: {
    title: 'A Noble Example of Citizenship',
    fullTitle: 'A Noble Example of Citizenship - Ibadulla Duysenbayuly Kuttykozhayev',
    subtitle: 'Memoir Book',
    author: 'Rakhiya Shalkarkyzy Berdibekova',
    publisher: '“SOZ” Publishing House',
    city: 'Astana',
    address: '010000, Astana, 46 B Kabanbay Batyr St.',
    editorialBoard: {
      editor: 'Rakhiya Shalkarkyzy',
      technicalEditor: 'Kaldygul Pernebekkyzy',
      artEditor: 'Dana Zhaszhanova',
      proofreader: 'Yerlan Askar',
      typesetter: 'Galiya Nauryz',
    },
  },
};

export const LOCALIZED_ANNOTATION: Record<'ru' | 'en', string[]> = {
  ru: [
    'Эта книга — содержательная книга воспоминаний, посвящённая достойному жизненному пути известного в Приаралье гражданина, общественного деятеля, педагога, учёного и старейшины Ибадуллы Дуйсенбайулы Куттыкожаева.',
    'В книге подробно рассказывается о детстве героя и семейном воспитании, годах учёбы, педагогической деятельности, трудовом пути в сфере государственного управления, общественно-политической работе и ответственности перед народом.',
    'Книга предназначена для знакомства с жизненным путём достойных граждан, внёсших вклад в развитие страны, осмысления семейных и общественных ценностей, а также воспитания молодого поколения в духе нравственности и ответственности.',
  ],
  en: [
    'This book is an inspiring memoir dedicated to the exemplary life path of Ibadulla Duysenbayuly Kuttykozhayev — a renowned citizen of the Syr region, public figure, educator, scholar, and respected elder.',
    'It offers a comprehensive account of his childhood and family upbringing, years of education, teaching career, service in public administration, civic and political leadership, and deep sense of responsibility before his people.',
    'The book is intended for readers wishing to learn from the lives of distinguished citizens who served their nation, to cherish family and civic values, and to inspire the younger generation toward integrity and responsibility.',
  ],
};

export const LOCALIZED_BIOGRAPHY: Record<
  'ru' | 'en',
  {
    fullName: string;
    paragraphs: string[];
    highlights: Array<{ label: string; sub: string }>;
  }
> = {
  ru: {
    fullName: 'Куттыкожаев Ибадулла Дуйсенбайулы',
    paragraphs: [
      'Родился 10 января 1957 года в городе Кызылорда. В 1979 году окончил Кызылординский педагогический институт имени Н.В. Гоголя по специальности «Учитель физики», в 2000 году — Московский государственный университет экономики, статистики и информатики по специальности «Экономика». Кандидат философских наук.',
      'Трудовой путь начал в сфере образования: работал учителем, заместителем директора, инспектором городского отдела образования. Занимал должности заведующего отделом внутренней политики и социальной сферы аппаратов акима города Кызылорда и области, заместителя акима города, депутата городского и областного маслихатов, секретаря маслихата, первого заместителя председателя Кызылординского областного филиала партии «Нур Отан».',
      'С 2019 года — директор Кызылординского аграрно-технического высшего колледжа имени И. Абдикаримова, с 2021 года — секретарь Кызылординского городского маслихата VII созыва, с 30 марта 2023 года — председатель Кызылординского городского маслихата VIII созыва.',
      'С целью обмена служебным опытом побывал в командировках в России, США, Германии, Франции и Англии.',
      'За заслуги награждён Благодарственными письмами Президента Республики Казахстан, многочисленными юбилейными медалями, нагрудным знаком «Үздік түлек», орденами «Құрмет» и «Парасат».',
      'Почётный гражданин города Кызылорда.',
    ],
    highlights: [
      { label: '1957 г.', sub: 'Город Кызылорда' },
      { label: 'Ордена «Құрмет» и «Парасат»', sub: 'Государственные награды' },
      { label: 'Кандидат философских наук', sub: 'Учёная степень' },
      { label: 'Почётный гражданин г. Кызылорда', sub: 'Почётное звание' },
    ],
  },
  en: {
    fullName: 'Ibadulla Duysenbayuly Kuttykozhayev',
    paragraphs: [
      'Born on January 10, 1957, in the city of Kyzylorda. In 1979, he graduated from the N.V. Gogol Kyzylorda Pedagogical Institute as a Physics Teacher, and in 2000, from the Moscow State University of Economics, Statistics and Informatics with a degree in Economics. Candidate of Philosophical Sciences (PhD).',
      'He began his career in education as a teacher, deputy principal, and inspector of the city education department. He later served as Head of Internal Policy and Social Affairs in the Kyzylorda City and Regional Akimats, Deputy Akim of Kyzylorda, deputy of the city and regional maslikhats, Maslikhat Secretary, and First Deputy Chairman of the Kyzylorda Regional Branch of the Nur Otan Party.',
      'From 2019, he served as Director of the I. Abdikarimov Kyzylorda Agrarian-Technical Higher College; from 2021, as Secretary of the 7th Convocation Kyzylorda City Maslikhat; and from March 30, 2023, as Chairman of the 8th Convocation Kyzylorda City Maslikhat.',
      'For professional experience exchange, he undertook official delegations to Russia, the United States, Germany, France, and the United Kingdom.',
      'For his distinguished service, he has been awarded Letters of Appreciation from the President of the Republic of Kazakhstan, numerous commemorative medals, the “Best Graduate” badge, and the Orders of “Kurmet” and “Parasat”.',
      'Honorary Citizen of the City of Kyzylorda.',
    ],
    highlights: [
      { label: 'Born 1957', sub: 'Kyzylorda, Kazakhstan' },
      { label: 'Orders of “Kurmet” & “Parasat”', sub: 'State Awards' },
      { label: 'Candidate of Philosophical Sciences', sub: 'Academic Degree' },
      { label: 'Honorary Citizen of Kyzylorda', sub: 'Civic Distinction' },
    ],
  },
};

export const LOCALIZED_CHAPTER_TITLES: Record<string, { ru: string; en: string }> = {
  'front-matter': {
    ru: 'Титульный лист и аннотация',
    en: 'Title Page & Annotation',
  },
  'chapter-01-algy-soz': {
    ru: 'ПРЕДИСЛОВИЕ',
    en: 'PREFACE',
  },
  'chapter-02-balalyk-shak': {
    ru: 'ДЕТСТВО И КОРНИ РОДА',
    en: 'CHILDHOOD AND ANCESTRAL ROOTS',
  },
  'chapter-03-azamat-bolyp-kalyptasu': {
    ru: 'ПУТЬ СТАНОВЛЕНИЯ ГРАЖДАНИНА',
    en: 'THE PATH OF BECOMING A CITIZEN',
  },
  'chapter-04-enbek-zholy': {
    ru: 'ТРУДОВОЙ ПУТЬ И ВЕХИ СЛУЖБЫ',
    en: 'CAREER PATH AND MILESTONES OF SERVICE',
  },
  'chapter-05-omirdin-synagy': {
    ru: 'ИСПЫТАНИЯ И ФИЛОСОФИЯ ЖИЗНИ',
    en: 'TRIALS AND PHILOSOPHY OF LIFE',
  },
  'chapter-06-zhanuya-zhar': {
    ru: 'СЕМЬЯ, СУПРУГА И ОТЦОВСКАЯ ОТВЕТСТВЕННОСТЬ',
    en: 'FAMILY, SPOUSE AND FATHERLY RESPONSIBILITY',
  },
  'chapter-07-urpakka-amanat': {
    ru: 'НАКАЗ ПОТОМКАМ И ВЕРШИНА СЕМИДЕСЯТИЛЕТИЯ',
    en: 'LEGACY TO FUTURE GENERATIONS AND THE SUMMIT OF SEVENTY',
  },
  'photo-archive': {
    ru: 'ФОТОЛЕТОПИСЬ',
    en: 'PHOTO CHRONICLE',
  },
  'chapter-08-estelikter': {
    ru: 'ВОСПОМИНАНИЯ',
    en: 'MEMOIRS',
  },
  'chapter-09-epilog': {
    ru: 'ЭПИЛОГ',
    en: 'EPILOGUE',
  },
  'back-matter': {
    ru: 'ОГЛАВЛЕНИЕ И ВЫХОДНЫЕ ДАННЫЕ',
    en: 'TABLE OF CONTENTS & COLOPHON',
  },
};

export const LOCALIZED_MEMOIRS: Record<
  string,
  {
    ru: { authorName: string; authorRole: string | null; essayTitle: string | null };
    en: { authorName: string; authorRole: string | null; essayTitle: string | null };
  }
> = {
  'memoir-p114': {
    ru: {
      authorName: 'АМАНТАЙ ШАРИП',
      authorRole:
        'Академик НАН РК, доктор филологических наук, заслуженный деятель РК',
      essayTitle: 'Аксиома человечности',
    },
    en: {
      authorName: 'AMANTAY SHARIP',
      authorRole:
        'Academician of the National Academy of Sciences of Kazakhstan, Doctor of Philology, Honored Worker of Kazakhstan',
      essayTitle: 'The Axiom of Humanity',
    },
  },
  'memoir-p127': {
    ru: {
      authorName: 'СЕРИК САЛАВАТУЛЫ КОЖАНИЯЗОВ',
      authorRole: 'Депутат первого созыва Курултая Республики Казахстан',
      essayTitle: null,
    },
    en: {
      authorName: 'SERIK SALAVATULY KOZHANIYAZOV',
      authorRole: 'Deputy of the First Convocation of the Kurultai of the Republic of Kazakhstan',
      essayTitle: null,
    },
  },
  'memoir-p134': {
    ru: {
      authorName: 'РУСЛАН РУСТЕМОВ',
      authorRole: 'Председатель Кызылординского областного маслихата',
      essayTitle: 'Мера достойной жизни',
    },
    en: {
      authorName: 'RUSLAN RUSTEMOV',
      authorRole: 'Chairman of the Kyzylorda Regional Maslikhat',
      essayTitle: 'The Measure of an Exemplary Life',
    },
  },
  'memoir-p147': {
    ru: {
      authorName: 'КЕНЖЕБЕК ОЛЖАБАЙ',
      authorRole:
        'Председатель Таразского городского маслихата, кавалер ордена «Құрмет», близкий друг',
      essayTitle: 'Старейшина с душой Байтерека…',
    },
    en: {
      authorName: 'KENZHEBEK OLZHABAY',
      authorRole:
        'Chairman of the Taraz City Maslikhat, Recipient of the Order of “Kurmet”, Close Friend',
      essayTitle: 'An Elder with the Stature of Baiterek…',
    },
  },
  'memoir-p157': {
    ru: {
      authorName: 'КАБДЕШ ШАГЫРУЛЫ',
      authorRole: 'Член Союза журналистов Казахстана',
      essayTitle: null,
    },
    en: {
      authorName: 'KABDESH SHAGYRULY',
      authorRole: 'Member of the Union of Journalists of Kazakhstan',
      essayTitle: null,
    },
  },
  'memoir-p170': {
    ru: {
      authorName: 'БАКЫТ КАЛИЕВ',
      authorRole:
        'Одноклассник и друг, профессор Кызылординского университета имени Коркыт Ата, кандидат технических наук',
      essayTitle: 'Неповторимый Агыбай!',
    },
    en: {
      authorName: 'BAKYT KALIYEV',
      authorRole:
        'Classmate and Friend, Professor at Korkyt Ata Kyzylorda University, Candidate of Technical Sciences',
      essayTitle: 'The Unforgettable Agybay!',
    },
  },
  'memoir-p180': {
    ru: {
      authorName: 'АБДУАЛИЕВА АЛТЫН ОМАРКЫЗЫ',
      authorRole: 'Однокурсница, город Кызылорда',
      essayTitle: 'Гражданственность, начавшаяся со студенческой поры',
    },
    en: {
      authorName: 'ALTYN OMARKYZY ABDUALIYEVA',
      authorRole: 'University Groupmate, City of Kyzylorda',
      essayTitle: 'Civic Spirit Born in Student Years',
    },
  },
  'memoir-p188': {
    ru: {
      authorName: 'СМАЙЛОВА САРСЕНКУЛЬ',
      authorRole: 'Председатель Общественного совета села Кызылжарма',
      essayTitle: 'Многое повидавший, ведущий за собой Гражданин!',
    },
    en: {
      authorName: 'SARSENKUL SMAILOVA',
      authorRole: 'Chairwoman of the Public Council of Kyzylzharma Village',
      essayTitle: 'A Seasoned Leader and True Citizen!',
    },
  },
  'memoir-p197': {
    ru: {
      authorName: 'ЕРНАЗАРОВ КАЙРАТ ШАРШЫБЕКУЛЫ',
      authorRole: null,
      essayTitle: 'Завет предков: след знаний и добродетели',
    },
    en: {
      authorName: 'KAIRAT SHARSHYBEKULY YERNAZAROV',
      authorRole: null,
      essayTitle: 'Ancestral Legacy: Footprints of Knowledge and Virtue',
    },
  },
};

export const LOCALIZED_ARCHIVE_CAPTIONS: Record<string, { ru: string; en: string }> = {
  'archive-p098-1': {
    ru: 'Наш отец Дусенбай и наша мать Асиякуль',
    en: 'Our father Dusenbay and our mother Asiyakul',
  },
  'archive-p099-1': {
    ru: 'Юбилейные 60 лет. Кызылорда. 10 января 2017 года',
    en: '60th Birthday Jubilee. Kyzylorda. January 10, 2017',
  },
  'archive-p100-1': {
    ru: 'Ерлан и дочь Сабира с семьёй. Аружан, Елжан, Аяжан, Мейиржан, Батыржан. Алматы. 2026 год.',
    en: 'Yerlan and my daughter Sabira with their family: Aruzhan, Yelzhan, Ayazhan, Meyirzhan, Batyrzhan. Almaty, 2026.',
  },
  'archive-p101-1': {
    ru: 'Сын Сабит с Акботой. Жанель, Аслан, Алина. Город Ташкент, 2026 год',
    en: 'My son Sabit with Akbota, Zhanel, Aslan, and Alina. Tashkent, 2026',
  },
  'archive-p102-1': {
    ru: 'Семья Базарбаевых. В центре сват Бакытжан со сватьей Жамал, по краям зять Алихан с младшей дочерью Майрой, сыновья Абылайхан и Омар-Али, дочери Айбиби, Каусар. Кызылорда. 2026 год',
    en: 'The Bazarbayev family. Center: in-laws Bakytzhan and Zhamal; sides: son-in-law Alikhan with my youngest daughter Maira, sons Abylaykhan and Omar-Ali, daughters Aibibi and Kausar. Kyzylorda, 2026',
  },
  'archive-p103-1': {
    ru: 'Встреча сватов и братьев в нашем доме. Июнь 2025 года',
    en: 'Gathering of relatives and brothers at our home. June 2025',
  },
  'archive-p103-2': {
    ru: 'Братья и сёстры моей матери Асиякуль — нагашы (родственники по материнской линии)',
    en: 'Siblings of my mother Asiyakul — maternal relatives',
  },
  'archive-p104-1': {
    ru: 'Дети дяди Абильды, младшего брата моего отца Дусенбая',
    en: 'Sons and daughters of Uncle Abilda, younger brother of my father Dusenbay',
  },
  'archive-p104-2': {
    ru: 'Момент окончания школы старшей внучкой Аружан со знаком «Алтын белгі». Директор школы-лицея №264 Бек Тумурзаев, научный руководитель Бакыт Калиев. Кызылорда. Июнь 2023 года.',
    en: 'First granddaughter Aruzhan graduating from school with the “Altyn Belgi” gold medal. Principal of Lyceum No. 264 Bek Tumurzayev and academic advisor Bakyt Kaliyev. Kyzylorda, June 2023.',
  },
  'archive-p105-1': {
    ru: 'Серик, Канагат, Ибадулла. Батуми, август 2017 года',
    en: 'Serik, Kanagat, Ibadulla. Batumi, August 2017',
  },
  'archive-p106-1': {
    ru: 'На приёме у акима города Астана Налибаева Нурлыбека Машбекулы. Город Астана. Декабрь 2026 года.',
    en: 'At a reception with Nurlybek Mashbekuly Nalibayev. Astana, December 2026.',
  },
  'archive-p107-1': {
    ru: 'Момент благодарности друзьям, подарившим автомобиль к 63-летию. Кызылорда. 10 января 2020 г.',
    en: 'Expressing gratitude to friends who gifted a car on my 63rd birthday. Kyzylorda, January 10, 2020.',
  },
  'archive-p108-1': {
    ru: 'Вручение ордена «Парасат» Главой государства Касым-Жомартом Токаевым. Пятое заседание Национального курултая. Город Кызылорда. 20 января 2026 года.',
    en: 'President Kassym-Jomart Tokayev presenting the Order of “Parasat”. Fifth session of the National Kurultai. Kyzylorda, January 20, 2026.',
  },
  'archive-p109-1': {
    ru: 'Момент вручения ордена «Құрмет» акимом Кызылординской области Куандыковым Болатбеком Баянулы. Декабрь 2011 года.',
    en: 'Kyzylorda Region Akim Bolatbek Bayanuly Kuandykov presenting the Order of “Kurmet”. December 2011.',
  },
  'archive-p110-1': {
    ru: 'Председатели маслихатов областных центров с акимом города Тараз Орынбековым Бакытжаном Амирбекулы. Город Тараз, 24 апреля 2026 года.',
    en: 'Maslikhat chairpersons of regional capitals with Taraz City Akim Bakytzhan Amirbekuly Orynbekov. Taraz, April 24, 2026.',
  },
  'archive-p110-2': {
    ru: 'В должности первого заместителя председателя Кызылординского областного филиала партии «Нур Отан». 2016–2019 гг.',
    en: 'Serving as First Deputy Chairman of the Kyzylorda Regional Branch of the Nur Otan Party. 2016–2019.',
  },
  'archive-p111-1': {
    ru: 'Пединститут. Физико-математический факультет. Группа 335. Кызылорда. 1975–1979 гг.',
    en: 'Pedagogical Institute. Faculty of Physics and Mathematics. Group 335. Kyzylorda, 1975–1979.',
  },
  'archive-p112-1': {
    ru: 'Выпускники 1974 года средней школы №10 имени Ы. Алтынсарина, друзья-одноклассники.',
    en: '1974 graduates of Y. Altynsarin Secondary School No. 10, classmate friends.',
  },
  'archive-p112-2': {
    ru: 'На сватовстве с нашей сестрой Мирой Курманбеккызы.',
    en: 'At a family matchmaking celebration with our sister Mira Kurmanbekkyzy.',
  },
  'archive-p113-1': {
    ru: 'Депутаты городского маслихата VIII созыва с акимом города Кызылорда Нуржаном Ахатовым. Кызылорда. Сентябрь 2026 г.',
    en: 'Deputies of the 8th Convocation City Maslikhat with Kyzylorda City Akim Nurzhan Akhatov. Kyzylorda, September 2026.',
  },
};

export function getLocalizedChapterTitle(
  sectionId: string,
  originalTitle: string,
  lang: UiLanguage
): string {
  if (lang === 'kk') return originalTitle;
  return LOCALIZED_CHAPTER_TITLES[sectionId]?.[lang] ?? originalTitle;
}

export function getLocalizedMemoirInfo(
  memoir: BookMemoir,
  lang: UiLanguage
): { authorName: string; authorRole: string | null; essayTitle: string | null } {
  if (lang === 'kk') {
    return {
      authorName: memoir.authorName,
      authorRole: memoir.authorRole,
      essayTitle: memoir.essayTitle,
    };
  }
  const found = LOCALIZED_MEMOIRS[memoir.id]?.[lang];
  if (found) return found;
  return {
    authorName: memoir.authorName,
    authorRole: memoir.authorRole,
    essayTitle: memoir.essayTitle,
  };
}

export function getLocalizedArchiveCaption(
  imageId: string,
  originalCaption: string,
  lang: UiLanguage
): string {
  if (lang === 'kk') return originalCaption;
  return LOCALIZED_ARCHIVE_CAPTIONS[imageId]?.[lang] ?? originalCaption;
}
