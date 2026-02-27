export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  image: string;
  date: string;
  category: string;
}

export interface Match {
  id: string;
  homeTeam: {
    name: string;
    logo: string;
    score?: number;
  };
  awayTeam: {
    name: string;
    logo: string;
    score?: number;
  };
  status: 'LIVE' | 'UPCOMING' | 'FINISHED';
  time?: string;
  date: string;
  venue: string;
  competition: string;
  countdown?: string;
}

export interface Player {
  id: string;
  name: string;
  number: number;
  position: string;
  image: string;
  nationality: string;
  stats: {
    matches: number;
    goals: number;
    assists: number;
    cleanSheets?: number;
  };
}

export interface MatchStat {
  label: string;
  home: number;
  away: number;
  unit?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'GOAL' | 'MATCH_START' | 'NEWS' | 'CARD';
}

export interface MediaItem {
  id: string;
  title: string;
  thumbnail: string;
  type: 'VIDEO' | 'PHOTO';
  duration?: string;
}
