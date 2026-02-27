/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Trophy, 
  Users, 
  Bell, 
  PlayCircle, 
  ChevronLeft, 
  Search, 
  Menu,
  Clock,
  Calendar,
  MapPin,
  Share2,
  BarChart3,
  Info,
  Languages
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { cn } from './lib/utils';
import { 
  NEWS_DATA, 
  MATCHES_DATA, 
  PLAYER_DATA, 
  MATCH_STATS, 
  NOTIFICATIONS, 
  MEDIA_DATA 
} from './constants';
import { Match, Player, NewsItem, Notification, MediaItem, MatchStat } from './types';
import { translations, Language } from './translations';
import { io } from 'socket.io-client';
import { fetchAlAhlyNews, fetchLiveMatchData, fetchStandings } from './services/aiService';

// --- Components ---

const BottomNav = ({ activeTab, setActiveTab, lang }: { activeTab: string, setActiveTab: (tab: string) => void, lang: Language }) => {
  const t = translations[lang];
  const tabs = [
    { id: 'home', icon: Home, label: t.home },
    { id: 'matches', icon: Trophy, label: t.matches },
    { id: 'squad', icon: Users, label: t.squad },
    { id: 'media', icon: PlayCircle, label: t.media },
    { id: 'notifications', icon: Bell, label: t.notifications },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass-card border-t border-white/10 px-4 py-2 z-50">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex flex-col items-center gap-1 p-2 transition-all duration-300",
              activeTab === tab.id ? "text-ahly-red scale-110" : "text-white/50 hover:text-white"
            )}
          >
            <tab.icon size={20} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
            <span className="text-[10px] font-bold">{tab.label}</span>
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTab"
                className="w-1 h-1 rounded-full bg-ahly-red mt-0.5"
              />
            )}
          </button>
        ))}
      </div>
    </nav>
  );
};

const Header = ({ title, lang, onToggleLang }: { title: string, lang: Language, onToggleLang: () => void }) => {
  const t = translations[lang];
  return (
    <header className="sticky top-0 z-40 ahly-header-gradient px-6 py-4 flex justify-between items-center border-b border-white/10 shadow-lg">
      <button onClick={onToggleLang} className="flex items-center gap-2 text-white/90 hover:text-white bg-white/10 px-3 py-1.5 rounded-full transition-colors">
        <Languages size={18} />
        <span className="text-xs font-bold">{t.language}</span>
      </button>
      <h1 className="text-2xl font-black tracking-tight text-white">{title}</h1>
      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
        <img 
          src="https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Al_Ahly_SC_logo.svg/1200px-Al_Ahly_SC_logo.svg.png" 
          alt="Al Ahly" 
          className="w-7 h-7 object-contain"
        />
      </div>
    </header>
  );
};

const NewsCard = ({ news, lang }: { news: NewsItem, lang: Language, key?: React.Key }) => {
  const t = translations[lang];
  return (
    <motion.div 
      initial={{ opacity: 0, x: lang === 'ar' ? 20 : -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className="ahly-card rounded-xl overflow-hidden mb-4 flex h-32 cursor-pointer group"
    >
      <div className={cn("w-1/3 h-full overflow-hidden", lang === 'en' && "order-1")}>
        <img 
          src={news.image} 
          alt={news.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      <div className="w-2/3 p-3 flex flex-col justify-center">
        <h3 className="text-sm font-bold text-white mb-1 leading-tight line-clamp-2">
          {news.title}
        </h3>
        <div className="flex items-center justify-between mt-2">
          <span className="text-[10px] text-ahly-red font-bold">{news.category}</span>
          <span className="text-[10px] text-white/40">{news.date}</span>
        </div>
      </div>
    </motion.div>
  );
};

const MatchCard = ({ match, lang, onClick }: { match: Match, lang: Language, onClick?: () => void }) => {
  const t = translations[lang];
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      onClick={onClick}
      className="ahly-card rounded-xl p-4 mb-4 relative overflow-hidden cursor-pointer"
    >
      <div className="flex justify-between items-center mb-3">
        <span className="text-[10px] font-bold text-white/40">{match.competition}</span>
        {match.status === 'LIVE' && (
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-ahly-red animate-pulse" />
            <span className="text-[10px] font-bold text-ahly-red uppercase">{t.live}</span>
          </div>
        )}
      </div>

      <div className={cn("flex items-center justify-between gap-2", lang === 'en' && "flex-row-reverse")}>
        <div className="flex flex-col items-center gap-2 flex-1">
          <img src={match.homeTeam.logo} alt={match.homeTeam.name} className="w-10 h-10 object-contain" />
          <span className="text-[10px] font-bold text-center">{match.homeTeam.name}</span>
        </div>
        
        <div className="flex flex-col items-center">
          {match.status === 'UPCOMING' ? (
            <span className="text-lg font-black text-white/30">{t.vs}</span>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black">{match.homeTeam.score}</span>
              <span className="text-lg font-black text-white/20">-</span>
              <span className="text-2xl font-black">{match.awayTeam.score}</span>
            </div>
          )}
          <span className="text-[10px] font-bold text-white/40 mt-1">{match.time || match.date}</span>
        </div>

        <div className="flex flex-col items-center gap-2 flex-1">
          <img src={match.awayTeam.logo} alt={match.awayTeam.name} className="w-10 h-10 object-contain" />
          <span className="text-[10px] font-bold text-center">{match.awayTeam.name}</span>
        </div>
      </div>
    </motion.div>
  );
};

const PlayerCard = ({ player, lang }: { player: Player, lang: Language, key?: React.Key }) => (
  <motion.div 
    initial={{ opacity: 0, x: lang === 'ar' ? 20 : -20 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    className="ahly-card rounded-xl p-4 flex items-center gap-4 mb-3 group hover:bg-white/10 transition-colors cursor-pointer"
  >
    <div className="relative">
      <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-ahly-red/30">
        <img src={player.image} alt={player.name} className="w-full h-full object-cover" />
      </div>
      <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-ahly-red flex items-center justify-center text-[10px] font-black border-2 border-ahly-black">
        {player.number}
      </div>
    </div>
    <div className="flex-1">
      <h4 className="font-bold text-white group-hover:text-ahly-red transition-colors">{player.name}</h4>
      <p className="text-[10px] text-white/50">{player.position} • {player.nationality}</p>
    </div>
    <div className="flex gap-3 text-center">
      <div className="flex flex-col">
        <span className="text-xs font-black">{player.stats.matches}</span>
        <span className="text-[8px] text-white/40 uppercase">{lang === 'ar' ? 'مباراة' : 'Matches'}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-black text-ahly-red">{player.stats.goals}</span>
        <span className="text-[8px] text-white/40 uppercase">{lang === 'ar' ? 'هدف' : 'Goals'}</span>
      </div>
    </div>
    <ChevronLeft size={16} className={cn("text-white/20", lang === 'en' && "rotate-180")} />
  </motion.div>
);

// --- Screens ---

const HomeScreen = ({ lang }: { lang: Language }) => {
  const t = translations[lang];
  const [aiNews, setAiNews] = useState<NewsItem[]>([]);
  const [liveData, setLiveData] = useState<any>(null);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    const getData = async () => {
      setIsFetching(true);
      const [news, matches] = await Promise.all([
        fetchAlAhlyNews(),
        fetchLiveMatchData()
      ]);
      
      if (news && news.length > 0) {
        setAiNews(news.map((item: any) => ({
          ...item,
          image: `https://picsum.photos/seed/${item.id}/800/450`
        })));
      }
      
      if (matches) {
        setLiveData(matches);
      }
      setIsFetching(false);
    };
    getData();
  }, []);

  return (
    <div className="px-6 py-6 pb-24">
      {/* Live Match Banner if available */}
      {liveData?.lastMatch && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="ahly-card rounded-2xl p-4 mb-6 border border-ahly-red/30 bg-gradient-to-br from-ahly-red/20 to-black"
        >
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-bold text-ahly-red uppercase tracking-widest">{lang === 'ar' ? 'آخر مباراة' : 'Last Match'}</span>
            <span className="text-[10px] text-white/40">{liveData.lastMatch.competition}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-bold">{lang === 'ar' ? 'الأهلي' : 'Al Ahly'}</span>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-black">{liveData.lastMatch.score || '0 - 0'}</span>
            </div>
            <span className="text-sm font-bold">{liveData.lastMatch.opponent}</span>
          </div>
        </motion.div>
      )}

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-black text-white/60 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-ahly-red animate-pulse" />
          {t.aiNews}
        </h2>
        {isFetching && <span className="text-[10px] text-white/30 animate-pulse">{t.fetchingNews}</span>}
      </div>
      
      {aiNews.length > 0 ? (
        aiNews.map(news => (
          <NewsCard key={news.id} news={news} lang={lang} />
        ))
      ) : (
        NEWS_DATA.map(news => (
          <NewsCard key={news.id} news={news} lang={lang} />
        ))
      )}

      {liveData?.nextMatch && (
        <div className="mt-8 mb-6">
          <h2 className="text-xl font-black text-white/60 mb-4">{t.upcomingMatch}</h2>
          <div className="ahly-card rounded-xl p-4 border border-white/5">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] text-white/40">{liveData.nextMatch.competition}</span>
              <span className="text-[10px] text-ahly-red font-bold">{liveData.nextMatch.date}</span>
            </div>
            <div className="flex justify-around items-center">
              <div className="flex flex-col items-center gap-2">
                <img src="https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Al_Ahly_SC_logo.svg/1200px-Al_Ahly_SC_logo.svg.png" className="w-10 h-10" />
                <span className="text-[10px] font-bold">{lang === 'ar' ? 'الأهلي' : 'Al Ahly'}</span>
              </div>
              <span className="text-lg font-black text-white/20">VS</span>
              <div className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-xs font-bold">?</div>
                <span className="text-[10px] font-bold">{liveData.nextMatch.opponent}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CountdownTimer = ({ lang }: { lang: Language }) => {
  const [timeLeft, setTimeLeft] = useState({ h: 2, m: 45, s: 12 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.s > 0) return { ...prev, s: prev.s - 1 };
        if (prev.m > 0) return { ...prev, m: 59, s: 59, h: prev.h };
        if (prev.h > 0) return { h: prev.h - 1, m: 59, s: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const format = (n: number) => n.toString().padStart(2, '0');

  return (
    <div className="ahly-card rounded-xl p-6 mb-8 text-center relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-ahly-red to-transparent opacity-50" />
      <h3 className="text-white/40 text-[10px] font-bold mb-3 uppercase tracking-widest">
        {translations[lang].upcomingMatch}
      </h3>
      <div className="text-4xl font-black tracking-widest font-mono flex justify-center items-center gap-2">
        <div className="flex flex-col items-center">
          <span>{format(timeLeft.h)}</span>
          <span className="text-[8px] text-white/20 uppercase">{translations[lang].hours}</span>
        </div>
        <span className="text-ahly-red/50 mb-4">:</span>
        <div className="flex flex-col items-center">
          <span>{format(timeLeft.m)}</span>
          <span className="text-[8px] text-white/20 uppercase">{translations[lang].minutes}</span>
        </div>
        <span className="text-ahly-red/50 mb-4">:</span>
        <div className="flex flex-col items-center">
          <span>{format(timeLeft.s)}</span>
          <span className="text-[8px] text-white/20 uppercase">sec</span>
        </div>
      </div>
    </div>
  );
};

const MatchesScreen = ({ lang, onMatchClick }: { lang: Language, onMatchClick: (m: Match) => void }) => {
  const t = translations[lang];
  return (
    <div className="px-6 py-6 pb-24">
      <CountdownTimer lang={lang} />

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 no-scrollbar">
        {(lang === 'ar' ? ['الكل', 'الدوري', 'إفريقيا', 'الكأس'] : ['All', 'League', 'Africa', 'Cup']).map((cat, i) => (
          <button 
            key={cat} 
            className={cn(
              "px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors",
              i === 0 ? "bg-ahly-red text-white" : "bg-white/5 text-white/50 hover:bg-white/10"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <MatchCard match={MATCHES_DATA[0]} lang={lang} onClick={() => onMatchClick(MATCHES_DATA[0])} />
      <MatchCard match={MATCHES_DATA[1]} lang={lang} />

      <h3 className="text-lg font-black mt-8 mb-4 text-center text-ahly-red">{t.trainingSoon}</h3>
      <div className="ahly-card rounded-xl p-4 flex justify-between items-center group cursor-pointer hover:bg-white/5 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-ahly-red/20 flex items-center justify-center border border-ahly-red/30">
            <img src="https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Al_Ahly_SC_logo.svg/1200px-Al_Ahly_SC_logo.svg.png" className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-bold">{lang === 'ar' ? 'السبت، 26 مارس' : 'Saturday, March 26'}</h4>
            <p className="text-[10px] text-white/40">{lang === 'ar' ? 'الساعة 08:00 مساءً' : 'Time: 08:00 PM'}</p>
          </div>
        </div>
        <button className={cn("text-ahly-red transition-transform", lang === 'ar' ? "group-hover:-translate-x-1" : "group-hover:translate-x-1")}>
          <ChevronLeft size={20} className={cn(lang === 'ar' ? "rotate-180" : "")} />
        </button>
      </div>
    </div>
  );
};

const StatsScreen = ({ match, lang, onBack }: { match: Match, lang: Language, onBack: () => void }) => {
  const t = translations[lang];
  return (
    <motion.div 
      initial={{ opacity: 0, x: lang === 'ar' ? -100 : 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: lang === 'ar' ? 100 : -100 }}
      className="fixed inset-0 z-50 bg-ahly-black overflow-y-auto pb-24"
    >
      <header className="sticky top-0 z-40 ahly-header-gradient px-6 py-4 flex items-center gap-4 border-b border-white/10">
        <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-full">
          <ChevronLeft size={24} className={cn(lang === 'ar' ? "rotate-180" : "")} />
        </button>
        <h1 className="text-xl font-black">{t.stats}</h1>
        <div className="flex-1" />
        <img src="https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Al_Ahly_SC_logo.svg/1200px-Al_Ahly_SC_logo.svg.png" className="w-8 h-8" />
      </header>

      <div className="p-6">
        <div className="ahly-card rounded-2xl p-6 mb-8 flex items-center justify-between relative">
          <div className="flex flex-col items-center gap-2">
            <img src={match.homeTeam.logo} className="w-12 h-12" />
            <span className="text-[10px] font-bold">{match.homeTeam.name}</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-4">
              <span className="text-4xl font-black">{match.homeTeam.score}</span>
              <span className="text-2xl font-black text-white/20">-</span>
              <span className="text-4xl font-black">{match.awayTeam.score}</span>
            </div>
            <div className="bg-ahly-red px-3 py-1 rounded-full text-[10px] font-bold mt-2">35:22</div>
          </div>
          <div className="flex flex-col items-center gap-2">
            <img src={match.awayTeam.logo} className="w-12 h-12" />
            <span className="text-[10px] font-bold">{match.awayTeam.name}</span>
          </div>
        </div>

        <div className="ahly-card rounded-2xl p-6 space-y-6">
          <h3 className="text-center text-white/40 text-xs font-bold uppercase tracking-widest">{t.possession}</h3>
          {MATCH_STATS.map((stat) => (
            <div key={stat.label} className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold">
                <span>{stat.home}{stat.unit || ''}</span>
                <span className="text-white/60">{(t as any)[stat.label] || stat.label}</span>
                <span>{stat.away}{stat.unit || ''}</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden flex">
                <div className="h-full bg-ahly-gold" style={{ width: `${stat.home}%` }} />
                <div className="h-full bg-ahly-red" style={{ width: `${stat.away}%` }} />
              </div>
            </div>
          ))}
        </div>

        <h3 className="text-lg font-black mt-8 mb-4 text-center">{t.topPlayers}</h3>
        <div className="ahly-card rounded-2xl p-4 flex items-center gap-4">
          <img src={PLAYER_DATA[1].image} className="w-16 h-16 rounded-full border-2 border-ahly-gold" />
          <div className="flex-1">
            <h4 className="font-bold text-sm">{PLAYER_DATA[1].name}</h4>
            <p className="text-[10px] text-white/40">{PLAYER_DATA[1].position}</p>
          </div>
          <div className="bg-ahly-gold w-6 h-6 rounded flex items-center justify-center text-ahly-black font-bold text-xs">9</div>
        </div>
      </div>
    </motion.div>
  );
};

const PlayerProfile = ({ player, lang, onBack }: { player: Player, lang: Language, onBack: () => void }) => {
  const t = translations[lang];
  return (
    <motion.div 
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      className="fixed inset-0 z-[60] bg-ahly-black overflow-y-auto pb-24"
    >
      <div className="relative h-80">
        <img src={player.image} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ahly-black via-ahly-black/40 to-transparent" />
        <button 
          onClick={onBack}
          className="absolute top-6 right-6 p-2 bg-black/50 rounded-full backdrop-blur-md border border-white/10"
        >
          <ChevronLeft size={24} className={cn(lang === 'ar' ? "rotate-180" : "")} />
        </button>
        
        <div className="absolute bottom-6 left-6 right-6">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-ahly-red font-black text-4xl opacity-50">#{player.number}</span>
              <h2 className="text-3xl font-black text-white">{player.name}</h2>
              <p className="text-white/60 font-bold">{player.position} • {player.nationality}</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
              <img src="https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Al_Ahly_SC_logo.svg/1200px-Al_Ahly_SC_logo.svg.png" className="w-8 h-8" />
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="ahly-card rounded-2xl p-4 text-center">
            <span className="text-xl font-black text-ahly-red">{player.stats.matches}</span>
            <p className="text-[8px] text-white/40 uppercase font-bold">{lang === 'ar' ? 'مباراة' : 'Matches'}</p>
          </div>
          <div className="ahly-card rounded-2xl p-4 text-center">
            <span className="text-xl font-black text-ahly-red">{player.stats.goals}</span>
            <p className="text-[8px] text-white/40 uppercase font-bold">{lang === 'ar' ? 'هدف' : 'Goals'}</p>
          </div>
          <div className="ahly-card rounded-2xl p-4 text-center">
            <span className="text-xl font-black text-ahly-red">{player.stats.assists}</span>
            <p className="text-[8px] text-white/40 uppercase font-bold">{lang === 'ar' ? 'صناعة' : 'Assists'}</p>
          </div>
        </div>

        <div className="ahly-card rounded-2xl p-6">
          <h3 className="text-lg font-black mb-4 flex items-center gap-2">
            <BarChart3 size={20} className="text-ahly-red" />
            {lang === 'ar' ? 'إحصائيات الموسم' : 'Season Stats'}
          </h3>
          <div className="space-y-4">
            {[
              { label: lang === 'ar' ? 'دقائق اللعب' : 'Minutes Played', value: '2,450' },
              { label: lang === 'ar' ? 'دقة التمرير' : 'Pass Accuracy', value: '88%' },
              { label: lang === 'ar' ? 'البطاقات الصفراء' : 'Yellow Cards', value: '2' },
            ].map(stat => (
              <div key={stat.label} className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-xs text-white/60">{stat.label}</span>
                <span className="text-xs font-bold">{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const SquadScreen = ({ lang, onPlayerClick }: { lang: Language, onPlayerClick: (p: Player) => void }) => {
  const t = translations[lang];
  const [standings, setStandings] = useState<any>(null);

  useEffect(() => {
    const getStandings = async () => {
      const data = await fetchStandings();
      if (data) setStandings(data);
    };
    getStandings();
  }, []);

  return (
    <div className="px-6 py-6 pb-24">
      <div className="flex gap-4 mb-8">
        <div className="flex-1 ahly-card rounded-xl p-4 text-center">
          <span className="text-2xl font-black text-ahly-red">32</span>
          <p className="text-[10px] text-white/50 font-bold uppercase">{t.playersInSquad}</p>
        </div>
        <div className="flex-1 ahly-card rounded-xl p-4 text-center">
          <span className="text-2xl font-black text-ahly-gold">42</span>
          <p className="text-[10px] text-white/50 font-bold uppercase">{t.leagueTitles}</p>
        </div>
      </div>

      {standings && (
        <div className="ahly-card rounded-2xl p-6 mb-8 border border-white/5">
          <h3 className="text-sm font-black mb-4 flex items-center gap-2">
            <Trophy size={16} className="text-ahly-gold" />
            {lang === 'ar' ? 'ترتيب الفريق' : 'Team Standings'}
          </h3>
          <div className="space-y-3">
            {Object.entries(standings).map(([league, info]: [string, any]) => (
              <div key={league} className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-xs font-bold">{league}</span>
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] text-white/40">{lang === 'ar' ? 'المركز' : 'Pos'}</span>
                    <span className="text-xs font-black text-ahly-red">{info.position || info.rank || '-'}</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] text-white/40">{lang === 'ar' ? 'نقاط' : 'Pts'}</span>
                    <span className="text-xs font-black">{info.points || '-'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <h3 className="text-lg font-black mb-4 flex items-center gap-2">
        <span className="w-1.5 h-6 bg-ahly-red rounded-full" />
        {t.squadList}
      </h3>
      
      <div className="space-y-2">
        {PLAYER_DATA.map(player => (
          <div key={player.id} onClick={() => onPlayerClick(player)}>
            <PlayerCard player={player} lang={lang} />
          </div>
        ))}
      </div>
    </div>
  );
};

const MediaScreen = ({ lang }: { lang: Language }) => {
  const [filter, setFilter] = useState<'ALL' | 'VIDEO' | 'PHOTO'>('ALL');
  const filteredMedia = MEDIA_DATA.filter(item => filter === 'ALL' || item.type === filter);

  return (
    <div className="px-6 py-6 pb-24">
      <div className="flex gap-2 mb-6">
        {(['ALL', 'VIDEO', 'PHOTO'] as const).map((f) => (
          <button 
            key={f} 
            onClick={() => setFilter(f)}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-bold transition-colors",
              filter === f ? "bg-ahly-red text-white" : "bg-white/5 text-white/50 hover:bg-white/10"
            )}
          >
            {f === 'ALL' ? (lang === 'ar' ? 'الكل' : 'All') : f === 'VIDEO' ? (lang === 'ar' ? 'فيديو' : 'Video') : (lang === 'ar' ? 'صور' : 'Photos')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredMedia.map(item => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative group cursor-pointer"
          >
            <div className="aspect-video rounded-2xl overflow-hidden glass-card">
              <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {item.type === 'VIDEO' ? <PlayCircle size={48} className="text-white" /> : <Search size={48} className="text-white" />}
              </div>
              {item.duration && (
                <div className="absolute bottom-3 right-3 bg-black/80 px-2 py-1 rounded text-[10px] font-bold">
                  {item.duration}
                </div>
              )}
              {item.type === 'VIDEO' && (
                <div className="absolute top-3 left-3 bg-ahly-red p-1.5 rounded-full">
                  <PlayCircle size={14} />
                </div>
              )}
            </div>
            <div className="mt-3 flex justify-between items-start">
              <h4 className="font-bold text-sm leading-tight flex-1">{item.title}</h4>
              <button className="text-white/30 hover:text-white"><Share2 size={16} /></button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const NotificationsScreen = ({ lang, notifications }: { lang: Language, notifications: Notification[] }) => {
  const t = translations[lang];
  return (
    <div className="px-6 py-6 pb-24">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black">{t.notificationsTitle}</h2>
        <button className="text-white/40 text-[10px] font-bold">{t.clearAll}</button>
      </div>

      <div className="space-y-4">
        {notifications.map((notif, idx) => (
          <motion.div 
            key={notif.id + idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "ahly-card rounded-xl p-4 relative overflow-hidden",
              notif.type === 'GOAL' && "border-r-4 border-ahly-red"
            )}
          >
            <div className="flex justify-between items-start mb-2">
              <h4 className={cn("text-xs font-bold", notif.type === 'GOAL' && "text-ahly-red text-lg font-black")}>
                {notif.title}
              </h4>
              <img src="https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Al_Ahly_SC_logo.svg/1200px-Al_Ahly_SC_logo.svg.png" className="w-5 h-5" />
            </div>
            <p className="text-[10px] text-white/60">{notif.message}</p>
            <span className="text-[8px] text-white/20 mt-2 block">{notif.time}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lang, setLang] = useState<Language>('ar');
  const [notifications, setNotifications] = useState<Notification[]>(NOTIFICATIONS);
  const [goalToast, setGoalToast] = useState<Notification | null>(null);

  useEffect(() => {
    // Update document direction
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    // Socket.io connection
    const socket = io();
    
    socket.on('goal_notification', (data: Notification) => {
      setNotifications(prev => [data, ...prev]);
      setGoalToast(data);
      setTimeout(() => setGoalToast(null), 5000);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    // Simulate initial loading for premium feel
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const toggleLang = () => {
    setLang(prev => prev === 'ar' ? 'en' : 'ar');
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-ahly-black flex flex-col items-center justify-center z-[100]">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative"
        >
          <img 
            src="https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Al_Ahly_SC_logo.svg/1200px-Al_Ahly_SC_logo.svg.png" 
            alt="Al Ahly" 
            className="w-32 h-32 object-contain"
          />
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-4 border-2 border-dashed border-ahly-red/30 rounded-full"
          />
        </motion.div>
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-3xl font-black gold-text tracking-widest"
        >
          {lang === 'ar' ? 'نبض الأهلي' : 'AL AHLY PULSE'}
        </motion.h1>
        <div className="mt-4 flex gap-1">
          {[0, 1, 2].map(i => (
            <motion.div 
              key={i}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
              className="w-1.5 h-1.5 rounded-full bg-ahly-red"
            />
          ))}
        </div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (activeTab) {
      case 'home': return <HomeScreen lang={lang} />;
      case 'matches': return <MatchesScreen lang={lang} onMatchClick={setSelectedMatch} />;
      case 'squad': return <SquadScreen lang={lang} onPlayerClick={setSelectedPlayer} />;
      case 'media': return <MediaScreen lang={lang} />;
      case 'notifications': return <NotificationsScreen lang={lang} notifications={notifications} />;
      default: return <HomeScreen lang={lang} />;
    }
  };

  const getTitle = () => {
    const t = translations[lang];
    switch (activeTab) {
      case 'home': return t.appName;
      case 'matches': return t.matches;
      case 'squad': return t.squadList;
      case 'media': return t.media;
      case 'notifications': return t.notificationsTitle;
      default: return t.appName;
    }
  };

  return (
    <div className="min-h-screen bg-ahly-black text-white font-sans selection:bg-ahly-red/30 overflow-x-hidden">
      {/* Background Logo Watermark */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none z-0">
        <img 
          src="https://upload.wikimedia.org/wikipedia/en/thumb/a/af/Al_Ahly_SC_logo.svg/1200px-Al_Ahly_SC_logo.svg.png" 
          alt="" 
          className="w-[80vw] h-[80vw] object-contain"
        />
      </div>

      <div className="relative z-10 max-w-md mx-auto min-h-screen flex flex-col">
        <Header title={getTitle()} lang={lang} onToggleLang={toggleLang} />
        
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab + lang}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </main>

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} lang={lang} />
      </div>

      <AnimatePresence>
        {selectedMatch && (
          <StatsScreen match={selectedMatch} lang={lang} onBack={() => setSelectedMatch(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedPlayer && (
          <PlayerProfile player={selectedPlayer} lang={lang} onBack={() => setSelectedPlayer(null)} />
        )}
      </AnimatePresence>

      {/* Real-time Goal Toast */}
      <AnimatePresence>
        {goalToast && (
          <motion.div 
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 20, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-20 left-6 right-6 z-[100] ahly-card rounded-2xl p-4 border-2 border-ahly-red shadow-2xl shadow-ahly-red/20"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-ahly-red flex items-center justify-center shrink-0">
                <Trophy size={24} className="text-white" />
              </div>
              <div>
                <h4 className="text-lg font-black text-ahly-red">{goalToast.title}</h4>
                <p className="text-xs font-bold">{goalToast.message}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
