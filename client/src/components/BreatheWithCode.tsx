import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind, Heart, Brain, Sparkles } from 'lucide-react';

interface BreatheWithCodeProps {
  onComplete?: () => void;
}

const BreatheWithCode: React.FC<BreatheWithCodeProps> = ({ onComplete }) => {
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale' | 'pause'>('inhale');
  const [cycleCount, setCycleCount] = useState(0);
  const [isActive, setIsActive] = useState(true);

  // Breathing pattern: 4-7-8 technique
  const breathingPattern = {
    inhale: { duration: 4000, next: 'hold' as const, message: 'Breathe in through your nose...' },
    hold: { duration: 7000, next: 'exhale' as const, message: 'Hold your breath gently...' },
    exhale: { duration: 8000, next: 'pause' as const, message: 'Exhale slowly through your mouth...' },
    pause: { duration: 2000, next: 'inhale' as const, message: 'Rest for a moment...' }
  };

  const codeZenMessages = [
    "Your code is compiling in the cloud of consciousness...",
    "Bugs are just features in meditation...",
    "Let your variables float away like thoughts...",
    "Release attachment to your console.logs...",
    "Find peace in the async/await of life...",
    "Every error is a chance to debug your mind...",
    "Embrace the undefined, accept the null...",
    "Your stack traces lead to enlightenment..."
  ];

  useEffect(() => {
    if (!isActive) return;

    const timer = setTimeout(() => {
      const nextPhase = breathingPattern[breathPhase].next;
      setBreathPhase(nextPhase);
      
      if (nextPhase === 'inhale') {
        setCycleCount(prev => prev + 1);
        if (cycleCount >= 2 && onComplete) {
          onComplete();
        }
      }
    }, breathingPattern[breathPhase].duration);

    return () => clearTimeout(timer);
  }, [breathPhase, cycleCount, isActive]);

  const getCircleScale = () => {
    switch (breathPhase) {
      case 'inhale': return 1.5;
      case 'hold': return 1.5;
      case 'exhale': return 0.8;
      case 'pause': return 0.8;
    }
  };

  const getCircleColor = () => {
    switch (breathPhase) {
      case 'inhale': return 'from-blue-400 to-purple-400';
      case 'hold': return 'from-purple-400 to-pink-400';
      case 'exhale': return 'from-pink-400 to-orange-400';
      case 'pause': return 'from-orange-400 to-blue-400';
    }
  };

  return (
    <div className="min-h-[500px] flex flex-col items-center justify-center p-8">
      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
          Breathe with Code
        </h2>
        <p className="text-gray-400">A moment of zen while your analysis runs</p>
      </motion.div>

      {/* Breathing Circle */}
      <div className="relative w-64 h-64 mb-8">
        {/* Outer rings */}
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-purple-500/20"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-4 rounded-full border-2 border-blue-500/20"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
        
        {/* Main breathing circle */}
        <motion.div
          className={`absolute inset-8 rounded-full bg-gradient-to-br ${getCircleColor()} opacity-80 blur-xl`}
          animate={{ scale: getCircleScale() }}
          transition={{ 
            duration: breathingPattern[breathPhase].duration / 1000,
            ease: breathPhase === 'hold' || breathPhase === 'pause' ? 'linear' : 'easeInOut'
          }}
        />
        <motion.div
          className={`absolute inset-8 rounded-full bg-gradient-to-br ${getCircleColor()} flex items-center justify-center`}
          animate={{ scale: getCircleScale() }}
          transition={{ 
            duration: breathingPattern[breathPhase].duration / 1000,
            ease: breathPhase === 'hold' || breathPhase === 'pause' ? 'linear' : 'easeInOut'
          }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          >
            <Wind className="w-16 h-16 text-white/80" />
          </motion.div>
        </motion.div>

        {/* Floating code symbols */}
        {['</', '{}', '()', '[]', '=>', ';;'].map((symbol, index) => (
          <motion.div
            key={symbol}
            className="absolute text-purple-400/50 font-mono text-sm"
            style={{
              top: `${20 + index * 15}%`,
              left: `${10 + (index % 2) * 80}%`
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.3, 0.7, 0.3]
            }}
            transition={{
              duration: 4,
              delay: index * 0.5,
              repeat: Infinity
            }}
          >
            {symbol}
          </motion.div>
        ))}
      </div>

      {/* Breathing instruction */}
      <AnimatePresence mode="wait">
        <motion.div
          key={breathPhase}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-center mb-6"
        >
          <h3 className="text-2xl font-semibold text-white mb-2">
            {breathingPattern[breathPhase].message}
          </h3>
          <div className="flex items-center justify-center gap-2 text-gray-400">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <Heart className="w-5 h-5 text-pink-400" />
            </motion.div>
            <span>{Math.ceil(breathingPattern[breathPhase].duration / 1000)} seconds</span>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Zen code message */}
      <motion.div
        className="max-w-md text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <p className="text-gray-500 italic text-sm">
          "{codeZenMessages[cycleCount % codeZenMessages.length]}"
        </p>
      </motion.div>

      {/* Progress indicator */}
      <div className="mt-8 flex gap-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className={`w-2 h-2 rounded-full ${
              i <= cycleCount ? 'bg-purple-400' : 'bg-gray-600'
            }`}
            animate={i === cycleCount ? { scale: [1, 1.5, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
        ))}
      </div>

      {/* Skip button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        whileHover={{ opacity: 1 }}
        onClick={() => setIsActive(false)}
        className="mt-6 text-xs text-gray-500 hover:text-gray-300 transition-colors"
      >
        Skip breathing exercise
      </motion.button>
    </div>
  );
};

export default BreatheWithCode;