import { useEffect, useState } from 'react';

interface LoadingViewProps {
  roundNumber?: number;
  progress: number;
}

export const LoadingView = ({ roundNumber, progress }: LoadingViewProps) => {
  const [loadingText, setLoadingText] = useState("INICIALIZĀCIJA");

  useEffect(() => {
    if (progress < 30) setLoadingText("VEIDO SAVIENOJUMU");
    else if (progress < 60) setLoadingText("ĢENERĒ DATUS");
    else if (progress < 90) setLoadingText("NEIRĀLĀ SINHRONIZĀCIJA");
    else setLoadingText("SISTĒMA GATAVA");
  }, [progress]);

  return (
    <div className="fixed inset-0 z-[60] bg-[#050508] flex flex-col items-center justify-center overflow-hidden" data-testid="loading-view">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-neon-blue/10 via-[#050508] to-[#050508]"></div>
        <div className="absolute inset-0 z-0 bg-[linear-gradient(rgba(188,19,254,0.05)_2px,transparent_2px),linear-gradient(90deg,rgba(188,19,254,0.05)_2px,transparent_2px)] bg-[size:100px_100px] [transform:perspective(500px)_rotateX(60deg)] animate-grid-flow opacity-60"></div>
        
        <div className="relative z-10 mb-8 flex items-center justify-center">
            <div className="absolute w-[80vw] h-[80vw] max-w-[400px] max-h-[400px] border border-neon-blue/20 rounded-full animate-spin-slow"></div>
            <div className="absolute w-[65vw] h-[65vw] max-w-[320px] max-h-[320px] border border-dashed border-neon-purple/30 rounded-full animate-spin-reverse"></div>
            
            <div className="relative w-[60vw] h-[60vw] max-w-[300px] max-h-[300px] flex items-center justify-center bg-black/50 backdrop-blur-md rounded-full border border-white/10 shadow-[0_0_50px_rgba(0,243,255,0.2)]">
                <div className="text-center animate-zoom-in px-4">
                    {roundNumber ? (
                        <>
                            <div className="text-xs sm:text-sm font-tech tracking-[0.5em] text-neon-purple mb-2">NĀKAMAIS</div>
                            <div className="text-4xl sm:text-6xl font-display font-black text-white italic tracking-tighter drop-shadow-[0_0_15px_white]">
                                RAUNDS <span className="text-neon-blue">{roundNumber}</span>
                            </div>
                        </>
                    ) : (
                       <div className="text-2xl sm:text-4xl font-display font-bold text-white tracking-widest animate-pulse">
                           SISTĒMAS STARTS
                       </div>
                    )}
                </div>
            </div>
        </div>

        <div className="relative z-10 h-24 flex flex-col items-center justify-center w-full overflow-hidden">
             <div className="text-[15vw] sm:text-8xl font-display font-black text-white/5 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap select-none pointer-events-none">
                 NEURO TRIVIA
             </div>
             <div className="text-xl sm:text-2xl font-tech text-neon-blue tracking-[0.5em] sm:tracking-[1em] font-bold bg-black/40 px-6 py-2 rounded border border-neon-blue/30 backdrop-blur-sm z-10 min-w-[300px] text-center" data-testid="text-loading-status">
                 {loadingText}
             </div>
        </div>
        
        <div className="absolute bottom-8 w-full max-w-sm sm:max-w-xl px-8">
            <div className="flex justify-between text-[10px] sm:text-xs font-tech text-white/40 mb-2 uppercase">
                <span>Ielādē...</span>
                <span data-testid="text-loading-progress">{Math.round(progress)}%</span>
            </div>
            <div className="h-1 w-full bg-slate-800 relative overflow-hidden rounded-full">
                <div 
                  className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-neon-blue to-neon-purple transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 bg-white/30 animate-shimmer"></div>
                </div>
            </div>
        </div>
    </div>
  );
};
