import { useEffect, useState, type ReactNode } from 'react';
import { Activity } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  hostAmplitude: number;
  showHost?: boolean;
  heroImage?: string;
}

export const Layout = ({ children, hostAmplitude, showHost = true, heroImage }: LayoutProps) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [heroImage]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 15;
      const y = (e.clientY / window.innerHeight - 0.5) * 15;
      setMousePos({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#050508] text-white font-sans selection:bg-neon-blue selection:text-black touch-manipulation">
      
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div 
           className="absolute top-0 left-0 w-full h-[85vh] z-0 transition-transform duration-1000 ease-out will-change-transform"
           style={{ 
             transform: `scale(1.1) translate(${mousePos.x * -0.5}px, ${mousePos.y * -0.5}px)` 
           }}
        >
           <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-[#0a0a12] to-[#050508] z-0"></div>
           
           {heroImage && !imageError && (
             <div className="absolute inset-0 animate-ken-burns z-10">
                 <img 
                   src={heroImage} 
                   className="w-full h-full object-cover opacity-60 mix-blend-screen transition-opacity duration-1000" 
                   alt="Atmosphere"
                   onError={() => setImageError(true)}
                 />
                 <div className="absolute inset-0 bg-black/40"></div>
             </div>
           )}
           
           <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050508]/40 to-[#050508] z-20"></div>
           <div className="absolute bottom-0 left-0 w-full h-64 bg-gradient-to-t from-[#050508] via-[#050508]/90 to-transparent z-30"></div>
        </div>

        <div className="absolute inset-0 z-1 pointer-events-none">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.03)_1px,transparent_1px)] bg-[size:100px_100px] [transform:perspective(1000px)_rotateX(60deg)_translateY(0px)_scale(1.5)] opacity-20"></div>
            
            <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-neon-purple/10 blur-[150px] rounded-full mix-blend-screen animate-pulse-slow"></div>
            <div className="absolute top-[30%] -right-[10%] w-[50%] h-[50%] bg-neon-blue/10 blur-[150px] rounded-full mix-blend-screen animate-pulse-slow delay-1000"></div>
        </div>
      </div>

      <div className="relative z-50 flex justify-between items-center p-4 sm:p-6 border-b border-white/5 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="absolute inset-0 bg-neon-blue blur-lg opacity-20 group-hover:opacity-40 transition-opacity"></div>
            <div className="relative p-2 bg-black/40 border border-white/10 rounded-lg backdrop-blur-md">
               <Activity className="w-6 h-6 text-neon-blue" />
            </div>
          </div>
          <div className="flex flex-col">
            <h1 className="font-display font-black text-xl sm:text-2xl tracking-wider uppercase leading-none">
              <span className="text-white drop-shadow-md">NEURO</span>
              <span className="text-neon-blue text-glow ml-1">TRIVIA</span>
            </h1>
          </div>
        </div>

        {showHost && (
             <div className="hidden sm:flex items-center gap-3 px-4 py-1.5 rounded-full bg-black/40 border border-white/10 backdrop-blur-md">
                <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="w-1 h-1 rounded-full bg-green-500/50"></span>
                </div>
                <span className="text-[10px] font-display font-bold text-white/60 tracking-widest">SISTĒMA AKTĪVA</span>
             </div>
        )}
      </div>

      <main className="relative z-10 flex flex-col items-center min-h-[calc(100dvh-100px)] px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {children}
      </main>
      
      <div className="pointer-events-none fixed inset-0 z-50 bg-[linear-gradient(rgba(18,16,20,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] opacity-[0.03]"></div>
    </div>
  );
};
