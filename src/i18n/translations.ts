import type { UiLanguage } from '../types/book';

export interface Translations {
  navHome: string;
  navContents: string;
  navArchive: string;
  navMemoirs: string;
  navRead: string;
  originalTextNote: string;
  bookEditionBadge: string;
  pagesUnit: string;
  yearUnit: string;
  authorLabel: string;
  publisherLabel: string;
  annotationHeading: string;
  startReading: string;
  continueReading: string;
  readFromStart: string;
  openPhotoArchive: string;
  readProgressPrefix: string;
  chapterWord: string;
  pageWord: string;
  pagesRangeWord: string;
  photosCountWord: string;
  paragraphsCountWord: string;
  authorsCountWord: string;
  tocHeading: string;
  tocSubheading: string;
  tocPrefaceGroup: string;
  tocMainChaptersGroup: string;
  tocPhotoArchiveGroup: string;
  tocMemoirsGroup: string;
  tocEpilogueGroup: string;
  tocBackMatterGroup: string;
  archivePreviewHeading: string;
  archivePreviewSubheading: string;
  archiveOpenAll: string;
  viewOriginalPage: string;
  viewExtractedPhoto: string;
  closeLabel: string;
  prevPhoto: string;
  nextPhoto: string;
  backToHome: string;
  tableOfContents: string;
  searchPlaceholder: string;
  searchButton: string;
  searchNoResults: string;
  searchResultsCount: string;
  typographySettings: string;
  fontSizeLabel: string;
  lineHeightLabel: string;
  columnWidthLabel: string;
  widthNarrow: string;
  widthMedium: string;
  widthWide: string;
  themeLabel: string;
  themeLight: string;
  themeSepia: string;
  themeDark: string;
  showPageNumbers: string;
  bookmarksTab: string;
  quotesTab: string;
  backupTab: string;
  addBookmarkTitle: string;
  bookmarkNotePlaceholder: string;
  saveBookmarkBtn: string;
  cancelBtn: string;
  noBookmarksYet: string;
  bookmarkSavedToast: string;
  bookmarkPageBtn: string;
  bookmarkParagraphTooltip: string;
  saveToQuotesBtn: string;
  generateCardBtn: string;
  quoteSavedToast: string;
  noQuotesYet: string;
  quoteCardModalTitle: string;
  downloadPngBtn: string;
  cardThemeNavy: string;
  cardThemeCream: string;
  cardThemeSepia: string;
  deleteLabel: string;
  goToLocationLabel: string;
  backupTitle: string;
  backupDescription: string;
  exportProgressBtn: string;
  importProgressBtn: string;
  exportSuccessToast: string;
  importSuccessToast: string;
  importErrorToast: string;
  backupStatsBookmarks: string;
  backupStatsQuotes: string;
  backupStatsPosition: string;
  searchHint: string;
  prevSection: string;
  nextSection: string;
  editorialBoardHeading: string;
  editorRole: string;
  technicalEditorRole: string;
  artEditorRole: string;
  proofreaderRole: string;
  typesetterRole: string;
  coverPageBadge: string;
  pdfPageBadge: string;
  resetProgress: string;
  modeText: string;
  modePdf: string;
  pdfZoomIn: string;
  pdfZoomOut: string;
  pdfResetZoom: string;
  pdfPrevPage: string;
  pdfNextPage: string;
  pdfLoading: string;
  pdfError: string;
  pdfPageOf: string;
  openPageInPdfHint: string;
  backToTextOnPage: string;
  openPageInPdfReaderBtn: string;
  navAuthors: string;
  photoArchivePageTitle: string;
  photoArchivePageSubtitle: string;
  photoArchiveFilterPlaceholder: string;
  authorsPageTitle: string;
  authorsPageSubtitle: string;
  readMemoirBtn: string;
  openInPdfShort: string;
  epilogueAndColophonNote: string;
  translatingPage: string;
}

export const TRANSLATIONS: Record<UiLanguage, Translations> = {
  kk: {
    navHome: 'Басты бет',
    navContents: 'Мазмұны',
    navArchive: 'Фотошежіре',
    navMemoirs: 'Естеліктер',
    navRead: 'Оқу',
    originalTextNote: 'Кітап мәтіні түпнұсқа (қазақ) тілінде сақталған',
    bookEditionBadge: 'Естелік кітап',
    pagesUnit: 'бет',
    yearUnit: 'ж.',
    authorLabel: 'Авторы',
    publisherLabel: 'Баспасы',
    annotationHeading: 'Кітап туралы (түпнұсқа аңдатпа, 2-бет)',
    startReading: 'Кітапты оқу',
    continueReading: 'Оқуды жалғастыру',
    readFromStart: 'Басынан оқу',
    openPhotoArchive: 'Фотошежіре',
    readProgressPrefix: 'Оқылды',
    chapterWord: 'тарау',
    pageWord: 'бет',
    pagesRangeWord: 'беттер',
    photosCountWord: 'фотосурет',
    paragraphsCountWord: 'абзац',
    authorsCountWord: 'автор',
    tocHeading: 'Кітаптың толық мазмұны',
    tocSubheading: 'Барлық 211 бет — тараулар, мұрағаттық фотошежіре және естеліктер',
    tocPrefaceGroup: 'Кіріспе',
    tocMainChaptersGroup: 'Негізгі тараулар',
    tocPhotoArchiveGroup: 'Мұрағат бөлімі',
    tocMemoirsGroup: 'Естеліктер авторы',
    tocEpilogueGroup: 'Қорытынды',
    tocBackMatterGroup: 'Анықтамалық бөлім',
    archivePreviewHeading: 'Фотошежіре',
    archivePreviewSubheading: 'Кітаптың 98–113 беттеріндегі түпнұсқа мұрағат фотосуреттері мен жазбалары',
    archiveOpenAll: 'Барлық 20 фотосуретті қарау',
    viewOriginalPage: 'Түпнұсқа бет (300 DPI)',
    viewExtractedPhoto: 'Таза фотосурет',
    closeLabel: 'Жабу',
    prevPhoto: 'Алдыңғы фото',
    nextPhoto: 'Келесі фото',
    backToHome: 'Басты бетке',
    tableOfContents: 'Мазмұны',
    searchPlaceholder: 'Кітап мәтіні бойынша іздеу...',
    searchButton: 'Іздеу',
    searchNoResults: 'Сұраныс бойынша нәтиже табылмады',
    searchResultsCount: 'Табылған үзінділер',
    typographySettings: 'Оқу баптаулары (Aa)',
    fontSizeLabel: 'Қаріп өлшемі',
    lineHeightLabel: 'Жоларалық интервал',
    columnWidthLabel: 'Баған ені',
    widthNarrow: 'Тар',
    widthMedium: 'Орташа',
    widthWide: 'Кең',
    themeLabel: 'Оқу тақырыбы',
    themeLight: 'Ақ',
    themeSepia: 'Сепия',
    themeDark: 'Қараңғы',
    showPageNumbers: 'PDF бет нөмірлерін көрсету ([45-бет])',
    bookmarksTab: 'Бетбелгілер',
    quotesTab: 'Дәйексөздер',
    backupTab: 'Көшірме',
    addBookmarkTitle: 'Бетбелгі қосу',
    bookmarkNotePlaceholder: 'Жеке жазба қосу (міндетті емес)...',
    saveBookmarkBtn: 'Бетбелгіні сақтау',
    cancelBtn: 'Болдырмау',
    noBookmarksYet: 'Әзірге сақталған бетбелгілер жоқ. Кез келген бетті немесе абзацты сақтай аласыз.',
    bookmarkSavedToast: 'Бетбелгі сақталды',
    bookmarkPageBtn: 'Бетбелгі',
    bookmarkParagraphTooltip: 'Осы абзацқа бетбелгі қою',
    saveToQuotesBtn: 'Дәйексөзге сақтау',
    generateCardBtn: 'Карточка (PNG)',
    quoteSavedToast: 'Дәйексөз сақталды',
    noQuotesYet: 'Дәйексөз сақтау үшін кітап мәтінінен кез келген үзіндіні тінтуірмен белгілеңіз.',
    quoteCardModalTitle: 'Дәйексөз карточкасы (PNG)',
    downloadPngBtn: 'PNG жүктеп алу',
    cardThemeNavy: 'Көк',
    cardThemeCream: 'Кремовый',
    cardThemeSepia: 'Сепия',
    deleteLabel: 'Жою',
    goToLocationLabel: 'Өту',
    backupTitle: 'Прогресті экспорттау / импорттау',
    backupDescription: 'Барлық бетбелгілерді, дәйексөздерді және ағымдағы оқу орнын progress.json файлына сақтап, басқа құрылғыға көшіре аласыз.',
    exportProgressBtn: 'Экспорт (progress.json)',
    importProgressBtn: 'Импорт (progress.json)',
    exportSuccessToast: 'progress.json файлы сақталды',
    importSuccessToast: 'Прогресс, бетбелгілер мен дәйексөздер сәтті жүктелді',
    importErrorToast: 'Файл пішімі жарамсыз (дұрыс progress.json таңдаңыз)',
    backupStatsBookmarks: 'Бетбелгілер',
    backupStatsQuotes: 'Дәйексөздер',
    backupStatsPosition: 'Ағымдағы орын',
    searchHint: 'Тегі, жыл, елді мекен немесе оқиға бойынша іздеңіз (мысалы: Қызылжарма, 1974, Парасат)',
    prevSection: 'Алдыңғы бөлім',
    nextSection: 'Келесі бөлім',
    editorialBoardHeading: 'Шығарылым деректері (211-бет)',
    editorRole: 'Редакторы',
    technicalEditorRole: 'Техникалық редакторы',
    artEditorRole: 'Көркемдеуші редакторы',
    proofreaderRole: 'Корректоры',
    typesetterRole: 'Компьютерде беттеген',
    coverPageBadge: '1-бет (түпнұсқа мұқаба)',
    pdfPageBadge: 'PDF беті',
    resetProgress: 'Прогресті нөлдеу',
    modeText: 'Кітап мәтіні',
    modePdf: 'PDF Түпнұсқа',
    pdfZoomIn: 'Үлкейту',
    pdfZoomOut: 'Кішірейту',
    pdfResetZoom: 'Ені бойынша',
    pdfPrevPage: 'Алдыңғы бет',
    pdfNextPage: 'Келесі бет',
    pdfLoading: 'PDF беті жүктелуде...',
    pdfError: 'PDF файлын жүктеу мүмкін болмады',
    pdfPageOf: 'бет /',
    openPageInPdfHint: 'Осы бетті PDF түпнұсқада ашу',
    backToTextOnPage: 'Мәтін режиміне өту',
    openPageInPdfReaderBtn: 'Бұл бетті PDF-тен ашу',
    navAuthors: 'Естеліктер авторлары',
    photoArchivePageTitle: 'Фотошежіре',
    photoArchivePageSubtitle: 'Кітаптың 98–113 беттеріндегі барлық 20 мұрағаттық фотосурет пен түпнұсқа жазбалар',
    photoArchiveFilterPlaceholder: 'Жазбалар немесе жыл бойынша сүзу (мысалы: 2026, Қызылорда, орден)...',
    authorsPageTitle: 'Естеліктер авторлары',
    authorsPageSubtitle: 'Кітаптың екінші бөліміндегі (114–211 беттер) барлық замандастар мен авторлардың естеліктері',
    readMemoirBtn: 'Естелікті толық оқу',
    openInPdfShort: 'PDF беті',
    epilogueAndColophonNote: 'Кітаптың қорытынды бөлімі (206–211 беттер)',
    translatingPage: 'Бет аударылуда...',
  },
  ru: {
    navHome: 'Главная',
    navContents: 'Оглавление',
    navArchive: 'Фотошежіре',
    navMemoirs: 'Воспоминания',
    navRead: 'Читать',
    originalTextNote: 'Текст книги сохраняется на языке оригинала (казахском)',
    bookEditionBadge: 'Книга воспоминаний',
    pagesUnit: 'стр.',
    yearUnit: 'г.',
    authorLabel: 'Автор',
    publisherLabel: 'Издательство',
    annotationHeading: 'Аннотация из оригинала (стр. 2)',
    startReading: 'Читать книгу',
    continueReading: 'Продолжить чтение',
    readFromStart: 'Читать с начала',
    openPhotoArchive: 'Фотошежіре',
    readProgressPrefix: 'Прочитано',
    chapterWord: 'глава',
    pageWord: 'стр.',
    pagesRangeWord: 'стр.',
    photosCountWord: 'фото',
    paragraphsCountWord: 'абзацев',
    authorsCountWord: 'авторов',
    tocHeading: 'Полное оглавление книги',
    tocSubheading: 'Все 211 страниц — главы, архивный фотоблок и воспоминания современников',
    tocPrefaceGroup: 'Предисловие',
    tocMainChaptersGroup: 'Основные главы',
    tocPhotoArchiveGroup: 'Архивный раздел',
    tocMemoirsGroup: 'Авторы воспоминаний',
    tocEpilogueGroup: 'Эпилог',
    tocBackMatterGroup: 'Выходные данные',
    archivePreviewHeading: 'Фотошежіре',
    archivePreviewSubheading: 'Оригинальные архивные фотографии и подписи со страниц 98–113 книги',
    archiveOpenAll: 'Открыть все 20 фотографий',
    viewOriginalPage: 'Оригинал страницы (300 DPI)',
    viewExtractedPhoto: 'Чистая фотография',
    closeLabel: 'Закрыть',
    prevPhoto: 'Предыдущее фото',
    nextPhoto: 'Следующее фото',
    backToHome: 'На главную',
    tableOfContents: 'Оглавление',
    searchPlaceholder: 'Поиск по оригинальному тексту книги...',
    searchButton: 'Поиск',
    searchNoResults: 'По вашему запросу совпадений не найдено',
    searchResultsCount: 'Найдено фрагментов',
    typographySettings: 'Настройки чтения (Aa)',
    fontSizeLabel: 'Размер шрифта',
    lineHeightLabel: 'Межстрочный интервал',
    columnWidthLabel: 'Ширина колонки',
    widthNarrow: 'Узкая',
    widthMedium: 'Средняя',
    widthWide: 'Широкая',
    themeLabel: 'Тема оформления',
    themeLight: 'Светлая',
    themeSepia: 'Сепия',
    themeDark: 'Тёмная',
    showPageNumbers: 'Показывать маркеры страниц PDF ([45-бет])',
    bookmarksTab: 'Закладки',
    quotesTab: 'Цитаты',
    backupTab: 'Бэкап',
    addBookmarkTitle: 'Добавить закладку',
    bookmarkNotePlaceholder: 'Добавить личную заметку (необязательно)...',
    saveBookmarkBtn: 'Сохранить закладку',
    cancelBtn: 'Отмена',
    noBookmarksYet: 'Сохранённых закладок пока нет. Вы можете сохранить текущую страницу или любой абзац.',
    bookmarkSavedToast: 'Закладка сохранена',
    bookmarkPageBtn: 'Закладка',
    bookmarkParagraphTooltip: 'Добавить этот абзац в закладки',
    saveToQuotesBtn: 'Дәйексөзге сақтау',
    generateCardBtn: 'Карточка (PNG)',
    quoteSavedToast: 'Цитата сохранена',
    noQuotesYet: 'Чтобы сохранить цитату, выделите любой фрагмент текста книги мышью.',
    quoteCardModalTitle: 'Карточка-цитата (PNG)',
    downloadPngBtn: 'Скачать PNG',
    cardThemeNavy: 'Тёмно-синяя',
    cardThemeCream: 'Кремовая',
    cardThemeSepia: 'Сепия',
    deleteLabel: 'Удалить',
    goToLocationLabel: 'Перейти',
    backupTitle: 'Экспорт / Импорт прогресса',
    backupDescription: 'Сохраните резервную копию progress.json со всеми закладками, цитатами и текущей позицией чтения для переноса на другое устройство.',
    exportProgressBtn: 'Экспорт (progress.json)',
    importProgressBtn: 'Импорт (progress.json)',
    exportSuccessToast: 'Файл progress.json сохранён',
    importSuccessToast: 'Прогресс, закладки и цитаты успешно восстановлены',
    importErrorToast: 'Неверный формат файла (выберите корректный progress.json)',
    backupStatsBookmarks: 'Закладки',
    backupStatsQuotes: 'Цитаты',
    backupStatsPosition: 'Текущая позиция',
    searchHint: 'Ищите по фамилиям, годам, городам или событиям (например: Қызылжарма, 1974, Парасат)',
    prevSection: 'Предыдущий раздел',
    nextSection: 'Следующий раздел',
    editorialBoardHeading: 'Выходные данные издания (стр. 211)',
    editorRole: 'Редактор',
    technicalEditorRole: 'Технический редактор',
    artEditorRole: 'Художественный редактор',
    proofreaderRole: 'Корректор',
    typesetterRole: 'Компьютерная вёрстка',
    coverPageBadge: 'Стр. 1 (титул оригинала)',
    pdfPageBadge: 'Стр. PDF',
    resetProgress: 'Сбросить прогресс',
    modeText: 'Кітап мәтіні',
    modePdf: 'PDF Түпнұсқа',
    pdfZoomIn: 'Увеличить',
    pdfZoomOut: 'Уменьшить',
    pdfResetZoom: 'По ширине',
    pdfPrevPage: 'Предыдущая стр.',
    pdfNextPage: 'Следующая стр.',
    pdfLoading: 'Загрузка страницы PDF...',
    pdfError: 'Не удалось загрузить PDF-файл',
    pdfPageOf: 'стр. из',
    openPageInPdfHint: 'Открыть эту страницу в PDF-оригинале',
    backToTextOnPage: 'Перейти к тексту на этой стр.',
    openPageInPdfReaderBtn: 'Открыть эту страницу в PDF-ридере',
    navAuthors: 'Авторы воспоминаний',
    photoArchivePageTitle: 'Фотошежіре',
    photoArchivePageSubtitle: 'Все 20 оригинальных архивных фотографий и точных подписей со страниц 98–113 книги',
    photoArchiveFilterPlaceholder: 'Фильтр по подписям или году (например: 2026, Қызылорда, орден)...',
    authorsPageTitle: 'Естеліктер авторлары',
    authorsPageSubtitle: 'Все авторы воспоминаний из второй части книги (стр. 114–211) с оригинальными портретами и регалиями',
    readMemoirBtn: 'Читать воспоминание полностью',
    openInPdfShort: 'Стр. PDF',
    epilogueAndColophonNote: 'Заключительный раздел книги (стр. 206–211)',
    translatingPage: 'Перевод страницы...',
  },
  en: {
    navHome: 'Home',
    navContents: 'Contents',
    navArchive: 'Photo Chronicle',
    navMemoirs: 'Memoirs',
    navRead: 'Read',
    originalTextNote: 'Translated from the original Kazakh edition',
    bookEditionBadge: 'Memoir Book',
    pagesUnit: 'p.',
    yearUnit: '',
    authorLabel: 'Author',
    publisherLabel: 'Publisher',
    annotationHeading: 'About the Book (Original Annotation, p. 2)',
    startReading: 'Read Book',
    continueReading: 'Continue Reading',
    readFromStart: 'Start from beginning',
    openPhotoArchive: 'Photo Chronicle',
    readProgressPrefix: 'Read',
    chapterWord: 'Chapter',
    pageWord: 'p.',
    pagesRangeWord: 'pages',
    photosCountWord: 'photos',
    paragraphsCountWord: 'paragraphs',
    authorsCountWord: 'authors',
    tocHeading: 'Complete Table of Contents',
    tocSubheading: 'All 211 pages — chapters, archival photo chronicle, and contemporary memoirs',
    tocPrefaceGroup: 'Preface',
    tocMainChaptersGroup: 'Main Chapters',
    tocPhotoArchiveGroup: 'Archival Section',
    tocMemoirsGroup: 'Memoir Authors',
    tocEpilogueGroup: 'Epilogue',
    tocBackMatterGroup: 'Colophon',
    archivePreviewHeading: 'Photo Chronicle',
    archivePreviewSubheading: 'Original archival photographs and captions from pages 98–113 of the book',
    archiveOpenAll: 'View all 20 photographs',
    viewOriginalPage: 'Original Page (300 DPI)',
    viewExtractedPhoto: 'Clean Photo',
    closeLabel: 'Close',
    prevPhoto: 'Previous photo',
    nextPhoto: 'Next photo',
    backToHome: 'Home',
    tableOfContents: 'Contents',
    searchPlaceholder: 'Search book text...',
    searchButton: 'Search',
    searchNoResults: 'No matching passages found',
    searchResultsCount: 'Matches found',
    typographySettings: 'Reading Settings (Aa)',
    fontSizeLabel: 'Font Size',
    lineHeightLabel: 'Line Spacing',
    columnWidthLabel: 'Column Width',
    widthNarrow: 'Narrow',
    widthMedium: 'Medium',
    widthWide: 'Wide',
    themeLabel: 'Theme',
    themeLight: 'Light',
    themeSepia: 'Sepia',
    themeDark: 'Dark',
    showPageNumbers: 'Show original PDF page markers ([45-бет])',
    bookmarksTab: 'Bookmarks',
    quotesTab: 'Quotes',
    backupTab: 'Backup',
    addBookmarkTitle: 'Add Bookmark',
    bookmarkNotePlaceholder: 'Add a personal note (optional)...',
    saveBookmarkBtn: 'Save Bookmark',
    cancelBtn: 'Cancel',
    noBookmarksYet: 'No bookmarks yet. Save any page or paragraph to quickly return to it.',
    bookmarkSavedToast: 'Bookmark saved',
    bookmarkPageBtn: 'Bookmark',
    bookmarkParagraphTooltip: 'Bookmark this paragraph',
    saveToQuotesBtn: 'Save Quote',
    generateCardBtn: 'Card (PNG)',
    quoteSavedToast: 'Quote saved',
    noQuotesYet: 'Select any passage in the book text to save it as a quote or generate a PNG card.',
    quoteCardModalTitle: 'Quote Card (PNG)',
    downloadPngBtn: 'Download PNG',
    cardThemeNavy: 'Navy',
    cardThemeCream: 'Cream',
    cardThemeSepia: 'Sepia',
    deleteLabel: 'Delete',
    goToLocationLabel: 'Go to',
    backupTitle: 'Export / Import Progress',
    backupDescription: 'Download a progress.json backup with all bookmarks, quotes, and reading position to restore on another device.',
    exportProgressBtn: 'Export (progress.json)',
    importProgressBtn: 'Import (progress.json)',
    exportSuccessToast: 'progress.json downloaded',
    importSuccessToast: 'Progress, bookmarks, and quotes restored',
    importErrorToast: 'Invalid file format (please choose a valid progress.json)',
    backupStatsBookmarks: 'Bookmarks',
    backupStatsQuotes: 'Quotes',
    backupStatsPosition: 'Current position',
    searchHint: 'Search by names, years, places, or events (e.g. Қызылжарма, 1974, Парасат)',
    prevSection: 'Previous section',
    nextSection: 'Next section',
    editorialBoardHeading: 'Publication Details (p. 211)',
    editorRole: 'Editor',
    technicalEditorRole: 'Technical Editor',
    artEditorRole: 'Art Editor',
    proofreaderRole: 'Proofreader',
    typesetterRole: 'Typesetting',
    coverPageBadge: 'Page 1 (Original Cover)',
    pdfPageBadge: 'PDF Page',
    resetProgress: 'Reset progress',
    modeText: 'Book Text',
    modePdf: 'Original PDF',
    pdfZoomIn: 'Zoom in',
    pdfZoomOut: 'Zoom out',
    pdfResetZoom: 'Fit width',
    pdfPrevPage: 'Prev page',
    pdfNextPage: 'Next page',
    pdfLoading: 'Loading PDF page...',
    pdfError: 'Failed to load PDF document',
    pdfPageOf: 'of',
    openPageInPdfHint: 'Open this page in Original PDF',
    backToTextOnPage: 'Switch to Book Text',
    openPageInPdfReaderBtn: 'Open page in PDF reader',
    navAuthors: 'Memoir Authors',
    photoArchivePageTitle: 'Photo Chronicle',
    photoArchivePageSubtitle: 'All 20 original archival photographs and captions from pages 98–113 of the book',
    photoArchiveFilterPlaceholder: 'Filter by caption or year (e.g. 2026, Kyzylorda, order)...',
    authorsPageTitle: 'Memoir Authors',
    authorsPageSubtitle: 'All contemporary memoir authors from Part II of the book (pp. 114–211) with original portraits and credentials',
    readMemoirBtn: 'Read full memoir',
    openInPdfShort: 'PDF page',
    epilogueAndColophonNote: 'Closing section of the book (pp. 206–211)',
    translatingPage: 'Translating page...',
  },
};
