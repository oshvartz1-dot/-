
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Zone, ZoneType, Question, GameState } from './types';
import { ZONES, HATS, NEWTON_IMAGE } from './constants';
import { getGeminiHint, getGreeting } from './services/geminiService';
import { soundManager } from './components/SoundManager';

const App: React.FC = () => {
  const [state, setState] = useState<GameState>({
    currentZone: null,
    progress: 0,
    rewards: JSON.parse(localStorage.getItem('rewards') || '[]'),
    equippedHat: localStorage.getItem('equippedHat') || null,
    isInventoryOpen: false,
  });

  const [question, setQuestion] = useState<Question | null>(null);
  const [userInput, setUserInput] = useState('');
  const [bubbleText, setBubbleText] = useState('היי! מוכנים למשימה? 😊');
  const [isNewtonHappy, setIsNewtonHappy] = useState(false);
  const [isNewtonSad, setIsNewtonSad] = useState(false);
  const [isLoadingHint, setIsLoadingHint] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [canScroll, setCanScroll] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchGreeting = async () => {
      const g = await getGreeting();
      setBubbleText(g);
    };
    fetchGreeting();
  }, []);

  useEffect(() => {
    localStorage.setItem('rewards', JSON.stringify(state.rewards));
    localStorage.setItem('equippedHat', state.equippedHat || '');
  }, [state.rewards, state.equippedHat]);

  // Focus input whenever a new question is generated
  useEffect(() => {
    if (question && inputRef.current) {
      inputRef.current.focus();
    }
  }, [question]);

  // Check for scrollability
  useEffect(() => {
    const checkScroll = () => {
      if (scrollContainerRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
        setCanScroll(scrollHeight > clientHeight && scrollTop + clientHeight < scrollHeight - 5);
      }
    };
    
    checkScroll();
    const timer = setTimeout(checkScroll, 100);
    return () => clearTimeout(timer);
  }, [bubbleText]);

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
      setCanScroll(scrollHeight > clientHeight && scrollTop + clientHeight < scrollHeight - 5);
    }
  };

  const generateQuestion = useCallback((zone: Zone) => {
    const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
    let a, b, ans, op, text;

    switch (zone.id) {
      case ZoneType.ADDITION:
        a = rand(10, 50); b = rand(10, 50); ans = a + b; op = '+'; break;
      case ZoneType.SUBTRACTION:
        a = rand(40, 95); b = rand(10, a - 5); ans = a - b; op = '-'; break;
      case ZoneType.MULTIPLICATION:
        a = rand(2, 9); b = rand(2, 9); ans = a * b; op = '×'; break;
      case ZoneType.DIVISION:
        b = rand(2, 9); ans = rand(2, 9); a = b * ans; op = '÷'; break;
      default:
        a = 1; b = 1; ans = 2; op = '+';
    }

    text = `${a} ${op} ${b}`;
    setQuestion({ text, answer: ans, a, b, operator: op });
    setUserInput('');
    // Ensure focus is back on input
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const enterZone = (zone: Zone) => {
    setState(prev => ({ ...prev, currentZone: zone, progress: 0 }));
    generateQuestion(zone);
    setBubbleText(`ברוכים הבאים ל${zone.name}!`);
  };

  const goHome = () => {
    setState(prev => ({ ...prev, currentZone: null, progress: 0 }));
    setBubbleText('לאן נטייל עכשיו? 🌍');
  };

  const handleCheck = async () => {
    if (!question || userInput.trim() === '') return;
    
    if (parseInt(userInput) === question.answer) {
      soundManager.playSuccess();
      setIsNewtonHappy(true);
      setBubbleText('מעולה! תשובה נכונה! 🌟');
      const newProgress = state.progress + 20;
      setState(prev => ({ ...prev, progress: newProgress }));
      if (newProgress >= 100) unlockReward();
      
      // Faster transition (800ms instead of 1500ms) for smoother flow
      setTimeout(() => {
        setIsNewtonHappy(false);
        if (state.currentZone) generateQuestion(state.currentZone);
      }, 800);
    } else {
      soundManager.playError();
      setIsNewtonSad(true);
      setBubbleText('אופס, כמעט! רוצה לדעת איך לפתור? לחץ על הנורה! 🤔');
      setTimeout(() => {
        setIsNewtonSad(false);
        inputRef.current?.focus();
      }, 500);
    }
  };

  const unlockReward = () => {
    const unearned = HATS.filter(h => !state.rewards.includes(h));
    if (unearned.length > 0) {
      const newHat = unearned[Math.floor(Math.random() * unearned.length)];
      setState(prev => ({ ...prev, rewards: [...prev.rewards, newHat], progress: 0 }));
      setBubbleText(`איזה יופי! קיבלת: ${newHat} 🎁`);
      triggerFireworks();
    }
  };

  const triggerFireworks = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  const getHint = async () => {
    if (!question || !state.currentZone) return;
    soundManager.playMeow();
    setIsLoadingHint(true);
    setBubbleText('אני חושב על הסבר טוב... 🐈');
    const hint = await getGeminiHint(question, state.currentZone.id);
    setBubbleText(hint);
    setIsLoadingHint(false);
  };

  const toggleInventory = () => setState(prev => ({ ...prev, isInventoryOpen: !prev.isInventoryOpen }));
  
  const equipHat = (hat: string | null) => {
    setState(prev => ({ ...prev, equippedHat: hat, isInventoryOpen: false }));
  };

  const renderBubbleContent = () => {
    return bubbleText.split('\n').map((line, idx) => (
      <div key={idx} className={`${line.trim() ? 'mb-2' : 'h-2'} text-right w-full`}>
        {line}
      </div>
    ));
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-200">
      
      {/* Header UI */}
      <div className="absolute top-0 w-full p-6 flex justify-between items-start z-40">
        <div className="flex flex-col gap-4">
          <button onClick={goHome} className="text-5xl press-effect drop-shadow-md">🏠</button>
          <div className="relative">
            <button onClick={toggleInventory} className="text-5xl press-effect drop-shadow-md">🧺</button>
            {state.isInventoryOpen && (
              <div className="absolute top-16 right-0 bg-white p-4 rounded-3xl shadow-2xl border-4 border-blue-200 grid grid-cols-4 gap-2 min-w-[300px] z-50 animate-in fade-in slide-in-from-right-4 duration-300">
                {state.rewards.length === 0 ? (
                  <p className="col-span-4 text-sm text-gray-500 text-center py-4 font-bold">הסל ריק! פתור תרגילים כדי לקבל פרסים.</p>
                ) : (
                  <>
                    <button 
                      onClick={() => equipHat(null)} 
                      className="text-5xl p-2 hover:bg-red-50 rounded-xl transition-transform active:scale-90 flex items-center justify-center border-2 border-dashed border-red-200"
                      title="הסר כובע"
                    >
                      🚫
                    </button>
                    {state.rewards.map((h, i) => (
                      <button 
                        key={i} 
                        onClick={() => equipHat(h)} 
                        className={`text-6xl p-2 rounded-xl transition-transform active:scale-90 ${state.equippedHat === h ? 'bg-blue-100 border-2 border-blue-400' : 'hover:bg-blue-50'}`}
                      >
                        {h}
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="text-2xl font-black text-blue-900 drop-shadow-sm bg-white/50 px-4 py-1 rounded-full">
            {state.currentZone ? state.currentZone.name : 'העולם של ניוטון'}
          </div>
          {state.currentZone && (
            <div className="w-48 h-6 bg-gray-200 rounded-full border-4 border-white overflow-hidden shadow-inner">
              <div className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500" style={{ width: `${state.progress}%` }} />
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex items-center justify-center h-full pt-20">
        {!state.currentZone ? (
          <div className="grid grid-cols-2 gap-8 p-4">
            {ZONES.map(zone => (
              <button key={zone.id} onClick={() => enterZone(zone)} className={`w-40 h-40 md:w-56 md:h-56 rounded-[3rem] flex flex-col items-center justify-center gap-4 text-white font-bold text-xl md:text-2xl animate-float transition-transform hover:scale-105 shadow-xl border-t-8 border-white/30 bg-gradient-to-br ${zone.bgGradient}`}>
                <span className="text-6xl md:text-8xl drop-shadow-lg">{zone.icon}</span>
                <span>{zone.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-8 bg-white/90 p-10 rounded-[4rem] shadow-2xl border-b-[12px] border-blue-200 max-w-lg w-full mx-4">
            <h2 className="text-7xl font-mono font-black text-blue-900 tracking-widest ltr direction-ltr" style={{ unicodeBidi: 'isolate' }}>
              {question?.text}
            </h2>
            <input 
              ref={inputRef}
              type="number" 
              value={userInput} 
              onChange={(e) => setUserInput(e.target.value)} 
              placeholder="?" 
              className="w-40 h-24 text-5xl text-center border-8 border-blue-400 rounded-3xl outline-none focus:ring-4 ring-blue-200 transition-all bg-white font-mono" 
              autoFocus 
              onKeyDown={(e) => e.key === 'Enter' && handleCheck()} 
            />
            <div className="flex gap-4 w-full">
              <button onClick={handleCheck} className="flex-1 py-6 bg-gradient-to-b from-purple-500 to-purple-700 text-white font-black text-2xl rounded-3xl press-effect border-b-8 border-purple-900 shadow-lg">בדיקה</button>
              <button onClick={getHint} disabled={isLoadingHint} className="w-24 bg-yellow-400 text-3xl rounded-3xl press-effect border-b-8 border-yellow-600 shadow-lg flex items-center justify-center disabled:opacity-50">{isLoadingHint ? '⏳' : '💡'}</button>
            </div>
          </div>
        )}
      </div>

      {/* Newton The Cat Container */}
      <div className={`fixed bottom-8 right-8 w-48 md:w-64 z-50 transition-all duration-300 pointer-events-none ${isNewtonHappy ? 'scale-110 -rotate-6' : ''} ${isNewtonSad ? 'animate-shake' : ''}`}>
        
        {/* Speech Bubble Above Newton */}
        <div className="absolute bottom-[110%] left-1/2 -translate-x-1/2 mb-4 w-80 md:w-96 bg-white p-6 rounded-[2.5rem] shadow-2xl border-4 border-blue-100 relative pointer-events-auto">
          <div 
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="max-h-64 overflow-y-auto scrollbar-hide scroll-smooth p-2"
          >
            <div className="text-lg md:text-xl font-bold text-blue-900 leading-relaxed text-right flex flex-col">
              {renderBubbleContent()}
            </div>
          </div>
          
          {/* Scroll Down Indicator */}
          {canScroll && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 animate-bounce text-blue-400 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          )}

          {/* Bubble Tail */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-white border-r-4 border-b-4 border-blue-100 rotate-45"></div>
        </div>

        {state.equippedHat && (
          <div className="absolute top-[-15%] left-1/2 -translate-x-1/2 -translate-y-[40%] text-7xl md:text-9xl drop-shadow-md z-10 transition-transform">
            {state.equippedHat}
          </div>
        )}
        <img src={NEWTON_IMAGE} alt="Newton" className="w-full drop-shadow-2xl relative z-0" />
      </div>

      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center">
          <div className="text-9xl animate-bounce">🎉🏆🎊</div>
        </div>
      )}

      <style>{`
        .direction-ltr { direction: ltr; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-15px); }
          75% { transform: translateX(15px); }
        }
        .animate-shake { animation: shake 0.5s ease-in-out; }
      `}</style>
    </div>
  );
};

export default App;
