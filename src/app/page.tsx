
"use client"

import React, { useState, useEffect } from 'react';
import { useTransactions } from '@/components/providers/TransactionProvider';
import { Card } from '@/components/ui/card';
import { Wallet, ArrowUpCircle, HandCoins, AlertTriangle, Info, Loader2, Clock, Calendar as CalendarIcon, PieChart as PieChartIcon, BarChart as BarChartIcon, Activity, Target, Users, TrendingUp, Calculator, ShieldCheck } from 'lucide-react';
import { differenceInDays, format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { bn } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { Progress } from '@/components/ui/progress';

export default function Dashboard() {
  const { transactions, loans, settings, isLoading } = useTransactions();
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    const now = new Date();
    setCurrentDate(now);
    setCurrentTime(now);

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (isLoading || !currentDate) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="animate-spin h-12 w-12 text-primary" />
      </div>
    );
  }

  // --- Calculations ---
  const totalIncomeTransactions = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenseTransactions = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const totalLoanTaken = loans.reduce((sum, l) => sum + l.totalAmount, 0);
  const currentDebt = loans.reduce((sum, l) => sum + (l.totalAmount - l.paidAmount), 0);
  const cashBalance = (totalIncomeTransactions + totalLoanTaken) - totalExpenseTransactions;
  const netBalance = cashBalance - currentDebt;

  const currentMonthStr = format(currentDate, 'yyyy-MM');
  const monthIncome = transactions.filter(t => t.type === 'income' && t.date.startsWith(currentMonthStr)).reduce((sum, t) => sum + t.amount, 0);
  const monthExpense = transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonthStr)).reduce((sum, t) => sum + t.amount, 0);

  // --- Feature 2: Emergency Fund Calculator ---
  const avgMonthlyExpense = transactions.filter(t => t.type === 'expense').length > 0 
    ? totalExpenseTransactions / Math.max(1, (transactions.length / 30)) // Simplified average
    : 0;
  const emergencyFundGoal = monthExpense * 6; // Goal: 6 months of current month's expenses
  const emergencyFundProgress = Math.min((cashBalance / Math.max(1, emergencyFundGoal)) * 100, 100);

  // --- Feature 3: Spending Forecast ---
  const last3MonthsExpenses = [0, 1, 2].map(i => {
    const month = format(subMonths(currentDate, i), 'yyyy-MM');
    return transactions.filter(t => t.type === 'expense' && t.date.startsWith(month)).reduce((sum, t) => sum + t.amount, 0);
  });
  const avgLast3Months = last3MonthsExpenses.reduce((a, b) => a + b, 0) / 3;
  const forecastNextMonth = avgLast3Months * 1.05; // 5% buffer

  // --- Feature 4: Tax Estimator (Simple Demo Logic) ---
  const annualIncomeEstimate = monthIncome * 12;
  let estimatedTax = 0;
  if (annualIncomeEstimate > 350000) estimatedTax = (annualIncomeEstimate - 350000) * 0.05; // 5% after 3.5L

  const expenseRatio = monthIncome > 0 ? (monthExpense / monthIncome) * 100 : (monthExpense > 0 ? 100 : 0);
  let healthStatus = 'চমৎকার';
  let healthColor = 'text-green-600';
  let healthBg = 'bg-green-50';
  let healthBorder = 'border-green-200';

  if (expenseRatio > 90) { healthStatus = 'ঝুঁকিপূর্ণ'; healthColor = 'text-primary'; healthBg = 'bg-red-50'; healthBorder = 'border-primary/20'; }
  else if (expenseRatio > 70) { healthStatus = 'সতর্কতা'; healthColor = 'text-yellow-600'; healthBg = 'bg-yellow-50'; healthBorder = 'border-yellow-200'; }
  else if (expenseRatio > 40) { healthStatus = 'ভালো'; healthColor = 'text-blue-600'; healthBg = 'bg-blue-50'; healthBorder = 'border-blue-200'; }

  const monthChartData = [{ name: 'আয়', value: monthIncome }, { name: 'ব্যয়', value: monthExpense }].filter(d => d.value > 0);

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-500 max-w-full">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* Identity & Clock */}
        <section className="flex flex-col items-center gap-4 w-full order-1 md:order-2 md:col-start-2">
          <div className="inline-flex items-center bg-gradient-to-r from-green-100 via-green-50 to-green-100 text-green-700 px-6 py-2.5 rounded-2xl text-xl font-black border-2 border-green-400 shadow-lg tracking-tight whitespace-nowrap">
            {settings.userName || 'Dhananjoy Kumar Roy'}
          </div>
          {currentTime && (
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-3 bg-primary px-5 py-2 rounded-2xl border-2 border-white shadow-[0_0_20px_rgba(255,0,0,0.4)] text-white scale-95">
                <Clock className="w-6 h-6" />
                <span className="text-2xl font-black tracking-tighter tabular-nums">{format(currentTime, 'hh:mm:ss a')}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <CalendarIcon className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-wider">{format(currentTime, 'EEEE, dd MMMM yyyy', { locale: bn })}</span>
              </div>
            </div>
          )}
        </section>

        {/* Monthly Pie Chart */}
        <Card className="bg-white border-2 border-primary/10 shadow-[5px_5px_15px_rgba(0,0,0,0.08)] rounded-[2rem] p-6 flex flex-col h-full transform transition-transform hover:scale-[1.02] order-2 md:order-1">
          <h2 className="text-xs font-black text-foreground tracking-widest uppercase mb-4 flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 text-primary" /> মাসিক আয়-ব্যয়
          </h2>
          <div className="h-[200px] w-full">
            {monthChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={monthChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={8} dataKey="value">
                    <Cell fill="#16a34a" /><Cell fill="hsl(var(--primary))" />
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="flex items-center justify-center h-full text-muted-foreground text-[10px] font-black italic">কোন তথ্য নেই</div>}
          </div>
          <div className="mt-auto space-y-2">
            <div className="flex justify-between text-[10px] font-black uppercase"><span>মাসিক আয়:</span> <span className="text-green-600">{settings.currency}{monthIncome.toLocaleString()}</span></div>
            <div className="flex justify-between text-[10px] font-black uppercase"><span>মাসিক ব্যয়:</span> <span className="text-primary">{settings.currency}{monthExpense.toLocaleString()}</span></div>
          </div>
        </Card>

        {/* Center: Net Balance & Insights */}
        <div className="space-y-6 flex flex-col items-center w-full order-3 md:order-2">
          <div className="bg-white p-6 rounded-[2rem] shadow-[5px_5px_15px_rgba(0,0,0,0.1)] relative overflow-hidden border-4 border-primary w-full transform transition-transform hover:scale-[1.02]">
            <div className="absolute top-0 right-0 p-4 opacity-15"><Wallet className="w-20 h-20 text-black" /></div>
            <div className="space-y-3 relative z-10">
              <p className="text-[11px] font-black text-muted-foreground tracking-widest uppercase">নিট অবশিষ্ট (ঋণ বাদে)</p>
              <p className={cn("text-4xl sm:text-5xl font-black tracking-tighter flex items-baseline gap-2", netBalance >= 0 ? "text-green-600" : "text-primary")}>
                <span className="text-xl font-bold opacity-70">{settings.currency}</span>{netBalance.toLocaleString()}
              </p>
              <div className="inline-flex items-center gap-2 bg-muted/20 px-4 py-2 rounded-xl border border-black/5">
                <Info className="w-4 h-4 text-muted-foreground" /><p className="text-[11px] font-black uppercase text-muted-foreground">নগদ জমা: {settings.currency}{cashBalance.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <Card className={cn("w-full p-4 rounded-2xl border-2 shadow-sm flex items-center justify-between transform transition-all", healthBg, healthBorder)}>
            <div className="flex items-center gap-3">
              <div className={cn("p-2 rounded-xl bg-white shadow-sm", healthColor)}><Activity className="w-5 h-5" /></div>
              <div><p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">আর্থিক স্বাস্থ্য</p><p className={cn("text-lg font-black", healthColor)}>{healthStatus}</p></div>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-bold text-muted-foreground uppercase">আয়ের {expenseRatio.toFixed(0)}% খরচ</p>
              <div className="w-24 h-1.5 bg-white rounded-full mt-1 overflow-hidden"><div className={cn("h-full transition-all", healthColor.replace('text', 'bg'))} style={{ width: `${Math.min(expenseRatio, 100)}%` }} /></div>
            </div>
          </Card>

          {/* New Insight Row: Forecast & Tax */}
          <div className="grid grid-cols-2 gap-4 w-full">
            <Card className="bg-white p-4 rounded-2xl border-2 border-primary/5 shadow-sm">
              <div className="flex items-center gap-2 mb-2"><TrendingUp className="w-4 h-4 text-primary" /><p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">আগামী মাসের ব্যয়</p></div>
              <p className="text-lg font-black text-primary">{settings.currency}{forecastNextMonth.toLocaleString()}</p>
              <p className="text-[8px] font-bold text-muted-foreground uppercase italic mt-1">AI অনুমান (৫% বাফারসহ)</p>
            </Card>
            <Card className="bg-white p-4 rounded-2xl border-2 border-primary/5 shadow-sm">
              <div className="flex items-center gap-2 mb-2"><Calculator className="w-4 h-4 text-green-600" /><p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest">সম্ভাব্য বাৎসরিক ট্যাক্স</p></div>
              <p className="text-lg font-black text-green-600">{settings.currency}{estimatedTax.toLocaleString()}</p>
              <p className="text-[8px] font-bold text-muted-foreground uppercase italic mt-1">ব্যক্তিগত আয়ের ওপর ভিত্তি করে</p>
            </Card>
          </div>
        </div>

        {/* Emergency Fund Card */}
        <Card className="bg-white border-2 border-primary/10 shadow-[5px_5px_15px_rgba(0,0,0,0.08)] rounded-[2rem] p-6 flex flex-col h-full transform transition-transform hover:scale-[1.02] order-4 md:order-3">
          <h2 className="text-xs font-black text-foreground tracking-widest uppercase mb-4 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" /> জরুরী তহবিল ক্যালকুলেটর
          </h2>
          <div className="space-y-4">
            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
              <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">লক্ষ্য (৬ মাসের খরচ)</p>
              <p className="text-2xl font-black text-primary">{settings.currency}{emergencyFundGoal.toLocaleString()}</p>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-black uppercase">
                <span>তহবিল পূর্ণ হয়েছে</span><span>{emergencyFundProgress.toFixed(0)}%</span>
              </div>
              <Progress value={emergencyFundProgress} className="h-2 bg-primary/10" />
            </div>
            <div className="p-3 bg-muted/20 rounded-xl border border-black/5">
              <p className="text-[9px] font-bold text-muted-foreground leading-relaxed uppercase italic">
                {emergencyFundProgress < 100 
                  ? `আপনার লক্ষ্য পূরণে আরও ${settings.currency}${(emergencyFundGoal - cashBalance).toLocaleString()} জমানো প্রয়োজন।`
                  : 'অভিনন্দন! আপনার জরুরী তহবিল লক্ষ্য পূরণ হয়েছে।'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Mini Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-white border-2 border-green-100 shadow-[4px_4px_10px_rgba(0,0,0,0.05)] rounded-[2rem] p-5 transform transition-transform hover:scale-[1.02]">
          <p className="text-[11px] font-black text-muted-foreground uppercase tracking-widest mb-2 flex justify-between items-center">নগদ জমা <ArrowUpCircle className="w-5 h-5 text-green-600" /></p>
          <p className="text-2xl font-black text-green-600 tracking-tighter">{settings.currency}{cashBalance.toLocaleString()}</p>
        </Card>
        <Card className="bg-white border-2 border-primary/10 shadow-[4px_4px_10px_rgba(0,0,0,0.05)] rounded-[2rem] p-5 transform transition-transform hover:scale-[1.02]">
          <p className="text-[11px] font-black text-muted-foreground uppercase tracking-widest mb-2 flex justify-between items-center">বকেয়া ঋণ <HandCoins className="w-5 h-5 text-primary" /></p>
          <p className="text-2xl font-black text-primary tracking-tighter">{settings.currency}{currentDebt.toLocaleString()}</p>
        </Card>
      </div>
    </div>
  );
}
