
import React, { useState, useEffect } from 'react';
import {
  Camera,
  ShieldAlert,
  Navigation,
  Map as MapIcon,
  Plus,
  CheckCircle2,
  ChevronRight,
  AlertTriangle,
  Zap,
  User,
  Settings,
  Car,
  Mic,
  Volume2,
  X,
  Eye
} from 'lucide-react';
import { ReportCategory, AppState } from './types';
import { getRoadInsights } from './services/geminiService';

// --- Sub-components ---

const MapMock: React.FC<{ isAuto?: boolean }> = ({ isAuto }) => (
  <div className={`absolute inset-0 bg-neutral-950 ${isAuto ? 'opacity-20' : 'opacity-40'} overflow-hidden pointer-events-none`}>
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#1a1a00" strokeWidth="1"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
      <path d="M 0 400 Q 400 350 800 450 T 1600 400" fill="none" stroke="#eab308" strokeWidth="40" strokeLinecap="round" className="opacity-10" />
      <circle cx="350" cy="380" r="12" fill="#eab308" className="pulse-warn" />
      <circle cx="850" cy="410" r="12" fill="#ef4444" className="pulse-danger" />
    </svg>
  </div>
);

const Speedometer: React.FC<{ size?: 'sm' | 'lg' }> = ({ size = 'lg' }) => {
  const [speed, setSpeed] = useState(97);
  useEffect(() => {
    const interval = setInterval(() => {
      setSpeed(prev => Math.max(60, Math.min(140, prev + (Math.random() > 0.5 ? 1 : -1))));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`relative z-10 flex flex-col items-center justify-center ${size === 'lg' ? 'p-8' : 'p-2'}`}>
      <div className="relative flex items-center justify-center">
         <div className={`${size === 'lg' ? 'text-8xl' : 'text-6xl'} font-black tracking-tighter text-white transition-all`}>
          {speed}
        </div>
        <div className={`absolute ${size === 'lg' ? '-bottom-4' : '-bottom-2'} bg-yellow-400 text-black px-3 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase`}>
          KM/U
        </div>
      </div>
    </div>
  );
};

// --- Goeroe Eye Icon ---
const GoeroeEye: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`relative ${className || ''}`}>
    <Eye size={20} className="text-yellow-400" />
  </div>
);

// --- Android Auto Layout ---

const AndroidAutoView: React.FC<{ onExit: () => void, onReport: (c: ReportCategory) => void, insight: string }> = ({ onExit, onReport, insight }) => {
  return (
    <div className="flex h-screen w-full bg-black text-white animate-in fade-in duration-500">
      <aside className="w-24 bg-neutral-950 border-r border-yellow-400/10 flex flex-col items-center py-8 gap-10">
        <div className="text-yellow-400">
          <Car size={32} strokeWidth={2.5} />
        </div>
        <nav className="flex flex-col gap-8 text-white/40">
          <button className="text-yellow-400"><MapIcon size={32} /></button>
          <button onClick={() => onReport(ReportCategory.MOBILE_SPEED)}><Camera size={32} /></button>
          <button className="hover:text-white"><Settings size={32} /></button>
        </nav>
        <button
          onClick={onExit}
          className="mt-auto p-3 bg-white/5 rounded-2xl text-white/40 hover:text-white"
        >
          <X size={24} />
        </button>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <MapMock isAuto />

        <div className="relative z-10 flex justify-between p-6 items-start">
           <div className="bg-black/70 backdrop-blur-xl border border-yellow-400/20 rounded-3xl p-6 flex items-center gap-6 shadow-2xl">
              <Speedometer size="sm" />
              <div className="h-12 w-px bg-yellow-400/20" />
              <div>
                <span className="block text-[10px] text-white/40 font-bold uppercase tracking-widest mb-1">Limiet</span>
                <div className="w-12 h-12 rounded-full border-4 border-red-500 flex items-center justify-center bg-white">
                  <span className="text-black font-black text-xl">100</span>
                </div>
              </div>
           </div>

           <div className="bg-yellow-400 p-6 rounded-full goeroe-glow active:scale-90 transition-transform cursor-pointer">
              <Mic size={40} className="text-black" />
           </div>
        </div>

        <div className="mt-auto p-6 relative z-10">
          <div className="bg-neutral-950/90 backdrop-blur-2xl border-l-8 border-yellow-400 rounded-r-3xl p-6 shadow-2xl animate-in slide-in-from-left duration-700">
            <div className="flex items-center gap-4">
              <Volume2 className="text-yellow-400" size={32} />
              <p className="text-2xl font-bold tracking-tight text-white/90">
                "{insight}"
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

// --- Main App ---

const App: React.FC = () => {
  const [view, setView] = useState<AppState>('HOME');
  const [insight, setInsight] = useState<string>("De goeroe ziet alles. Rij bewust.");
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | null>(null);

  useEffect(() => {
    const fetchInsight = async () => {
      const text = await getRoadInsights(14);
      setInsight(text);
    };
    fetchInsight();
  }, []);

  const handleReportClick = (cat: ReportCategory) => {
    setSelectedCategory(cat);
    setView('REPORT_CONFIRM');
  };

  const finalizeReport = () => {
    setView('SUCCESS');
    setSelectedCategory(null);
  };

  const categories = [
    { id: ReportCategory.MOBILE_SPEED, icon: Camera, color: 'bg-red-500' },
    { id: ReportCategory.FIXED_SPEED, icon: Zap, color: 'bg-orange-500' },
    { id: ReportCategory.POLICE_CHECK, icon: ShieldAlert, color: 'bg-blue-500' },
    { id: ReportCategory.OBSTACLE, icon: AlertTriangle, color: 'bg-yellow-400' },
  ];

  if (view === 'AUTO') {
    return (
      <AndroidAutoView
        onExit={() => setView('HOME')}
        onReport={handleReportClick}
        insight={insight}
      />
    );
  }

  return (
    <div className="relative h-screen w-full gradient-bg flex flex-col overflow-hidden select-none">
      <MapMock />

      {/* Header */}
      <header className="relative z-10 pt-12 px-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white uppercase flex items-center gap-2">
            <span className="text-yellow-400">Flits</span>Goeroe
            <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
          </h1>
          <p className="text-xs text-white/40 font-bold uppercase tracking-widest">A10 Amsterdam Noord</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setView('AUTO')}
            className="p-2 bg-white/5 rounded-full border border-yellow-400/20 text-white/70 hover:bg-yellow-400/20 hover:text-yellow-400 transition-colors"
          >
            <Car size={20} />
          </button>
          <div className="p-2 bg-white/5 rounded-full border border-yellow-400/20">
            <User size={20} className="text-white/70" />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        {view === 'HOME' && (
          <div className="flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Speedometer />

            {/* Active alerts strip */}
            <div className="mx-6 flex gap-3 mb-4">
              <div className="flex-1 bg-red-500/10 border border-red-500/20 rounded-2xl px-4 py-3 flex items-center gap-3">
                <Camera size={18} className="text-red-400" />
                <div>
                  <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest block">Flitser</span>
                  <span className="text-sm font-bold text-white">2.4 km</span>
                </div>
              </div>
              <div className="flex-1 bg-yellow-400/10 border border-yellow-400/20 rounded-2xl px-4 py-3 flex items-center gap-3">
                <AlertTriangle size={18} className="text-yellow-400" />
                <div>
                  <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest block">Meldingen</span>
                  <span className="text-sm font-bold text-white">14 actief</span>
                </div>
              </div>
            </div>

            <div className="mx-6 p-4 bg-yellow-400/5 backdrop-blur-lg border border-yellow-400/15 rounded-3xl mt-auto mb-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-yellow-400/20 flex items-center justify-center">
                  <Eye size={16} className="text-yellow-400" />
                </div>
                <p className="text-sm font-medium leading-tight text-white/90">
                  "{insight}"
                </p>
              </div>
            </div>
          </div>
        )}

        {view === 'REPORT_SELECT' && (
          <div className="flex-1 flex flex-col p-6 animate-in fade-in slide-in-from-bottom-8 duration-300">
            <div className="mb-8">
              <button onClick={() => setView('HOME')} className="text-white/40 mb-4 font-bold flex items-center gap-1 uppercase tracking-widest text-xs">
                <ChevronRight className="rotate-180" size={14} /> Terug
              </button>
              <h2 className="text-4xl font-black uppercase tracking-tight leading-none">Wat zie je?</h2>
            </div>
            <div className="grid grid-cols-2 gap-4 flex-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleReportClick(cat.id)}
                  className="bg-white/5 border border-white/10 rounded-[32px] p-6 flex flex-col items-center justify-center gap-4 active:scale-95 transition-transform hover:border-yellow-400/30"
                >
                  <div className={`${cat.color} p-4 rounded-full shadow-xl text-black`}>
                    <cat.icon size={32} strokeWidth={2.5} />
                  </div>
                  <span className="text-sm font-bold uppercase tracking-wide text-center leading-tight">{cat.id}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {view === 'REPORT_CONFIRM' && (
          <div className="flex-1 flex flex-col p-6 items-center justify-center text-center animate-in fade-in zoom-in-95 duration-300">
             <div className="bg-white/5 border border-yellow-400/15 rounded-[40px] p-10 w-full max-w-sm backdrop-blur-2xl">
                <div className="mb-6 mx-auto w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center goeroe-glow">
                  {(() => {
                    const Icon = categories.find(c => c.id === selectedCategory)?.icon || ShieldAlert;
                    return <Icon size={48} className="text-black" strokeWidth={2.5} />;
                  })()}
                </div>
                <h3 className="text-2xl font-black mb-2 uppercase tracking-tight">{selectedCategory}</h3>
                <p className="text-white/50 mb-8 font-medium">Melding op huidige locatie bevestigen?</p>
                <div className="space-y-3">
                  <button onClick={finalizeReport} className="w-full bg-yellow-400 text-black font-black py-4 rounded-2xl uppercase tracking-tight text-xl active:scale-95 transition-transform">
                    Bevestig
                  </button>
                  <button onClick={() => setView('HOME')} className="w-full bg-white/10 text-white font-bold py-4 rounded-2xl uppercase tracking-widest text-xs active:scale-95 transition-transform">
                    Annuleren
                  </button>
                </div>
             </div>
          </div>
        )}
      </main>

      {view === 'HOME' && (
        <div className="px-6 pb-12 pt-4 relative z-20">
          <button onClick={() => setView('REPORT_SELECT')} className="w-full bg-yellow-400 text-black h-20 rounded-[32px] goeroe-glow flex items-center justify-center gap-3 active:scale-95 transition-all">
            <Plus size={32} strokeWidth={4} />
            <span className="text-2xl font-black tracking-tight uppercase">MELDEN</span>
          </button>
        </div>
      )}

      {view === 'SUCCESS' && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 backdrop-blur-xl animate-in fade-in zoom-in duration-300">
           <div className="goeroe-glow bg-yellow-400 rounded-full p-6 mb-6">
             <CheckCircle2 size={64} className="text-black" />
           </div>
           <h2 className="text-3xl font-black mb-2 uppercase tracking-tight">Gemeld!</h2>
           <p className="text-white/60 text-lg font-medium">De goeroe is je dankbaar.</p>
           <button onClick={() => setView('HOME')} className="mt-8 text-yellow-400 font-bold uppercase tracking-widest text-sm underline">Sluiten</button>
        </div>
      )}

      {view === 'HOME' && (
        <nav className="relative z-10 px-10 pb-8 flex justify-between items-center text-white/30">
           <div className="flex flex-col items-center gap-1 text-yellow-400"><Navigation size={22} /><span className="text-[10px] font-bold uppercase tracking-widest">Dashboard</span></div>
           <div className="flex flex-col items-center gap-1"><MapIcon size={22} /><span className="text-[10px] font-bold uppercase tracking-widest">Kaart</span></div>
           <div className="flex flex-col items-center gap-1"><Settings size={22} /><span className="text-[10px] font-bold uppercase tracking-widest">Opties</span></div>
        </nav>
      )}
    </div>
  );
};

export default App;
