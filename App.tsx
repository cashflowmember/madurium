
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MiningDisplay } from './components/MiningDisplay';
import { UpgradeList } from './components/UpgradeList';
import { GameState, Upgrade } from './types';
import { UPGRADES, WORLD_ID_BONUS } from './constants';
import { generatePlanetLore } from './services/geminiService';

declare const MiniKit: any;

const INITIAL_STATE: GameState = {
  madu: 0,
  totalMaduEarned: 0,
  clickLevel: 1,
  passiveRate: 0,
  ownedUpgrades: {},
  lastUpdate: Date.now(),
  isVerified: false,
  planetName: "Sector Primordial",
  planetDescription: "Buscando trazas de Madurium...",
  autoBuyEnabled: false,
  minMaduToKeep: 0
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem('madurium_miner_save');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...INITIAL_STATE, ...parsed };
    }
    return INITIAL_STATE;
  });

  const [hasEntered, setHasEntered] = useState(false);
  const [activeTab, setActiveTab] = useState<'mine' | 'shop'>('mine');
  const [isInitializing, setIsInitializing] = useState(true);
  
  const lastTick = useRef<number>(Date.now());

  useEffect(() => {
    const initApp = async () => {
      // Intentar instalar MiniKit
      if (typeof MiniKit !== 'undefined') {
        try {
          MiniKit.install();
          console.log("MiniKit instalado correctamente");
        } catch (e) {
          console.error("Error al instalar MiniKit", e);
        }
      }

      // Cargar Lore si es necesario
      if (gameState.planetName === "Sector Primordial") {
        const lore = await generatePlanetLore();
        setGameState(prev => ({ 
          ...prev, 
          planetName: lore.name, 
          planetDescription: lore.description 
        }));
      }
      
      setIsInitializing(false);
    };
    
    initApp();
  }, []);

  useEffect(() => {
    localStorage.setItem('madurium_miner_save', JSON.stringify(gameState));
  }, [gameState]);

  const calculateCost = (upgrade: Upgrade, ownedCount: number) => {
    return Math.floor(upgrade.baseCost * Math.pow(upgrade.multiplier, ownedCount));
  };

  const handleBuyUpgrade = useCallback((upgradeId: string) => {
    setGameState(prev => {
      const upgrade = UPGRADES.find(u => u.id === upgradeId);
      if (!upgrade) return prev;

      const currentOwned = prev.ownedUpgrades[upgradeId] || 0;
      const cost = calculateCost(upgrade, currentOwned);

      if (prev.madu >= cost) {
        const newOwned = { ...prev.ownedUpgrades, [upgradeId]: currentOwned + 1 };
        let newClickLevel = 1;
        let newPassiveRate = 0;
        
        UPGRADES.forEach(u => {
          const count = newOwned[u.id] || 0;
          if (u.type === 'click') {
            newClickLevel += u.power * count;
          } else {
            newPassiveRate += u.power * count;
          }
        });

        return {
          ...prev,
          madu: prev.madu - cost,
          ownedUpgrades: newOwned,
          clickLevel: newClickLevel,
          passiveRate: newPassiveRate
        };
      }
      return prev;
    });
  }, []);

  // Loop de juego
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const deltaTime = (now - lastTick.current) / 1000;
      lastTick.current = now;

      if (!hasEntered) return;

      setGameState(prev => {
        let nextState = { ...prev };
        
        if (prev.passiveRate > 0) {
          const multiplier = prev.isVerified ? WORLD_ID_BONUS : 1;
          const gain = prev.passiveRate * deltaTime * multiplier;
          nextState.madu += gain;
          nextState.totalMaduEarned += gain;
          nextState.lastUpdate = now;
        }

        if (prev.autoBuyEnabled) {
          const affordable = UPGRADES.map(u => ({
            upgrade: u,
            cost: calculateCost(u, prev.ownedUpgrades[u.id] || 0)
          }))
          .filter(item => nextState.madu - item.cost >= prev.minMaduToKeep)
          .sort((a, b) => a.cost - b.cost);

          if (affordable.length > 0) {
            const cheapest = affordable[0];
            const newOwned = { ...nextState.ownedUpgrades, [cheapest.upgrade.id]: (nextState.ownedUpgrades[cheapest.upgrade.id] || 0) + 1 };
            let newClickLevel = 1;
            let newPassiveRate = 0;
            
            UPGRADES.forEach(u => {
              const count = newOwned[u.id] || 0;
              if (u.type === 'click') {
                newClickLevel += u.power * count;
              } else {
                newPassiveRate += u.power * count;
              }
            });

            nextState = {
              ...nextState,
              madu: nextState.madu - cheapest.cost,
              ownedUpgrades: newOwned,
              clickLevel: newClickLevel,
              passiveRate: newPassiveRate
            };
          }
        }
        return nextState;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [hasEntered]);

  const handleMine = useCallback(() => {
    const multiplier = gameState.isVerified ? WORLD_ID_BONUS : 1;
    const gain = gameState.clickLevel * multiplier;
    setGameState(prev => ({
      ...prev,
      madu: prev.madu + gain,
      totalMaduEarned: prev.totalMaduEarned + gain
    }));
  }, [gameState.clickLevel, gameState.isVerified]);

  const handleConnectWorldID = async () => {
    if (typeof MiniKit === 'undefined') {
        // Modo demo para navegadores normales
        setGameState(prev => ({ ...prev, isVerified: true }));
        setHasEntered(true);
        return;
    }

    try {
      const result = await MiniKit.commands.verify({
        action: 'human_madu_bonus',
        signal: 'madu_user_01',
      });

      if (result) {
        setGameState(prev => ({ ...prev, isVerified: true }));
        setHasEntered(true);
      }
    } catch (err) {
      console.error("Verification failed", err);
      // Permitir entrar incluso si falla (opcional, para UX)
      setHasEntered(true);
    }
  };

  const handleGuestMode = () => {
    setHasEntered(true);
  };

  // Pantalla de carga inicial
  if (isInitializing) {
    return (
      <div className="h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-purple-400 font-black tracking-widest uppercase text-xs">Inicializando Protocolo...</p>
      </div>
    );
  }

  // Pantalla de Inicio / Conexión (Estilo Worldcoin Template)
  if (!hasEntered) {
    return (
      <div className="h-screen bg-slate-950 flex flex-col p-8 overflow-hidden relative">
        {/* Decoración Espacial */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.15),transparent_70%)]"></div>
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-amber-600/10 rounded-full blur-3xl"></div>

        <div className="relative z-10 flex-1 flex flex-col justify-center items-center text-center">
          <div className="mb-12 animate-in zoom-in-50 duration-700">
            <div className="w-40 h-40 bg-slate-900 rounded-[3rem] border-4 border-purple-500/30 flex items-center justify-center shadow-[0_0_50px_rgba(168,85,247,0.3)] mx-auto relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-transparent"></div>
               <span className="text-7xl group-hover:scale-110 transition-transform">🔮</span>
            </div>
            <h1 className="mt-8 text-4xl font-black tracking-tighter text-white">
              MADURIUM <span className="text-purple-500">MINER</span>
            </h1>
            <p className="mt-3 text-slate-400 font-medium max-w-[240px] mx-auto text-sm leading-relaxed">
              La mayor red de minería intergaláctica impulsada por <span className="text-white font-bold">World ID</span>.
            </p>
          </div>

          <div className="w-full max-w-xs space-y-4">
            <button 
              onClick={handleConnectWorldID}
              className="group relative w-full py-5 bg-white text-black font-black rounded-2xl transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(255,255,255,0.1)] overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/10 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity animate-pulse"></div>
              <span className="text-lg">Connect World ID</span>
              <span className="text-xl">🌍</span>
            </button>

            <button 
              onClick={handleGuestMode}
              className="w-full py-4 bg-slate-900/50 border border-white/10 text-slate-400 font-bold rounded-2xl hover:bg-slate-900 hover:text-white transition-all text-xs uppercase tracking-widest"
            >
              Continuar como Invitado
            </button>
            
            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest pt-4">
              Verifica para duplicar tu producción <span className="text-purple-500">Permanente</span>
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-auto text-center pb-4">
          <p className="text-[10px] text-slate-500 font-black tracking-widest opacity-50">MADURIUM EMPIRE © 2025</p>
        </div>
      </div>
    );
  }

  // Interfaz de Juego
  return (
    <div className="max-w-md mx-auto h-screen flex flex-col p-4 select-none bg-slate-950 text-white font-sans overflow-hidden">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -right-20 w-80 h-80 bg-purple-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-1/4 -left-20 w-80 h-80 bg-amber-600/10 rounded-full blur-[100px]"></div>
      </div>

      <header className="flex flex-col items-center mb-8 px-2 z-10">
        <div className="w-full flex justify-between items-center mb-4">
           {gameState.isVerified ? (
              <div className="px-4 py-1.5 bg-amber-600/20 text-amber-400 rounded-full text-[10px] font-black uppercase border border-amber-500/30 flex items-center gap-2">
                <span className="animate-pulse">●</span> HUMANO VERIFICADO
              </div>
           ) : (
              <button 
                onClick={() => setHasEntered(false)} // Volver al inicio
                className="px-4 py-1.5 bg-slate-800 text-slate-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5"
              >
                SIN VERIFICAR 🤖
              </button>
           )}
           <div className="text-right">
              <span className="block text-[10px] text-slate-500 font-black uppercase leading-none mb-1">Status</span>
              <span className="text-xs font-black text-purple-400">OPERATIVO</span>
           </div>
        </div>

        <div className="text-center">
            <h1 className="text-xl font-black tracking-tighter text-white">IDLE MINER <span className="text-purple-500 italic">MADURIUM</span></h1>
            <p className="text-[10px] text-amber-500 font-black tracking-[0.4em] uppercase opacity-80 mt-1">$MADU EMPIRE</p>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto hide-scrollbar z-10 px-1">
        {activeTab === 'mine' ? (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <MiningDisplay 
              onMine={handleMine}
              madu={gameState.madu}
              passiveRate={gameState.passiveRate}
              clickPower={gameState.clickLevel}
              planetName={gameState.planetName}
              isVerified={gameState.isVerified}
            />
            
            <div className="mt-8 bg-slate-900/50 p-6 rounded-[2rem] border border-white/5 backdrop-blur-sm">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Registro de Operaciones</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[11px] border-b border-white/5 pb-2">
                  <span className="text-slate-400 font-medium">Ubicación Actual</span>
                  <span className="text-white font-bold tracking-tight">{gameState.planetName}</span>
                </div>
                <div className="flex justify-between items-center text-[11px] border-b border-white/5 pb-2">
                  <span className="text-slate-400 font-medium">Madurium Total</span>
                  <span className="text-purple-400 font-black">{Math.floor(gameState.totalMaduEarned).toLocaleString()} $MADU</span>
                </div>
                <p className="text-[10px] text-slate-500 italic text-center pt-2">"{gameState.planetDescription}"</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-slate-900/80 border border-purple-500/30 rounded-[2rem] p-6 backdrop-blur-md shadow-xl">
               <div className="flex items-center justify-between mb-4">
                 <div>
                   <h3 className="text-sm font-black text-purple-400 uppercase tracking-widest">Auto-Miner v1.0</h3>
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Automatización de compras</p>
                 </div>
                 <button 
                  onClick={() => setGameState(p => ({...p, autoBuyEnabled: !p.autoBuyEnabled}))}
                  className={`w-14 h-8 rounded-full p-1 transition-all duration-300 ${gameState.autoBuyEnabled ? 'bg-purple-500' : 'bg-slate-700'}`}
                 >
                   <div className={`w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${gameState.autoBuyEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                 </button>
               </div>
               
               <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Reserva de $MADU</label>
                    <span className="text-xs font-black text-amber-400">{gameState.minMaduToKeep.toLocaleString()}</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max={Math.max(10000, gameState.madu * 1.5)} 
                    step="100"
                    value={gameState.minMaduToKeep}
                    onChange={(e) => setGameState(p => ({...p, minMaduToKeep: parseInt(e.target.value)}))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
               </div>
            </div>

            <UpgradeList 
              madu={gameState.madu}
              ownedUpgrades={gameState.ownedUpgrades}
              onBuy={handleBuyUpgrade}
            />
          </div>
        )}
      </main>

      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-slate-900/90 backdrop-blur-xl border border-white/5 p-2 rounded-[2.5rem] flex gap-2 shadow-2xl z-20">
        <button 
          onClick={() => setActiveTab('mine')}
          className={`flex-1 py-4 rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'mine' ? 'bg-gradient-to-tr from-purple-700 to-purple-500 text-white shadow-lg shadow-purple-600/30' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <span>⛏️</span> MINAR
        </button>
        <button 
          onClick={() => setActiveTab('shop')}
          className={`flex-1 py-4 rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'shop' ? 'bg-gradient-to-tr from-purple-700 to-purple-500 text-white shadow-lg shadow-purple-600/30' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <span>🏬</span> MEJORAS
        </button>
      </nav>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: white;
          box-shadow: 0 0 10px rgba(168,85,247,0.5);
          cursor: pointer;
          margin-top: -6px;
        }
      `}</style>
    </div>
  );
};

export default App;
