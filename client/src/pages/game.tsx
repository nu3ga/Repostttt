import { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { 
  Play, Trophy, ArrowRight,
  CheckCircle, XCircle, Loader2, Volume2, VolumeX,
  Clock, Globe, ArrowLeft, Star, Radio
} from 'lucide-react';

import { Layout } from '@/components/game/Layout';
import { Visualizer } from '@/components/game/Visualizer';
import { LoadingView } from '@/components/game/LoadingView';
import { TTSHost } from '@/lib/ttsHost';
import { ScreenState, Player, Question, QuestionType, ThemeAssets, GameMode, LeaderboardEntry } from '@shared/types';
import { apiRequest } from '@/lib/queryClient';

const MAX_ROUNDS = 5;

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Neon_Drifter", score: 98500, avatar: "N" },
  { rank: 2, name: "Cyber_Oracle", score: 85200, avatar: "C" },
  { rank: 3, name: "Glitch_Hunter", score: 76400, avatar: "G" },
  { rank: 4, name: "Data_Wraith", score: 62100, avatar: "D" },
  { rank: 5, name: "Void_Walker", score: 54300, avatar: "V" },
];

const DEFAULT_THEME_ASSETS: ThemeAssets = {
  cardTexture: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1000&auto=format&fit=crop",
  hostAvatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=500&auto=format&fit=crop"
};

export default function GamePage() {
  const [screen, setScreen] = useState<ScreenState>(ScreenState.HOME);
  const [players, setPlayers] = useState<Player[]>([{ id: '1', name: 'Jūs', score: 0, avatar: 'J' }]);
  
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.CLASSIC);
  const [themeTopic, setThemeTopic] = useState<string>("General Knowledge");

  const [currentRound, setCurrentRound] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  
  const [questionBuffer, setQuestionBuffer] = useState<Question[]>([]);
  const [isBuffering, setIsBuffering] = useState(false);
  const questionBufferRef = useRef<Question[]>([]); 
  
  const [themeAssets, setThemeAssets] = useState<ThemeAssets>(DEFAULT_THEME_ASSETS);
  
  const [timeLeft, setTimeLeft] = useState(20);
  const [isGameActive, setIsGameActive] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  
  const [loadingNext, setLoadingNext] = useState(false);
  const [targetRoundDisplay, setTargetRoundDisplay] = useState<number | undefined>(undefined);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const [hostMuted, setHostMuted] = useState(false);
  const [hostAmplitude, setHostAmplitude] = useState(0);
  const [hostReaction, setHostReaction] = useState<'neutral' | 'success' | 'error'>('neutral');
  const ttsHostRef = useRef<TTSHost | null>(null);

  useEffect(() => {
    ttsHostRef.current = new TTSHost((amp) => setHostAmplitude(amp));
  }, []);

  const getTimerDuration = () => {
      return gameMode === GameMode.SPEED ? 10 : 20;
  };

  const simulateLoading = (start: number, end: number, durationMs: number) => {
     const startTime = Date.now();
     const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const current = start + (end - start) * progress;
        setLoadingProgress(current);
        if (progress >= 1) clearInterval(interval);
     }, 50);
     return interval;
  };

  const hostSpeak = (text: string) => {
    if (hostMuted) return;
    ttsHostRef.current?.speak(text);
  };

  const generateQuestion = async (roundNum: number, topic: string): Promise<Question> => {
    try {
      const response = await apiRequest('POST', '/api/generate-question', {
        topic,
        roundNumber: roundNum
      });
      const data = await response.json();
      return data.question;
    } catch (error) {
      console.error('Failed to generate question:', error);
      throw error;
    }
  };

  const addToBuffer = async (roundToGen: number) => {
    if (isBuffering || roundToGen > MAX_ROUNDS) return;
    
    try {
        setIsBuffering(true);
        const q = await generateQuestion(roundToGen, themeTopic);
        questionBufferRef.current = [...questionBufferRef.current, q];
        setQuestionBuffer(prev => [...prev, q]);
        setIsBuffering(false);
    } catch (e) {
        console.error("Buffering failed", e);
        setIsBuffering(false);
    }
  };

  const initializeGame = async (mode: GameMode, topic: string = "General Knowledge") => {
    setGameMode(mode);
    setThemeTopic(topic);

    if (ttsHostRef.current) {
        await ttsHostRef.current.unlock();
    }
    
    setScreen(ScreenState.LOBBY);
    
    questionBufferRef.current = [];
    setQuestionBuffer([]);

    setTimeout(() => {
        let intro = "Laipni lūgti Neuro Trivia.";
        if (mode === GameMode.SURVIVAL) intro += " Izdzīvošanas režīms. Viena kļūda un spēle beidzas.";
        else if (mode === GameMode.SPEED) intro += " Ātruma režīms. Domājiet ātri.";
        else if (mode === GameMode.THEMED) intro += ` Tēma: ${topic}.`;
        
        hostSpeak(`${intro} Sistēma tiešsaistē.`);
    }, 1500);
  };

  const handleStartMatch = async () => {
    setCurrentRound(1);
    setTargetRoundDisplay(1);
    setLoadingNext(true);
    setLoadingProgress(0);

    const timer = simulateLoading(0, 90, 3000);
    
    try {
      const q1 = await generateQuestion(1, themeTopic);
      
      clearInterval(timer);
      setLoadingProgress(100);

      setTimeout(() => {
         startRoundWithQuestion(q1);
         addToBuffer(2);
      }, 500);
    } catch (error) {
      console.error('Failed to start match:', error);
      clearInterval(timer);
      setLoadingNext(false);
    }
  };

  const startRoundWithQuestion = (q: Question) => {
    setLoadingNext(false);
    if (screen !== ScreenState.GAME) setScreen(ScreenState.GAME);
    
    setCurrentQuestion(q);
    setTimeLeft(getTimerDuration());
    setSelectedAnswer(null);
    setIsAnswerRevealed(false);
    setIsGameActive(true);
    setHostReaction('neutral');

    setTimeout(() => {
        hostSpeak(`${currentRound}. jautājums. ${q.text}`);
    }, 500);
  };

  const nextRound = async () => {
    const nextRoundNum = currentRound + 1;
    setCurrentRound(nextRoundNum);

    const nextQ = questionBufferRef.current.shift();
    if (nextQ) {
        setQuestionBuffer(prev => prev.slice(1));
        startRoundWithQuestion(nextQ);
        addToBuffer(nextRoundNum + 1);
    } else {
        setTargetRoundDisplay(nextRoundNum);
        setLoadingNext(true);
        setLoadingProgress(0);
        const timer = simulateLoading(0, 90, 3000);

        try {
          const q = await generateQuestion(nextRoundNum, themeTopic);
          
          clearInterval(timer);
          setLoadingProgress(100);
          setTimeout(() => {
              startRoundWithQuestion(q);
              addToBuffer(nextRoundNum + 1);
          }, 500);
        } catch (error) {
          console.error('Failed to load next round:', error);
          clearInterval(timer);
          setLoadingNext(false);
        }
    }
  };

  const handleAnswer = (index: number) => {
    if (!isGameActive || isAnswerRevealed) return;
    setSelectedAnswer(index);
  };

  useEffect(() => {
    if (!isGameActive) return;
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      handleRoundEnd();
    }
  }, [timeLeft, isGameActive]);

  const handleRoundEnd = async () => {
    setIsGameActive(false);
    setIsAnswerRevealed(true);

    const isCorrect = currentQuestion && selectedAnswer === currentQuestion.correctAnswerIndex;

    if (isCorrect) {
      setHostReaction('success');
      
      const timeBonus = timeLeft * (gameMode === GameMode.SPEED ? 100 : 50);
      const baseScore = 1000;
      
      setPlayers(prev => prev.map(p => 
        p.id === '1' ? { ...p, score: p.score + baseScore + timeBonus } : p
      ));

      const successPhrases = ["Pareizi.", "Lieliski.", "Precīzi.", "Atbilde pieņemta."];
      const phrase = successPhrases[Math.floor(Math.random() * successPhrases.length)];
      hostSpeak(phrase);
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 }, colors: ['#0aff0a'] });

      setTimeout(() => {
        if (currentRound < MAX_ROUNDS) {
          nextRound();
        } else {
          finishGame();
        }
      }, 4000);

    } else {
      setHostReaction('error');
      
      const errorPhrases = ["Nepareizi.", "Kļūda.", "Diemžēl nē."];
      const phrase = errorPhrases[Math.floor(Math.random() * errorPhrases.length)];
      const correctText = currentQuestion?.options[currentQuestion.correctAnswerIndex];
      
      if (gameMode === GameMode.SURVIVAL) {
          hostSpeak(`${phrase} Pareizā atbilde ir ${correctText}. Izdzīvošanas režīms pārtraukts.`);
          setTimeout(() => finishGame(), 4000);
      } else {
          hostSpeak(`${phrase} Pareizā atbilde ir ${correctText}.`);
          setTimeout(() => {
            if (currentRound < MAX_ROUNDS) nextRound();
            else finishGame();
          }, 4000);
      }
    }
  };

  const finishGame = () => {
    setScreen(ScreenState.RESULTS);
    setHostReaction('success');
    hostSpeak("Spēle pabeigta. Aprēķina rezultātus.");
    
    const duration = 3000;
    const end = Date.now() + duration;
    (function frame() {
      confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#00f3ff', '#bc13fe'] });
      confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#00f3ff', '#bc13fe'] });
      if (Date.now() < end) requestAnimationFrame(frame);
    }());
  };

  const renderHome = () => (
    <div className="flex flex-col items-center justify-center max-w-6xl w-full text-center relative z-20 mt-10" data-testid="screen-home">
      <div className="space-y-4 animate-float mb-12">
        <h2 className="text-6xl md:text-8xl font-display font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-500 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
          NEURO <br/>
          <span className="text-neon-blue text-glow">TRIVIA</span>
        </h2>
        <p className="text-cyan-200/60 font-tech text-xl tracking-widest uppercase">
          Izvēlieties Simulācijas Protokolu
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full px-4">
          
          <button 
             onClick={() => initializeGame(GameMode.CLASSIC)}
             className="group relative p-6 bg-black/40 border border-white/10 hover:border-neon-blue rounded-xl transition-all hover:-translate-y-2 hover:shadow-[0_0_20px_rgba(0,243,255,0.3)] overflow-hidden"
             data-testid="button-mode-classic"
          >
             <div className="absolute inset-0 bg-neon-blue/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <Trophy className="w-12 h-12 text-neon-blue mb-4 mx-auto" />
             <h3 className="text-2xl font-display font-bold text-white mb-2">KLASIKA</h3>
             <p className="text-xs text-white/50 font-tech">Standarta Protokols. 20s Laiks. 5 Raundi.</p>
          </button>

          <button 
             onClick={() => initializeGame(GameMode.SPEED)}
             className="group relative p-6 bg-black/40 border border-white/10 hover:border-neon-purple rounded-xl transition-all hover:-translate-y-2 hover:shadow-[0_0_20px_rgba(188,19,254,0.3)] overflow-hidden"
             data-testid="button-mode-speed"
          >
             <div className="absolute inset-0 bg-neon-purple/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <Clock className="w-12 h-12 text-neon-purple mb-4 mx-auto" />
             <h3 className="text-2xl font-display font-bold text-white mb-2">ĀTRUMA SPĒLE</h3>
             <p className="text-xs text-white/50 font-tech">Augsts Ātrums. 10s Laiks. 2x Punkti.</p>
          </button>

          <button 
             onClick={() => initializeGame(GameMode.SURVIVAL)}
             className="group relative p-6 bg-black/40 border border-white/10 hover:border-neon-pink rounded-xl transition-all hover:-translate-y-2 hover:shadow-[0_0_20px_rgba(255,0,85,0.3)] overflow-hidden"
             data-testid="button-mode-survival"
          >
             <div className="absolute inset-0 bg-neon-pink/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <Play className="w-12 h-12 text-neon-pink mb-4 mx-auto" />
             <h3 className="text-2xl font-display font-bold text-white mb-2">IZDZĪVOŠANA</h3>
             <p className="text-xs text-white/50 font-tech">Nav kļūdu. Viena kļūda = Eliminācija.</p>
          </button>

           <div className="relative group">
              <button 
                onClick={() => initializeGame(GameMode.THEMED, "Latvian Culture & History")}
                className="w-full h-full relative p-6 bg-black/40 border border-white/10 hover:border-neon-green rounded-xl transition-all hover:-translate-y-2 hover:shadow-[0_0_20px_rgba(10,255,10,0.3)] overflow-hidden flex flex-col items-center"
                data-testid="button-mode-themed"
              >
                <div className="absolute inset-0 bg-neon-green/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <Globe className="w-12 h-12 text-neon-green mb-4 mx-auto" />
                <h3 className="text-2xl font-display font-bold text-white mb-2">TEMATISKS</h3>
                <p className="text-xs text-white/50 font-tech">Specifiskas Tēmas. Vēsture & Kultūra.</p>
              </button>
           </div>
      </div>

      <button 
        onClick={() => setScreen(ScreenState.LEADERBOARD)}
        className="mt-12 px-8 py-3 rounded-full border border-white/20 hover:bg-white/10 text-white font-tech tracking-widest uppercase flex items-center gap-2 transition-all"
        data-testid="button-leaderboard"
      >
         <Star className="w-4 h-4 text-yellow-400" /> Rezultātu Tabula
      </button>
    </div>
  );

  const renderLeaderboard = () => (
    <div className="flex flex-col items-center w-full max-w-4xl relative z-20 mt-10 px-4" data-testid="screen-leaderboard">
        <div className="flex items-center w-full mb-8">
            <button onClick={() => setScreen(ScreenState.HOME)} className="p-2 hover:bg-white/10 rounded-full transition-colors" data-testid="button-back">
                <ArrowLeft className="w-8 h-8 text-white" />
            </button>
            <h2 className="text-4xl font-display font-black text-white ml-8 tracking-wider">GLOBĀLAIS REITINGS</h2>
        </div>

        <div className="w-full glass-panel rounded-2xl overflow-hidden border border-white/10">
            <div className="grid grid-cols-12 bg-white/5 p-4 text-xs font-tech text-white/50 uppercase tracking-widest border-b border-white/10">
                <div className="col-span-2 text-center">Vieta</div>
                <div className="col-span-6">Aģents</div>
                <div className="col-span-4 text-right">Punkti</div>
            </div>

            {MOCK_LEADERBOARD.map((entry, idx) => (
                <div key={idx} className="grid grid-cols-12 p-6 items-center border-b border-white/5 hover:bg-white/5 transition-colors group" data-testid={`row-leaderboard-${idx}`}>
                    <div className="col-span-2 text-center font-display text-xl text-white/50 group-hover:text-neon-blue">
                        {idx === 0 ? <Trophy className="w-6 h-6 text-yellow-400 mx-auto" /> : `#${entry.rank}`}
                    </div>
                    <div className="col-span-6 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-xl border border-white/10 font-display text-neon-blue">
                            {entry.avatar}
                        </div>
                        <span className="font-bold text-lg text-white group-hover:text-neon-blue transition-colors">{entry.name}</span>
                    </div>
                    <div className="col-span-4 text-right font-display text-xl text-neon-purple text-glow-purple">
                        {entry.score.toLocaleString()}
                    </div>
                </div>
            ))}
            
            <div className="grid grid-cols-12 p-6 items-center bg-neon-blue/10 border-t border-neon-blue/30">
                 <div className="col-span-2 text-center font-display text-xl text-white">#99</div>
                 <div className="col-span-6 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-neon-blue/20 flex items-center justify-center text-xl border border-neon-blue font-display">
                            {players[0].avatar}
                        </div>
                        <span className="font-bold text-lg text-white">JŪS</span>
                 </div>
                 <div className="col-span-4 text-right font-display text-xl text-white" data-testid="text-player-score">
                        {players[0].score.toLocaleString()}
                 </div>
            </div>
        </div>
    </div>
  );

  const renderLobby = () => (
    <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8 relative z-20 mt-10" data-testid="screen-lobby">
      <div className="md:col-span-2 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
            <h3 className="text-3xl font-display text-white border-l-4 border-neon-purple pl-4">VESTIBILS</h3>
            <span className="px-3 py-1 bg-white/10 rounded text-xs font-tech uppercase tracking-wider text-neon-blue border border-neon-blue/30" data-testid="text-game-mode">
                Režīms: {gameMode}
            </span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {players.map(p => (
            <div key={p.id} className="glass-panel p-4 rounded-xl flex items-center gap-4 border border-white/5 hover:border-neon-purple/50 transition-colors relative overflow-hidden group" data-testid={`card-player-${p.id}`}>
               {themeAssets.cardTexture && (
                  <img src={themeAssets.cardTexture} className="absolute inset-0 w-full h-full object-cover opacity-10 group-hover:opacity-20 transition-opacity" alt="" />
               )}
               <div className="relative z-10 w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-2xl font-display text-neon-blue border border-white/10">{p.avatar}</div>
               <div className="relative z-10">
                 <div className="font-tech text-xl font-bold text-white">{p.name}</div>
                 <div className="text-xs text-green-400 uppercase tracking-wider">Gatavs</div>
               </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl border-t-4 border-neon-blue flex flex-col justify-between h-full min-h-[400px] relative overflow-hidden">
        {themeAssets.cardTexture && (
            <img src={themeAssets.cardTexture} className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay" alt="" />
        )}
        <div className="relative z-10 flex flex-col items-center justify-center h-full">
           <div className="w-40 h-40 mb-6">
             <Visualizer amplitude={hostAmplitude} imageUrl={themeAssets.hostAvatar} isActive={true} />
           </div>
           
           <div className="text-center space-y-2 mb-8">
            <h4 className="text-neon-blue font-display text-xl">AI VADĪTĀJS</h4>
            <div className="flex items-center justify-center gap-2 text-white/50 text-sm font-tech">
                <Radio className="w-4 h-4 animate-pulse text-red-500" /> TIEŠRAIDE
            </div>
            <button onClick={() => setHostMuted(!hostMuted)} className="p-2 rounded-full hover:bg-white/10 transition-colors" data-testid="button-mute">
               {hostMuted ? <VolumeX className="text-white/50" /> : <Volume2 className="text-neon-blue" />}
            </button>
          </div>

          <button 
            onClick={handleStartMatch}
            className="relative z-10 w-full py-4 bg-neon-purple hover:bg-neon-purple/80 text-white font-bold font-display uppercase tracking-widest transition-all rounded-lg flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(188,19,254,0.4)]"
            data-testid="button-start-game"
          >
            Sākt Spēli <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderGame = () => {
    if (!currentQuestion) return null;

    return (
      <div className="w-full max-w-4xl flex flex-col items-center gap-8 relative z-20 pt-8" data-testid="screen-game">
        
        <div className="w-full grid grid-cols-12 items-center bg-black/40 backdrop-blur-xl border border-white/5 rounded-full px-2 py-2 sm:px-6 sm:py-3 relative z-10 shadow-2xl">
           
           <div className="col-span-3 sm:col-span-4 flex items-center gap-4 sm:gap-6 pl-2 sm:pl-0">
              <div className="flex flex-col leading-tight">
                 <span className="text-[8px] sm:text-[10px] text-white/40 uppercase font-tech tracking-wider">Raunds</span>
                 <span className="text-sm sm:text-xl font-display font-bold text-white" data-testid="text-round">{currentRound}<span className="text-white/30 text-xs sm:text-base">/{MAX_ROUNDS}</span></span>
              </div>
              <div className="h-4 sm:h-8 w-px bg-white/10 hidden sm:block"></div>
              <div className="flex flex-col leading-tight">
                 <span className="text-[8px] sm:text-[10px] text-white/40 uppercase font-tech tracking-wider">Punkti</span>
                 <span className="text-sm sm:text-xl font-display font-bold text-neon-blue" data-testid="text-score">{players[0].score}</span>
              </div>
           </div>

           <div className="col-span-6 sm:col-span-4 flex justify-center">
              <div className="relative group cursor-pointer" onClick={() => setHostMuted(!hostMuted)}>
                 <div className={`absolute inset-0 blur-xl rounded-full opacity-0 transition-opacity duration-300 ${hostReaction === 'success' ? 'bg-neon-green/40 opacity-100' : hostReaction === 'error' ? 'bg-neon-pink/40 opacity-100' : 'bg-neon-blue/20 group-hover:opacity-40'}`}></div>
                 
                 <div className={`relative flex items-center gap-3 bg-black/60 border rounded-full pr-4 pl-1 py-1 shadow-lg transition-colors duration-300 ${hostReaction === 'success' ? 'border-neon-green/50' : hostReaction === 'error' ? 'border-neon-pink/50' : 'border-white/10'}`}>
                    
                    <div className="relative w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0">
                        <Visualizer 
                           amplitude={hostAmplitude} 
                           imageUrl={themeAssets.hostAvatar} 
                           isActive={!hostMuted}
                           className="w-full h-full"
                        />
                    </div>

                    <div className="flex flex-col">
                        <span className={`text-[10px] font-display tracking-widest uppercase transition-colors ${hostReaction === 'success' ? 'text-neon-green' : hostReaction === 'error' ? 'text-neon-pink' : 'text-white/80'}`} data-testid="text-host-status">
                           {hostReaction === 'success' ? 'VEIKSMĪGI' : hostReaction === 'error' ? 'KĻŪDA' : 'AI VADĪTĀJS'}
                        </span>
                        <div className="h-0.5 w-full bg-white/10 rounded-full mt-1 overflow-hidden">
                           <div className={`h-full transition-all duration-100 ${hostReaction === 'success' ? 'bg-neon-green' : hostReaction === 'error' ? 'bg-neon-pink' : 'bg-neon-blue'}`} style={{ width: `${Math.min(100, hostAmplitude * 100)}%` }}></div>
                        </div>
                    </div>
                 </div>
              </div>
           </div>

           <div className="col-span-3 sm:col-span-4 flex justify-end pr-2 sm:pr-0">
              <div className={`flex items-center gap-3 font-display font-bold text-xl sm:text-2xl ${timeLeft < 5 ? 'text-neon-pink animate-pulse' : 'text-white'}`}>
                  <span className="hidden sm:inline text-[10px] font-tech text-white/40 uppercase tracking-wider mr-2">Laiks</span>
                  <div className="relative w-10 h-10 sm:w-12 sm:h-12">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path className="text-white/10" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                        <path className={`${timeLeft < 5 ? 'text-neon-pink' : 'text-neon-blue'} transition-all duration-1000 linear`} strokeDasharray={`${(timeLeft / getTimerDuration()) * 100}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center text-sm sm:text-base" data-testid="text-timer">{timeLeft}</div>
                  </div>
              </div>
           </div>
        </div>

        <div className="w-full flex flex-col gap-8 relative z-10 mt-4">
              
              <div className="min-h-[160px] flex items-center justify-center p-8 rounded-3xl bg-black/40 backdrop-blur-md border border-white/5 shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.03] to-transparent group-hover:via-white/[0.05] transition-colors"></div>
                
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-neon-blue/20 rounded-tl-xl"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-neon-purple/20 rounded-br-xl"></div>

                <h2 className="relative z-10 text-2xl md:text-3xl lg:text-4xl font-display font-medium text-white leading-snug text-center drop-shadow-lg" data-testid="text-question">
                   {currentQuestion.text}
                </h2>
              </div>

              <div className={`grid gap-4 ${currentQuestion.type === QuestionType.IMAGE_OPTIONS ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
                 {currentQuestion.options.map((opt, idx) => {
                   let stateStyle = "border-white/10 bg-white/[0.03] hover:bg-white/[0.08] hover:border-white/30";

                   if (isAnswerRevealed) {
                     if (idx === currentQuestion.correctAnswerIndex) stateStyle = "border-neon-green bg-neon-green/10 text-white shadow-[0_0_20px_rgba(10,255,10,0.2)]";
                     else if (idx === selectedAnswer) stateStyle = "border-neon-pink bg-neon-pink/10 text-white";
                     else stateStyle = "opacity-40 border-transparent grayscale";
                   } else if (selectedAnswer === idx) {
                      stateStyle = "border-amber-400/50 bg-amber-400/10 text-white shadow-[0_0_20px_rgba(251,191,36,0.15)]";
                   }

                   return (
                     <button
                       key={idx}
                       disabled={isAnswerRevealed || selectedAnswer !== null}
                       onClick={() => handleAnswer(idx)}
                       className={`relative rounded-2xl border-2 transition-all duration-300 group overflow-hidden ${stateStyle} ${currentQuestion.type === QuestionType.IMAGE_OPTIONS ? 'aspect-square p-2' : 'p-6 text-left'} ${selectedAnswer === null ? 'hover:-translate-y-1 hover:shadow-lg' : ''}`}
                       data-testid={`button-answer-${idx}`}
                     >
                       {!isAnswerRevealed && selectedAnswer === idx && (
                          <div className="absolute inset-0 z-0 bg-gradient-to-r from-transparent via-amber-400/20 to-transparent w-[200%] animate-shimmer pointer-events-none"></div>
                       )}

                       {selectedAnswer === null && (
                           <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 transform -translate-x-full group-hover:translate-x-full"></div>
                       )}

                       {currentQuestion.type === QuestionType.IMAGE_OPTIONS ? (
                         currentQuestion.optionImages?.[idx] ? (
                            <div className="absolute inset-0 z-0">
                                <img src={currentQuestion.optionImages[idx]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-90"></div>
                            </div>
                         ) : (
                             <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
                                 <Loader2 className="w-6 h-6 animate-spin text-white/20" />
                             </div>
                         )
                       ) : null}

                       <div className="relative z-10 flex items-center justify-between h-full">
                         <div className="flex items-center gap-4">
                             {currentQuestion.type !== QuestionType.IMAGE_OPTIONS && (
                                 <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-tech transition-colors 
                                    ${selectedAnswer === idx ? 'bg-amber-400 text-black border-amber-400 font-bold' : 
                                      isAnswerRevealed && idx === currentQuestion.correctAnswerIndex ? 'bg-neon-green text-black border-neon-green' :
                                      'border-white/20 text-white/50 group-hover:border-neon-blue/50 group-hover:text-neon-blue'
                                    }`}>
                                     {String.fromCharCode(65 + idx)}
                                 </div>
                             )}
                             <span className={`font-sans text-lg tracking-wide ${currentQuestion.type === QuestionType.IMAGE_OPTIONS ? 'text-sm mt-auto w-full text-center bg-black/60 py-2 rounded backdrop-blur-md' : ''}`}>
                               {opt}
                             </span>
                         </div>
                         
                         {isAnswerRevealed && idx === currentQuestion.correctAnswerIndex && <CheckCircle className="w-6 h-6 text-neon-green animate-zoom-in" />}
                         {isAnswerRevealed && idx === selectedAnswer && idx !== currentQuestion.correctAnswerIndex && <XCircle className="w-6 h-6 text-neon-pink animate-zoom-in" />}
                         
                         {!isAnswerRevealed && selectedAnswer === idx && (
                             <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
                         )}
                       </div>
                     </button>
                   );
                 })}
              </div>
        </div>
      </div>
    );
  };

  const renderResults = () => (
    <div className="flex flex-col items-center gap-10 max-w-4xl w-full relative z-20 mt-10" data-testid="screen-results">
      <h2 className="text-5xl font-display text-white mb-8 text-glow-purple">SPĒLE PABEIGTA</h2>
      
      <div className="flex items-end justify-center gap-4 h-96 w-full max-w-2xl">
         <div className="w-1/2 bg-gradient-to-b from-neon-purple/20 to-slate-900 border-t-4 border-neon-purple h-full rounded-t-xl flex flex-col items-center justify-end p-4 relative shadow-[0_0_30px_rgba(188,19,254,0.3)] card-3d z-10 overflow-hidden">
             {themeAssets.cardTexture && (
                <img src={themeAssets.cardTexture} className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay" alt="" />
             )}
             <div className="absolute -top-16 text-center animate-float">
               <Trophy className="w-12 h-12 text-yellow-400 mx-auto mb-2 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]" />
               <div className="w-20 h-20 bg-gradient-to-br from-neon-blue to-neon-purple rounded-full flex items-center justify-center text-4xl border-4 border-white shadow-xl font-display">{players[0].avatar}</div>
               <div className="font-tech text-white font-bold mt-2 text-glow">{players[0].name}</div>
            </div>
            <div className="text-4xl font-display text-white" data-testid="text-final-score">{players[0].score}</div>
            <div className="text-sm font-tech text-neon-purple uppercase tracking-widest mb-4">Punkti</div>
         </div>
      </div>

      <div className="flex gap-4 flex-wrap justify-center">
        <button onClick={() => { setPlayers(p => [{ ...p[0], score: 0 }]); setScreen(ScreenState.HOME); }} className="px-10 py-4 bg-transparent border border-white text-white font-display font-bold uppercase tracking-wider hover:bg-white/10 transition-colors" data-testid="button-main-menu">
            Galvenā Izvēlne
        </button>
        <button onClick={() => { setPlayers(p => [{ ...p[0], score: 0 }]); initializeGame(gameMode, themeTopic); }} className="px-10 py-4 bg-white text-black font-display font-bold uppercase tracking-wider hover:bg-neon-blue transition-colors shadow-lg hover:shadow-neon-blue/50" data-testid="button-play-again">
            Spēlēt Atkal
        </button>
      </div>
    </div>
  );

  return (
    <Layout hostAmplitude={hostAmplitude} showHost={screen !== ScreenState.HOME} heroImage={screen === ScreenState.GAME && !loadingNext && currentQuestion?.visualHeaderUrl || undefined}>
      {loadingNext && <LoadingView roundNumber={targetRoundDisplay} progress={loadingProgress} />}
      {screen === ScreenState.HOME && renderHome()}
      {screen === ScreenState.LEADERBOARD && renderLeaderboard()}
      {screen === ScreenState.LOBBY && renderLobby()}
      {screen === ScreenState.GAME && !loadingNext && renderGame()}
      {screen === ScreenState.RESULTS && renderResults()}
    </Layout>
  );
}
