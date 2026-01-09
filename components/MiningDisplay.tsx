
import React, { useState } from 'react';

interface MiningDisplayProps {
  onMine: () => void;
  madu: number;
  passiveRate: number;
  clickPower: number;
  planetName: string;
  isVerified: boolean;
}

export const MiningDisplay: React.FC<MiningDisplayProps> = ({ 
  onMine, 
  madu, 
  passiveRate, 
  clickPower, 
  planetName,
  isVerified 
}) => {
  const [isClicking, setIsClicking] = useState(false);

  const handleClick = () => {
    setIsClicking(true);
    onMine();
    setTimeout(() => setIsClicking(false), 100);
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-gradient-to-b from-slate-800/80 to-slate-900/90 rounded-[2.5rem] border border-purple-500/30 backdrop-blur-md shadow-[0_20px_50px_rgba(168,85,247,0.15)] relative overflow-hidden">
      {/* Decorative Lights */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50"></div>
      
      <div className="text-center mb-8 z-10">
        <h2 className="text-[10px] font-black tracking-[0.3em] text-purple-400 uppercase mb-1">Extrayendo en</h2>
        <h1 className="text-3xl font-black text-white drop-shadow-lg tracking-tight">{planetName}</h1>
      </div>

      <div className="relative mb-10 group z-10">
        {/* Glow effect */}
        <div className={`absolute inset-0 bg-purple-600 rounded-full blur-[60px] opacity-20 transition-all duration-300 ${isClicking ? 'scale-125 opacity-40' : 'scale-100'}`}></div>
        
        <div 
          onClick={handleClick}
          className={`
            cursor-pointer w-56 h-56 rounded-full bg-gradient-to-tr from-purple-700 via-purple-600 to-fuchsia-400 
            flex items-center justify-center shadow-[0_0_80px_rgba(168,85,247,0.3)]
            transition-all duration-75 active:scale-90 hover:scale-105 border-4 border-white/10
            ${isClicking ? 'brightness-125 ring-8 ring-purple-500/20' : ''}
          `}
        >
          <div className="w-48 h-48 rounded-full bg-slate-950 flex items-center justify-center overflow-hidden border border-white/5 relative">
             <div className="text-8xl select-none transform transition-transform group-hover:rotate-12">💎</div>
             {/* Sparkles */}
             <div className="absolute top-10 right-10 text-white opacity-40 animate-pulse font-black">✦</div>
             <div className="absolute bottom-12 left-10 text-white opacity-40 animate-pulse delay-700 font-black">✦</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full z-10">
        <div className="bg-slate-950/60 p-5 rounded-3xl border border-white/5 text-center shadow-inner">
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">$MADU ACUMULADO</p>
          <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-fuchsia-100">
            {Math.floor(madu).toLocaleString()}
          </p>
        </div>
        <div className="bg-slate-950/60 p-5 rounded-3xl border border-white/5 text-center shadow-inner">
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">PRODUCCIÓN / SEG</p>
          <p className="text-3xl font-black text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.2)]">
            +{passiveRate.toFixed(1)}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3 z-10">
        <span className="px-4 py-1.5 bg-purple-900/40 text-purple-200 text-[11px] rounded-2xl border border-purple-500/30 font-black uppercase tracking-wider">
          POTENCIA: {clickPower}
        </span>
        {isVerified && (
          <span className="px-4 py-1.5 bg-amber-900/40 text-amber-200 text-[11px] rounded-2xl border border-amber-500/30 font-black uppercase tracking-wider flex items-center gap-2">
            <span className="text-lg">👑</span> BONUS HUMANO x2
          </span>
        )}
      </div>
    </div>
  );
};
