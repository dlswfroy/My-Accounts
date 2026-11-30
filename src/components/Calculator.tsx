
"use client"
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Delete } from 'lucide-react';

export function Calculator() {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');

  const handleNumber = (num: string) => {
    setDisplay(prev => (prev === '0' ? num : prev + num));
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const calculate = () => {
    try {
      // Note: Using Function constructor instead of eval for a bit more safety in calculations
      const result = new Function(`return ${equation + display}`)();
      setDisplay(String(Number(result).toLocaleString()));
      setEquation('');
    } catch (e) {
      setDisplay('Error');
    }
  };

  const clear = () => {
    setDisplay('0');
    setEquation('');
  };

  const backspace = () => {
    setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
  };

  return (
    <div className="p-6 bg-white rounded-[2.5rem] shadow-2xl border-2 border-primary/10 space-y-4 w-full animate-in zoom-in-95 duration-300">
      <div className="bg-primary/5 p-5 rounded-3xl text-right border border-primary/10 shadow-inner">
        <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] h-4 mb-1">
          {equation}
        </div>
        <div className="text-3xl font-black tracking-tighter truncate text-primary">
          {display}
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2.5">
        <Button variant="outline" className="rounded-2xl h-14 font-black text-primary border-2 hover:bg-primary/5" onClick={clear}>C</Button>
        <Button variant="outline" className="rounded-2xl h-14 font-black border-2" onClick={backspace}><Delete className="w-5 h-5" /></Button>
        <Button variant="outline" className="rounded-2xl h-14 font-black text-primary border-2 text-xl" onClick={() => handleOperator('/')}>÷</Button>
        <Button variant="outline" className="rounded-2xl h-14 font-black text-primary border-2 text-xl" onClick={() => handleOperator('*')}>×</Button>
        
        {[7, 8, 9].map(n => (
          <Button key={n} variant="outline" className="rounded-2xl h-14 font-black text-lg border-2" onClick={() => handleNumber(String(n))}>{n}</Button>
        ))}
        <Button variant="outline" className="rounded-2xl h-14 font-black text-primary border-2 text-xl" onClick={() => handleOperator('-')}>-</Button>
        
        {[4, 5, 6].map(n => (
          <Button key={n} variant="outline" className="rounded-2xl h-14 font-black text-lg border-2" onClick={() => handleNumber(String(n))}>{n}</Button>
        ))}
        <Button variant="outline" className="rounded-2xl h-14 font-black text-primary border-2 text-xl" onClick={() => handleOperator('+')}>+</Button>
        
        {[1, 2, 3].map(n => (
          <Button key={n} variant="outline" className="rounded-2xl h-14 font-black text-lg border-2" onClick={() => handleNumber(String(n))}>{n}</Button>
        ))}
        <Button variant="default" className="row-span-2 rounded-2xl h-full font-black text-2xl shadow-lg shadow-primary/20" onClick={calculate}>=</Button>
        
        <Button variant="outline" className="col-span-2 rounded-2xl h-14 font-black text-lg border-2" onClick={() => handleNumber('0')}>0</Button>
        <Button variant="outline" className="rounded-2xl h-14 font-black text-lg border-2" onClick={() => handleNumber('.')}>.</Button>
      </div>
    </div>
  );
}
