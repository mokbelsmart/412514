import { NewsItem, Match, Player, MatchStat, Notification, MediaItem } from './types';

export const NEWS_DATA: NewsItem[] = [
  {
    id: '1',
    title: 'الأهلي يختتم استعداداته لمواجهة صن داونز في دوري الأبطال',
    summary: 'خاض الفريق الأول لكرة القدم بالنادي الأهلي مرانه الختامي اليوم على ملعب التتش بالجزيرة استعداداً للمواجهة المرتقبة...',
    image: 'https://picsum.photos/seed/ahly1/800/450',
    date: 'منذ ساعتين',
    category: 'تدريبات'
  },
  {
    id: '2',
    title: 'رسمياً: تجديد عقد محمد الشناوي لمدة 4 سنوات إضافية',
    summary: 'أعلن أمير توفيق مدير التعاقدات بالنادي عن تجديد عقد حارس مرمى الفريق وقائده محمد الشناوي في جلسة سريعة...',
    image: 'https://picsum.photos/seed/ahly2/800/450',
    date: 'منذ 5 ساعات',
    category: 'انتقالات'
  },
  {
    id: '3',
    title: 'كولر يطلب تقريراً طبياً شاملاً عن حالة المصابين قبل السفر',
    summary: 'طلب المدير الفني السويسري مارسيل كولر من الجهاز الطبي تقريراً مفصلاً عن حالة وسام أبو علي وإمام عاشور...',
    image: 'https://picsum.photos/seed/ahly3/800/450',
    date: 'منذ 8 ساعات',
    category: 'أخبار الفريق'
  }
];

export const MATCHES_DATA: Match[] = [
  {
    id: 'm1',
    homeTeam: { name: 'الأهلي', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Al_Ahly_SC_logo.svg/1200px-Al_Ahly_SC_logo.svg.png', score: 2 },
    awayTeam: { name: 'الزمالك', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/04/ZamalekSC.png/220px-ZamalekSC.png', score: 1 },
    status: 'LIVE',
    time: '75\'',
    date: 'اليوم',
    venue: 'ستاد القاهرة الدولي',
    competition: 'الدوري المصري الممتاز'
  },
  {
    id: 'm2',
    homeTeam: { name: 'صن داونز', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a2/Mamelodi_Sundowns_F.C._logo.svg/1200px-Mamelodi_Sundowns_F.C._logo.svg.png' },
    awayTeam: { name: 'الأهلي', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Al_Ahly_SC_logo.svg/1200px-Al_Ahly_SC_logo.svg.png' },
    status: 'UPCOMING',
    countdown: '02:45:12',
    date: 'غداً، 18:00',
    venue: 'ملعب لوفتوس فيرسفيلد',
    competition: 'دوري أبطال أفريقيا'
  }
];

export const PLAYER_DATA: Player[] = [
  {
    id: 'p1',
    name: 'محمد الشناوي',
    number: 1,
    position: 'حارس مرمى',
    image: 'https://picsum.photos/seed/p1/400/400',
    nationality: 'مصري',
    stats: { matches: 250, goals: 0, assists: 0, cleanSheets: 120 }
  },
  {
    id: 'p2',
    name: 'إمام عاشور',
    number: 22,
    position: 'وسط ملعب',
    image: 'https://picsum.photos/seed/p2/400/400',
    nationality: 'مصري',
    stats: { matches: 45, goals: 8, assists: 12 }
  },
  {
    id: 'p3',
    name: 'وسام أبو علي',
    number: 9,
    position: 'مهاجم',
    image: 'https://picsum.photos/seed/p3/400/400',
    nationality: 'فلسطيني',
    stats: { matches: 30, goals: 15, assists: 4 }
  }
];

export const MATCH_STATS: MatchStat[] = [
  { label: 'possession', home: 62, away: 38, unit: '%' },
  { label: 'shots', home: 14, away: 6 },
  { label: 'shotsOnTarget', home: 8, away: 2 },
  { label: 'corners', home: 7, away: 3 },
  { label: 'offsides', home: 2, away: 4 },
  { label: 'fouls', home: 10, away: 15 }
];

export const NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    title: 'هدف للأهلي!',
    message: 'وسام أبو علي يسجل الهدف الأول في الدقيقة 32',
    time: 'منذ 15 دقيقة',
    type: 'GOAL'
  },
  {
    id: 'n2',
    title: 'بداية المباراة',
    message: 'انطلاق مباراة القمة بين الأهلي والزمالك',
    time: 'منذ ساعة',
    type: 'MATCH_START'
  }
];

export const MEDIA_DATA: MediaItem[] = [
  {
    id: 'v1',
    title: 'ملخص فوز الأهلي على الزمالك 2-1',
    thumbnail: 'https://picsum.photos/seed/v1/800/450',
    type: 'VIDEO',
    duration: '05:20'
  },
  {
    id: 'v2',
    title: 'أهداف مباراة الأهلي وأورلاندو بايرتس',
    thumbnail: 'https://picsum.photos/seed/v2/800/450',
    type: 'VIDEO',
    duration: '03:45'
  },
  {
    id: 'p1',
    title: 'صور تدريبات الفريق اليوم',
    thumbnail: 'https://picsum.photos/seed/p1/800/450',
    type: 'PHOTO'
  }
];
