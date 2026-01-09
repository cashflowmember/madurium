
import React from 'react';
import { UPGRADES } from '../constants';
import { Upgrade } from '../types';

interface UpgradeListProps {
  madu: number;
  ownedUpgrades: Record<string, number>;
  onBuy: (upgradeId: string) => void;
}

export const UpgradeList: React.FC<UpgradeListProps> = ({ madu, ownedUpgrades, onBuy }) => {
  const calculateCost = (upgrade: Upgrade) => {
    const owned = ownedUpgrades[upgrade.id] || 0;
    return Math.floor(upgrade.baseCost * Math.pow(upgrade.multiplier, owned));
  };

  return (
    <div className="space-y-4 pb-32 animate-in fade-in slide-in-from-bottom-6 duration-500">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xs font-black text-purple-400 uppercase tracking-[0.2em]">Mercado de Madurium</h3>
        <span className="text-[10px] text-slate-500 font-bold italic">Mejora tu arsenal galáctico</span>
      </div>
      
      {UPGRADES.map((upgrade) => {
        const cost = calculateCost(upgrade);
        const canAfford = madu >= cost;
        const count = ownedUpgrades[upgrade.id] || 0;

        return (
          <button
            key={upgrade.id}
            disabled={!canAfford}
            onClick={() => onBuy(upgrade.id)}
            className={`
              w-full p-5 rounded-[2rem] flex items-center justify-between border transition-all duration-300
              ${canAfford 
                ? 'bg-slate-800/80 border-purple-500/20 hover:border-purple-400 hover:shadow-[0_10px_30px_rgba(168,85,247,0.1)] active:scale-[0.97]' 
                : 'bg-slate-900/50 border-white/5 opacity-50 grayscale cursor-not-allowed'
              }
            `}
          >
            <div className="text-left flex-1">
              <div className="flex items-center gap-3 mb-1">
                <span className="font-black text-white tracking-tight">{upgrade.name}</span>
                <span className="text-[10px] bg-purple-500 text-white px-2.5 py-0.5 rounded-full font-black shadow-lg shadow-purple-500/30">
                  NIVEL {count}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight font-medium max-w-[200px]">{upgrade.description}</p>
              <div className="flex gap-2 mt-2">
                 <span className="text-[10px] text-purple-300 font-black uppercase bg-purple-900/30 px-2 py-0.5 rounded-md border border-purple-500/10">
                   {upgrade.type === 'click' ? `+${upgrade.power} Por Click` : `+${upgrade.power} /Seg`}
                 </span>
              </div>
            </div>
            <div className="text-right ml-4">
              <div className="bg-slate-950/50 px-3 py-2 rounded-2xl border border-white/5 shadow-inner">
                <span className={`block text-xs font-black uppercase mb-0.5 ${canAfford ? 'text-slate-500' : 'text-rose-500/50'}`}>Coste</span>
                <span className={`font-black text-lg leading-none ${canAfford ? 'text-amber-400' : 'text-slate-600'}`}>
                  {cost.toLocaleString()}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
