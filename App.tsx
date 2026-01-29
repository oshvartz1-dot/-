
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Zone, ZoneType, Question, GameState, Reward, Rarity } from './types';
import { ZONES, REWARDS, NEWTON_IMAGE } from './constants';
import { getGeminiHintStream, getGreeting } from './services/geminiService';
import { soundManager } from './components/SoundManager';

declare var confetti: any;

const App: React.FC = () => {
  const [state, setState] = useState<GameState>({
    currentZone: null,
    progress: 0,
    rewards: JSON.parse(localStorage.getItem('rewards') || '[]'),
    equippedHat: localStorage.getItem('equippedHat') || null,
    isInventoryOpen: false,
    level: parseInt(localStorage.getItem('level') || '1'),
    streak: 0,
  });

  const [question, setQuestion] = useState<Question | null>(null);
  const [userInput, setUserInput] = useState('');
  const [bubbleText, setBubbleText] = useState('');
  const [isNewtonHappy, setIsNewtonHappy] = useState(false);
  const [isNewtonSad, setIsNewtonSad] = useState(false);
  const [isLoadingHint, setIsLoadingHint] = useState(false);
  const [newReward, setNewReward] = useState<Reward | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  // פלטת צבעי פסטל רכים שמשתנים בצורה חלקה לפי שלב
  const getLevelTheme = () => {
    const themes = [
      { gradient: 'from-blue-50 to-indigo-100', accent: 'indigo-500' },
      { gradient: 'from-rose-50 to-pink-100', accent: 'rose-500' },
      { gradient: 'from-purple-50 to-violet-100', accent: 'purple-500' },
      { gradient: 'from-emerald-50 to-teal-100', accent: 'emerald-500' },
      { gradient: 'from-amber-50 to-orange-100', accent: 'orange-500' }
    ];
    return themes[(state.level - 1) % themes.length];
  };

  const currentTheme = getLevelTheme();

  useEffect(() => {
    localStorage.setItem('rewards', JSON.stringify(state.rewards));
    localStorage.setItem('equippedHat', state.equippedHat || '');
    localStorage.setItem('level', state.level.toString());
  }, [state.rewards, state.equippedHat, state.level]);

  useEffect(() => {
    getGreeting().then(setBubbleText);
  }, []);

  useEffect(() => {
    if (question) {
      const timer = setTimeout(() => inputRef.current?.focus(), 150);
      return () => clearTimeout(timer);
    }
  }, [question]);

  const triggerVictoryConfetti = (rarity: Rarity) => {
    const end = Date.now() + (rarity === 'legendary' ? 4000 : 2000);
    (function frame() {
      confetti({ particleCount: 15, angle: 60, spread: 55, origin: { x: 0, y: 0.6 } });
      confetti({ particleCount: 15, angle: 120, spread: 55, origin: { x: 1, y: 0.6 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    }());
  };

  const generateQuestion = useCallback((zone: Zone) => {
    const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
    let a, b, ans, op;
    const difficultyMult = Math.min(state.level, 15);

    switch (zone.id) {
      case ZoneType.ADDITION: a = rand(5, 20 + difficultyMult * 3); b = rand(5, 20 + difficultyMult * 3); ans = a + b; op = '+'; break;
      case ZoneType.SUBTRACTION: a = rand(20, 50 + difficultyMult * 5); b = rand(1, a - 5); ans = a - b; op = '-'; break;
      case ZoneType.MULTIPLICATION: a = rand(2, 10); b = rand(2, 10); ans = a * b; op = '×'; break;
      case ZoneType.DIVISION: b = rand(2, 9); ans = rand(2, 9); a = b * ans; op = '÷'; break;
      default: a = 1; b = 1; ans = 2; op = '+';
    }

    setQuestion({ text: `${a} ${op} ${b}`, answer: ans, a, b, operator: op });
    setUserInput('');
  }, [state.level]);

  const handleCheck = async () => {
    const val = parseInt(userInput);
    if (isNaN(val) || !question) return;

    if (val === question.answer) {
      soundManager.playSuccess();
      setIsNewtonHappy(true);
      const newStreak = state.streak + 1;
      const newProgress = state.progress + 25;
      
      if (newProgress >= 100) {
        setState(p => ({ ...p, progress: 0, level: p.level + 1, streak: newStreak }));
        unlockReward();
      } else {
        setState(p => ({ ...p, progress: newProgress, streak: newStreak }));
        setBubbleText(newStreak >= 5 ? `מדהים! רצף של ${newStreak} תשובות! 💎` : 'נכון מאוד! אתה תותח! ⭐');
        confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
      }

      setTimeout(() => {
        setIsNewtonHappy(false);
        if (state.currentZone) generateQuestion(state.currentZone);
      }, 800);
    } else {
      soundManager.playError();
      setIsNewtonSad(true);
      setState(p => ({ ...p, streak: 0 }));
      setBubbleText('לא נורא, נסה שוב! אני כאן איתך. 🐾');
      setTimeout(() => setIsNewtonSad(false), 500);
    }
  };

  const unlockReward = () => {
    const locked = REWARDS.filter(r => !state.rewards.includes(r.id));
    if (locked.length > 0) {
      const reward = locked[Math.floor(Math.random() * locked.length)];
      setNewReward(reward);
      setState(p => ({ ...p, rewards: [...p.rewards, reward.id] }));
      triggerVictoryConfetti(reward.rarity);
    }
  };

  const getHint = async () => {
    if (!question || !state.currentZone) return;
    setIsLoadingHint(true);
    soundManager.playMeow();
    setBubbleText('בוא נחשוב ביחד... 🐱');
    await getGeminiHintStream(question, state.currentZone.id, setBubbleText);
    setIsLoadingHint(false);
  };

  const equippedReward = REWARDS.find(r => r.id === state.equippedHat);

  return (
    <div className={`relative w-full h-screen flex flex-col select-none overflow-hidden text-right transition-all duration-1000 bg-gradient-to-b ${currentTheme.gradient}`} dir="rtl">
      
      {/* HEADER - RESPONSIVE HEIGHT */}
      <header className="flex-shrink-0 w-full h-[10vh] px-[5vw] flex justify-between items-center z-[100] relative bg-white/30 backdrop-blur-xl border-b border-white/40 shadow-sm">
        <div className="flex gap-3">
          <button onClick={() => setState(p => ({ ...p, currentZone: null }))} className="glass-panel juicy-button w-[8vh] h-[8vh] max-w-[60px] max-h-[60px] rounded-xl flex items-center justify-center text-2xl">🏠</button>
          <button onClick={() => setState(p => ({ ...p, isInventoryOpen: true }))} className="glass-panel juicy-button w-[8vh] h-[8vh] max-w-[60px] max-h-[60px] rounded-xl flex items-center justify-center text-2xl relative">
            🎒
            {state.rewards.length > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border border-white">{state.rewards.length}</span>}
          </button>
        </div>

        <div className="flex flex-col items-end">
          <div className="flex items-center gap-2">
            {state.streak >= 3 && <span className="bg-orange-400 text-white px-2 py-0.5 rounded-full font-bold text-[10px] animate-pulse">🔥 {state.streak}</span>}
            <div className="text-slate-800 font-black text-[3vh]">שלב {state.level}</div>
          </div>
          {state.currentZone && (
            <div className="w-[15vw] h-2 bg-slate-300/30 rounded-full mt-1 overflow-hidden">
              <div className={`h-full bg-${currentTheme.accent} transition-all duration-1000`} style={{ width: `${state.progress}%` }} />
            </div>
          )}
        </div>
      </header>

      {/* MAIN GAME AREA - FITS ANY SCREEN */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 z-10 overflow-hidden">
        {!state.currentZone ? (
          <div className="grid grid-cols-2 gap-[3vmin] w-full max-w-4xl max-h-[70vh]">
            {ZONES.map(zone => (
              <button 
                key={zone.id} 
                onClick={() => { setState(p => ({ ...p, currentZone: zone })); generateQuestion(zone); }} 
                className={`juicy-button group p-[4vmin] rounded-[3vmin] bg-gradient-to-br ${zone.bgGradient} text-white shadow-lg flex flex-col items-center gap-4 border-t-2 border-white/30 hover:scale-[1.03] transition-all`}
              >
                <div className="text-[10vmin] drop-shadow-md group-hover:rotate-6 transition-transform">{zone.icon}</div>
                <span className="text-[4vmin] font-black">{zone.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="w-full max-w-2xl flex flex-col items-center gap-[4vh] animate-in fade-in zoom-in-95 duration-500">
            {/* EXERCISE PANEL - ADAPTIVE SIZES */}
            <div className="glass-panel p-[5vh] rounded-[4vmin] w-full flex flex-col items-center gap-[4vh] shadow-xl border-white bg-white/90">
              
              <div className="text-[clamp(60px,12vh,160px)] font-black text-slate-900 ltr leading-none select-none text-center drop-shadow-sm">
                {question?.text}
              </div>

              <div className="w-full max-w-[300px]">
                <input 
                  ref={inputRef} 
                  type="number" 
                  inputMode="numeric" 
                  value={userInput} 
                  onChange={e => setUserInput(e.target.value)} 
                  onKeyDown={e => e.key === 'Enter' && handleCheck()} 
                  placeholder="?" 
                  className="w-full h-[12vh] bg-white border-4 border-slate-100 rounded-3xl text-center text-[8vh] font-black text-indigo-600 shadow-inner focus:border-indigo-400 transition-all outline-none" 
                />
              </div>

              <div className="flex gap-4 w-full max-w-[400px]">
                <button onClick={handleCheck} className="juicy-button flex-[3] py-[2vh] bg-indigo-500 text-white font-black text-[3vh] rounded-2xl shadow-[0_6px_0_0_#3f37c9] border-t border-white/20">בדיקה!</button>
                <button onClick={getHint} disabled={isLoadingHint} className="juicy-button flex-1 bg-amber-400 text-[4vh] rounded-2xl shadow-[0_6px_0_0_#d97706] flex items-center justify-center border-t border-white/20">
                  {isLoadingHint ? '⏳' : '💡'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER - FIXED PROPORTION (25% OF SCREEN) */}
      <footer className="flex-shrink-0 w-full h-[25vh] flex items-end justify-center px-[5vw] pb-[2vh] z-50 pointer-events-none">
        <div className="w-full max-w-5xl flex items-end justify-end gap-[3vw]">
          
          {/* BUBBLE - ADAPTIVE SIZE */}
          <div className="glass-panel p-[2.5vh] rounded-[2.5vmin] shadow-lg pointer-events-auto flex-1 max-w-[40vw] relative mb-[4vh] border-white bg-white/95 border-2">
            <div className="text-[clamp(16px,2.2vh,28px)] font-black text-slate-800 leading-tight text-right h-[8vh] overflow-y-auto scrollbar-hide">
              {bubbleText || 'היי! בוא נלמד חשבון!'}
            </div>
            <div className="absolute -bottom-3 right-10 w-6 h-6 rotate-45 bg-white border-b-2 border-r-2 border-white" />
          </div>

          {/* NEWTON AVATAR - RELATIVE TO SCREEN HEIGHT */}
          <div className={`relative w-[22vh] h-[22vh] float-anim pointer-events-auto origin-bottom transition-all shrink-0 ${isNewtonHappy ? 'scale-110' : ''} ${isNewtonSad ? 'animate-[shake_0.5s]' : ''}`}>
            {equippedReward && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[60%] text-[10vh] drop-shadow-xl z-20">
                {equippedReward.icon}
              </div>
            )}
            <img 
              src={NEWTON_IMAGE} 
              alt="Newton" 
              className="w-full h-full object-cover rounded-[4vmin] shadow-2xl border-4 border-white cursor-pointer bg-slate-900" 
              onClick={() => { soundManager.playMeow(); setBubbleText("מיאווו! אני אוהב לפתור תרגילים! 🐈‍⬛"); }} 
            />
          </div>
        </div>
      </footer>

      {/* MODALS - FIXED SCALING TO 80% OF SCREEN */}
      {state.isInventoryOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[300] flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-white w-full max-w-3xl h-[80vh] rounded-[3vmin] shadow-2xl flex flex-col overflow-hidden border-4 border-white">
            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-3xl font-black text-slate-900 italic">האוסף שלי 🎒</h2>
              <button onClick={() => setState(p => ({ ...p, isInventoryOpen: false }))} className="w-10 h-10 glass-panel rounded-xl flex items-center justify-center text-xl juicy-button">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 grid grid-cols-4 gap-6 scrollbar-hide">
              {REWARDS.map(reward => {
                const isUnlocked = state.rewards.includes(reward.id);
                const isEquipped = state.equippedHat === reward.id;
                return (
                  <button key={reward.id} disabled={!isUnlocked} onClick={() => setState(p => ({ ...p, equippedHat: isEquipped ? null : reward.id, isInventoryOpen: false }))}
                    className={`relative p-4 rounded-2xl border-b-4 transition-all flex flex-col items-center gap-2 ${isUnlocked ? 'bg-white shadow-md juicy-button' : 'bg-slate-200 opacity-30 grayscale'} ${isEquipped ? 'ring-4 ring-indigo-400 border-indigo-500' : 'border-slate-100'}`}>
                    <div className="text-5xl">{isUnlocked ? reward.icon : '🔒'}</div>
                    <div className="text-[10px] font-black text-slate-900 text-center leading-tight">{isUnlocked ? reward.name : 'נעול'}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {newReward && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-lg flex items-center justify-center z-[400] p-8 animate-in fade-in">
          <div className="bg-white p-10 rounded-[3rem] w-full max-w-md text-center border-t-[15px] border-indigo-500 shadow-2xl animate-in zoom-in-95">
            <div className="text-8xl mb-6 animate-bounce">{newReward.icon}</div>
            <h2 className="text-4xl font-black text-slate-950 mb-2">פרס חדש!</h2>
            <h3 className="text-2xl font-black text-indigo-600 mb-4">{newReward.name}</h3>
            <p className="text-lg text-slate-500 mb-8 italic leading-snug">"{newReward.description}"</p>
            <button onClick={() => setNewReward(null)} className="juicy-button w-full py-4 bg-indigo-500 text-white font-black text-xl rounded-2xl">יששש! 🤩</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        .ltr { direction: ltr; }
        body { margin: 0; padding: 0; height: 100vh; width: 100vw; overflow: hidden; }
      `}</style>
    </div>
  );
};

export default App;
