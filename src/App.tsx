/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { create, all } from 'mathjs';
import { 
  History, 
  Delete, 
  RotateCcw, 
  Settings, 
  Info, 
  ChevronLeft, 
  ChevronRight,
  Divide,
  X,
  Minus,
  Plus,
  Equal,
  Percent
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const math = create(all);

interface Calculation {
  expression: string;
  result: string;
  timestamp: number;
}

export default function App() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [history, setHistory] = useState<Calculation[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [memory, setMemory] = useState<number>(0);
  const [angleUnit, setAngleUnit] = useState<'deg' | 'rad'>('deg');
  const [isScientific, setIsScientific] = useState(true);
  
  const displayRef = useRef<HTMLDivElement>(null);

  const calculate = useCallback((expr: string) => {
    if (!expr) return '';
    try {
      // Handle angle units
      let processedExpr = expr;
      if (angleUnit === 'deg') {
        // Simple replacement for basic trig functions to handle degrees
        // This is a simplified approach; for complex expressions, mathjs config is better
        processedExpr = processedExpr.replace(/sin\(/g, 'sin(deg ');
        processedExpr = processedExpr.replace(/cos\(/g, 'cos(deg ');
        processedExpr = processedExpr.replace(/tan\(/g, 'tan(deg ');
      }
      
      const res = math.evaluate(processedExpr);
      const formattedRes = typeof res === 'number' 
        ? math.format(res, { precision: 14, upperExp: 10, lowerExp: -10 })
        : res.toString();
      
      return formattedRes;
    } catch (err) {
      return 'Error';
    }
  }, [angleUnit]);

  const handleAction = (action: string) => {
    if (action === '=') {
      const finalResult = calculate(input);
      if (finalResult && finalResult !== 'Error') {
        setResult(finalResult);
        setHistory(prev => [{
          expression: input,
          result: finalResult,
          timestamp: Date.now()
        }, ...prev].slice(0, 50));
        setInput(finalResult);
      }
    } else if (action === 'AC') {
      setInput('');
      setResult('');
    } else if (action === 'C') {
      setInput(prev => prev.slice(0, -1));
    } else if (action === 'MC') {
      setMemory(0);
    } else if (action === 'MR') {
      setInput(prev => prev + memory.toString());
    } else if (action === 'M+') {
      const currentVal = parseFloat(calculate(input) || '0');
      setMemory(prev => prev + currentVal);
    } else if (action === 'M-') {
      const currentVal = parseFloat(calculate(input) || '0');
      setMemory(prev => prev - currentVal);
    } else if (action === 'deg/rad') {
      setAngleUnit(prev => prev === 'deg' ? 'rad' : 'deg');
    } else {
      setInput(prev => prev + action);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handleAction(e.key);
      if (['+', '-', '*', '/', '(', ')', '.', '^'].includes(e.key)) handleAction(e.key);
      if (e.key === 'Enter') handleAction('=');
      if (e.key === 'Backspace') handleAction('C');
      if (e.key === 'Escape') handleAction('AC');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [input]);

  // Auto-scroll display to end
  useEffect(() => {
    if (displayRef.current) {
      displayRef.current.scrollLeft = displayRef.current.scrollWidth;
    }
  }, [input]);

  const Button = ({ label, action, className = '', icon: Icon }: { label: string, action?: string, className?: string, icon?: any }) => (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={() => handleAction(action || label)}
      className={`calc-btn h-12 sm:h-14 ${className}`}
      id={`btn-${label.replace(/[^a-zA-Z0-9]/g, '')}`}
    >
      {Icon ? <Icon size={18} /> : label}
    </motion.button>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 overflow-hidden">
      <div className="relative w-full max-w-md bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-800 p-6 flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Quantum v1.0</span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsHistoryOpen(!isHistoryOpen)}
              className="text-slate-500 hover:text-sky-400 transition-colors"
              id="toggle-history"
            >
              <History size={18} />
            </button>
            <button className="text-slate-500 hover:text-sky-400 transition-colors">
              <Settings size={18} />
            </button>
          </div>
        </div>

        {/* Display */}
        <div className="bg-slate-950/50 rounded-3xl p-6 border border-slate-800/50 flex flex-col items-end gap-2 min-h-[140px] justify-end overflow-hidden">
          <div 
            ref={displayRef}
            className="w-full text-right text-slate-500 font-mono text-sm overflow-x-auto whitespace-nowrap scrollbar-hide"
          >
            {input || '0'}
          </div>
          <div className="w-full text-right text-4xl sm:text-5xl font-mono text-white truncate">
            {result || (input ? calculate(input) : '0')}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${angleUnit === 'deg' ? 'bg-sky-500/20 text-sky-400' : 'text-slate-600'}`}>DEG</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${angleUnit === 'rad' ? 'bg-sky-500/20 text-sky-400' : 'text-slate-600'}`}>RAD</span>
            {memory !== 0 && <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">M</span>}
          </div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-3">
          {/* Scientific Row 1 */}
          <Button label="sin(" action="sin(" className="calc-btn-func" />
          <Button label="cos(" action="cos(" className="calc-btn-func" />
          <Button label="tan(" action="tan(" className="calc-btn-func" />
          <Button label="deg/rad" className="calc-btn-func text-[10px]" />

          {/* Scientific Row 2 */}
          <Button label="log(" action="log(" className="calc-btn-func" />
          <Button label="ln(" action="log(" className="calc-btn-func" />
          <Button label="sqrt(" action="sqrt(" className="calc-btn-func" />
          <Button label="^" className="calc-btn-func" />

          {/* Main Controls */}
          <Button label="AC" className="calc-btn-danger" />
          <Button label="C" icon={Delete} className="calc-btn-op" />
          <Button label="(" className="calc-btn-op" />
          <Button label=")" className="calc-btn-op" />

          {/* Memory & Basic Ops */}
          <Button label="7" className="calc-btn-num" />
          <Button label="8" className="calc-btn-num" />
          <Button label="9" className="calc-btn-num" />
          <Button label="/" icon={Divide} className="calc-btn-op" />

          <Button label="4" className="calc-btn-num" />
          <Button label="5" className="calc-btn-num" />
          <Button label="6" className="calc-btn-num" />
          <Button label="*" icon={X} className="calc-btn-op" />

          <Button label="1" className="calc-btn-num" />
          <Button label="2" className="calc-btn-num" />
          <Button label="3" className="calc-btn-num" />
          <Button label="-" icon={Minus} className="calc-btn-op" />

          <Button label="0" className="calc-btn-num" />
          <Button label="." className="calc-btn-num" />
          <Button label="%" icon={Percent} className="calc-btn-op" />
          <Button label="+" icon={Plus} className="calc-btn-op" />

          {/* Bottom Row */}
          <Button label="MC" className="calc-btn-func" />
          <Button label="MR" className="calc-btn-func" />
          <Button label="M+" className="calc-btn-func" />
          <Button label="=" icon={Equal} className="col-span-1 calc-btn-action" />
        </div>

        {/* History Sidebar */}
        <AnimatePresence>
          {isHistoryOpen && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute inset-0 bg-slate-900 rounded-[2.5rem] z-10 p-6 flex flex-col gap-4 border border-slate-800"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <History size={20} className="text-sky-400" />
                  History
                </h3>
                <button 
                  onClick={() => setIsHistoryOpen(false)}
                  className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-3">
                {history.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-600 gap-2">
                    <RotateCcw size={40} strokeWidth={1} />
                    <p className="text-sm">No calculations yet</p>
                  </div>
                ) : (
                  history.map((item, i) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={item.timestamp}
                      className="p-4 bg-slate-950/50 rounded-2xl border border-slate-800/50 hover:border-sky-500/30 transition-colors cursor-pointer group"
                      onClick={() => {
                        setInput(item.expression);
                        setIsHistoryOpen(false);
                      }}
                    >
                      <div className="text-xs font-mono text-slate-500 mb-1 truncate group-hover:text-slate-400">
                        {item.expression}
                      </div>
                      <div className="text-lg font-mono text-sky-400 text-right">
                        = {item.result}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {history.length > 0 && (
                <button 
                  onClick={() => setHistory([])}
                  className="w-full py-3 text-xs font-mono uppercase tracking-widest text-rose-400 hover:bg-rose-400/10 rounded-xl transition-colors"
                >
                  Clear History
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Info */}
        <div className="flex justify-center">
          <div className="px-3 py-1 bg-slate-800/30 rounded-full border border-slate-700/30 flex items-center gap-2">
            <Info size={12} className="text-slate-500" />
            <span className="text-[9px] text-slate-500 uppercase tracking-tighter">Powered by MathJS Engine</span>
          </div>
        </div>
      </div>
    </div>
  );
}
