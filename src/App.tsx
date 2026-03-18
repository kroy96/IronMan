import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Shield, Skull, Search, Terminal, Cpu, Activity, AlertTriangle, RefreshCw, Check, X, ChevronRight } from 'lucide-react';
import { GlitchText } from './components/GlitchText';
import { analyzePersonality, PersonalityProfile } from './services/gemini';

const MARVEL_CHARACTERS = [
  "Iron Man", "Spider-Man", "Captain America", "Thor", "Hulk", "Black Widow", 
  "Wolverine", "Deadpool", "Doctor Strange", "Black Panther", "Scarlet Witch",
  "Venom", "Thanos", "Loki", "Magneto", "Storm", "Daredevil", "Punisher",
  "Ghost Rider", "Moon Knight", "Silver Surfer", "Gambit", "Rogue", "Jean Grey"
];

export default function App() {
  const [selected, setSelected] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PersonalityProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bootSequence, setBootSequence] = useState(true);

  // Shuffle characters on mount to keep it fresh
  const shuffledCharacters = useMemo(() => {
    return [...MARVEL_CHARACTERS].sort(() => Math.random() - 0.5);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setBootSequence(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleSelect = (char: string) => {
    if (!selected.includes(char) && selected.length < 5) {
      setSelected([...selected, char]);
    }
    setCurrentIndex(prev => prev + 1);
  };

  const handleSkip = () => {
    setCurrentIndex(prev => prev + 1);
  };

  const handleScan = async () => {
    if (selected.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const data = await analyzePersonality(selected);
      setResult(data);
    } catch (err) {
      setError("NEURAL_SYNC_ERROR: " + (err instanceof Error ? err.message : "UNKNOWN_CORRUPTION"));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSelected([]);
    setCurrentIndex(0);
    setResult(null);
    setError(null);
  };

  const currentCharacter = shuffledCharacters[currentIndex];
  const isStackExhausted = currentIndex >= shuffledCharacters.length;
  const isLimitReached = selected.length >= 5;

  if (bootSequence) {
    return (
      <div className="fixed inset-0 bg-dark flex flex-col items-center justify-center font-pixel text-xs space-y-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="text-magenta"
        >
          INITIALIZING_NEURAL_LINK...
        </motion.div>
        <div className="w-64 h-1 bg-cyan/20 relative overflow-hidden">
          <motion.div 
            className="absolute inset-0 bg-cyan"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-12 max-w-3xl mx-auto relative z-10 flex flex-col">
      <header className="mb-16 flex flex-col items-center text-center">
        <GlitchText text="MARVEL_PSYCHE" as="h1" className="text-4xl md:text-6xl font-pixel text-cyan mb-4" />
        <p className="text-cyan/40 text-xs tracking-[0.4em] uppercase font-mono">Neural Analysis Protocol // v2.0</p>
      </header>

      <main className="flex-1 flex flex-col items-center">
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div 
              key="selection"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full flex flex-col items-center space-y-12"
            >
              <div className="w-full max-w-md relative">
                <div className="flex justify-between items-center mb-4 px-1">
                  <span className="text-[10px] font-pixel text-cyan/30 uppercase tracking-widest">Neural_Buffer</span>
                  <span className="text-[10px] font-pixel text-cyan/30 uppercase tracking-widest">[{selected.length}/5]</span>
                </div>
                
                <div className="relative h-[450px] w-full">
                  <AnimatePresence mode="popLayout">
                    {!isStackExhausted && !isLimitReached ? (
                      <motion.div
                        key={currentCharacter}
                        initial={{ scale: 0.95, opacity: 0, y: 10 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ 
                          x: 100, 
                          opacity: 0, 
                          transition: { duration: 0.2 } 
                        }}
                        className="absolute inset-0 bg-dark border border-cyan/20 flex flex-col overflow-hidden"
                      >
                        {/* Card Image */}
                        <div className="flex-1 relative bg-cyan/5 overflow-hidden">
                          <img 
                            src={`https://loremflickr.com/800/600/marvel,hero,${currentCharacter.replace(' ', '')}/all`} 
                            alt={currentCharacter}
                            className="w-full h-full object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-700"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent" />
                          <div className="absolute top-4 right-4 text-[8px] font-mono text-cyan/20 uppercase tracking-widest">
                            Neural_Visual_Reconstruction_Active
                          </div>
                          <div className="absolute bottom-6 left-6 right-6">
                            <h3 className="text-2xl font-pixel text-cyan leading-tight tracking-tighter">
                              {currentCharacter.toUpperCase()}
                            </h3>
                          </div>
                        </div>

                        {/* Card Actions */}
                        <div className="p-6 grid grid-cols-2 gap-6 bg-dark">
                          <button
                            onClick={handleSkip}
                            className="py-4 border border-cyan/10 text-cyan/40 font-pixel text-[10px] hover:border-cyan/40 hover:text-cyan transition-all uppercase tracking-widest"
                          >
                            Skip
                          </button>
                          <button
                            onClick={() => handleSelect(currentCharacter)}
                            className="py-4 border border-cyan text-cyan font-pixel text-[10px] hover:bg-cyan hover:text-dark transition-all uppercase tracking-widest"
                          >
                            Select
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 border border-dashed border-cyan/10 flex flex-col items-center justify-center text-center p-12"
                      >
                        <Cpu className="text-cyan/20 w-12 h-12 mb-6" />
                        <p className="text-cyan/60 font-pixel text-xs uppercase tracking-[0.2em]">
                          {isLimitReached ? 'Buffer_Full' : 'Buffer_Empty'}
                        </p>
                        {!isLimitReached && (
                          <button 
                            onClick={() => setCurrentIndex(0)}
                            className="mt-6 text-cyan/40 font-pixel text-[10px] underline hover:text-cyan transition-colors uppercase tracking-widest"
                          >
                            Reload_Stack
                          </button>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Selected List - Minimal */}
              <div className="w-full max-w-md flex flex-wrap justify-center gap-3 min-h-[40px]">
                {selected.map(char => (
                  <motion.span 
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    key={char} 
                    className="px-3 py-1.5 border border-cyan/20 text-cyan/60 text-[10px] font-pixel uppercase flex items-center gap-2 hover:border-cyan hover:text-cyan transition-colors group"
                  >
                    {char}
                    <button onClick={() => setSelected(selected.filter(s => s !== char))} className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={10} />
                    </button>
                  </motion.span>
                ))}
              </div>

              <div className="pt-4">
                <button
                  onClick={handleScan}
                  disabled={selected.length === 0 || loading}
                  className={`px-16 py-5 font-pixel text-xs tracking-[0.3em] uppercase border transition-all ${
                    selected.length > 0 && !loading
                      ? 'border-cyan text-cyan hover:bg-cyan hover:text-dark'
                      : 'border-cyan/10 text-cyan/10 cursor-not-allowed'
                  }`}
                >
                  {loading ? 'Analyzing...' : 'Analyze_Psyche'}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full space-y-12"
            >
              <div className="border border-cyan/20 p-8 md:p-12 space-y-12 relative overflow-hidden">
                <div className="flex flex-col md:flex-row justify-between items-start gap-8 border-b border-cyan/10 pb-12">
                  <div className="space-y-4">
                    <span className="text-[10px] text-cyan/30 font-pixel uppercase tracking-widest">Archetype_Identified</span>
                    <GlitchText text={result.archetype} as="h2" className="text-4xl md:text-5xl text-cyan font-pixel tracking-tighter" />
                    <div className="flex gap-6 text-[10px] font-mono uppercase tracking-[0.3em] text-cyan/40">
                      <span>{result.alignment}</span>
                      <span>#{result.glitchCode}</span>
                    </div>
                  </div>
                  
                  <div className="w-full md:w-56 space-y-4">
                    <div className="flex justify-between text-[10px] font-pixel text-cyan/40 uppercase tracking-widest">
                      <span>Psyche_Resonance</span>
                      <span>{result.powerLevel}%</span>
                    </div>
                    <div className="h-1 bg-cyan/10">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${result.powerLevel}%` }}
                        transition={{ duration: 1, ease: "circOut" }}
                        className="h-full bg-cyan"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-3 text-cyan/30 font-pixel text-[10px] uppercase tracking-widest">
                    <Terminal size={14} />
                    <span>Analysis_Log</span>
                  </div>
                  <div className="font-mono text-lg leading-relaxed text-cyan/80 space-y-6">
                    {result.analysis.split('. ').map((sentence, i) => (
                      <motion.p 
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                      >
                        {sentence}{sentence.endsWith('.') ? '' : '.'}
                      </motion.p>
                    ))}
                  </div>
                </div>

                <div className="pt-8 border-t border-cyan/10 flex justify-center">
                  <button
                    onClick={reset}
                    className="px-12 py-4 border border-cyan/20 text-cyan/40 font-pixel text-[10px] hover:border-cyan hover:text-cyan transition-all uppercase tracking-widest flex items-center gap-3"
                  >
                    <RefreshCw size={12} />
                    Reset_Protocol
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-24 py-12 border-t border-cyan/5 flex justify-center">
        <div className="text-[10px] font-mono text-cyan/20 uppercase tracking-[0.5em]">
          Neural_Dynamics_System // 2099
        </div>
      </footer>
    </div>
  );
}
