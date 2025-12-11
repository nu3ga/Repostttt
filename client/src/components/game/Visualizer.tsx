interface VisualizerProps {
  amplitude: number;
  imageUrl?: string;
  className?: string;
  isActive?: boolean;
}

export const Visualizer = ({ amplitude, imageUrl, className, isActive = true }: VisualizerProps) => {
  const avatarScale = 1 + (amplitude * 0.15);
  const ringScale1 = 1 + (amplitude * 0.5);
  const ringScale2 = 1 + (amplitude * 0.9);
  const glowOpacity = Math.min(1, 0.2 + (amplitude * 1.5));
  
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="absolute inset-[-20%] rounded-full bg-gradient-to-tr from-neon-blue/20 to-neon-purple/20 blur-xl animate-spin-slow opacity-40 pointer-events-none"></div>

      <div 
        className="absolute inset-0 rounded-full border border-neon-blue/60 shadow-[0_0_15px_rgba(0,243,255,0.4)] transition-all duration-75 ease-out will-change-transform"
        style={{ 
            transform: `scale(${ringScale1})`, 
            opacity: glowOpacity * 0.7,
            borderWidth: `${1 + amplitude * 2}px`
        }}
      ></div>
      
      <div 
        className="absolute inset-0 rounded-full border border-neon-purple/40 transition-all duration-100 ease-out delay-75 will-change-transform"
        style={{ 
            transform: `scale(${ringScale2})`, 
            opacity: glowOpacity * 0.4 
        }}
      ></div>
      
      <div 
        className="absolute inset-[-10%] rounded-full bg-[radial-gradient(circle,rgba(0,243,255,0.3)_0%,transparent_70%)] transition-opacity duration-75"
        style={{ opacity: amplitude }}
      ></div>

      <div className="relative z-10 w-full h-full rounded-full overflow-hidden border border-white/10 bg-black shadow-2xl group">
         <div 
            className="absolute inset-0 z-20 bg-white/20 mix-blend-overlay transition-opacity duration-75"
            style={{ opacity: amplitude > 0.4 ? amplitude : 0 }}
         ></div>

         {imageUrl ? (
           <img 
             src={imageUrl} 
             alt="AI Host" 
             className="w-full h-full object-cover transition-transform duration-100 will-change-transform" 
             style={{ 
                 transform: `scale(${avatarScale})`, 
                 filter: isActive ? 'none' : 'grayscale(100%) brightness(0.7)' 
             }}
           />
         ) : (
           <div className="w-full h-full flex items-center justify-center bg-slate-900 text-white/20">
             <div className="w-1/2 h-1/2 rounded-full border-2 border-dashed border-current animate-spin-slow"></div>
           </div>
         )}
      </div>

      <div className="absolute inset-[-4px] rounded-full border border-t-transparent border-neon-blue/30 animate-spin-reverse pointer-events-none z-20 opacity-50"></div>
      
      <div className="absolute bottom-0 right-0 z-30 translate-x-[10%] translate-y-[10%]">
          <div className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 border-black ${isActive ? 'bg-green-500 shadow-[0_0_10px_#0aff0a]' : 'bg-red-500'}`}></div>
      </div>
    </div>
  );
};
