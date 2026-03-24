import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 800),  // Logo Reveal
      setTimeout(() => setStage(2), 2200), // Aura Pulse
      setTimeout(() => onFinish(), 3500),  // Exit
    ];

    return () => timers.forEach(clearTimeout);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 bg-[#050505] flex items-center justify-center z-[9999] overflow-hidden">
      {/* Background Aura */}
      <AnimatePresence>
        {stage >= 1 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ 
              opacity: [0, 0.2, 0.1], 
              scale: [0.8, 1.2, 1],
            }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="absolute w-[80vw] h-[80vw] bg-blue-600/20 blur-[120px] rounded-full"
          />
        )}
      </AnimatePresence>

      <div className="relative flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
          animate={stage >= 1 ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          <div className="relative">
            <h1 className="text-6xl font-black tracking-tighter text-white">
              Aura<span className="text-blue-500">TV</span>
            </h1>
            
            {/* Logo Glow */}
            <motion.div 
              animate={{ 
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -inset-4 bg-blue-500/20 blur-2xl rounded-full z-[-1]"
            />
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={stage >= 2 ? { opacity: 1 } : {}}
            className="mt-6 flex items-center gap-3"
          >
            <div className="h-[1px] w-8 bg-gradient-to-r from-transparent to-blue-500/50" />
            <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-blue-400/80">
              Premium Streaming
            </span>
            <div className="h-[1px] w-8 bg-gradient-to-l from-transparent to-blue-500/50" />
          </motion.div>
        </motion.div>
      </div>

      {/* Modern Loader Line */}
      <motion.div 
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 3.5, ease: "easeInOut" }}
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent origin-left"
      />
    </div>
  );
}
