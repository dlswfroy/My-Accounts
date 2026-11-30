
"use client"

import React, { useState, useEffect } from 'react';
import { useTransactions } from '@/components/providers/TransactionProvider';
import { Card } from '@/components/ui/card';
import { Wallet, ArrowUpCircle, HandCoins, AlertTriangle, Info, Loader2, Clock, Calendar as CalendarIcon, Target, PieChart as PieChartIcon, BarChart as BarChartIcon } from 'lucide-react';
import { differenceInDays, format } from 'date-fns';
import { bn } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend, BarChart, Bar, XAxis, YAxis } from 'recharts';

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

  const totalIncomeTransactions = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenseTransactions = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const totalLoanTaken = loans.reduce((sum, l) => sum + l.totalAmount, 0);
  const currentDebt = loans.reduce((sum, l) => sum + (l.totalAmount - l.paidAmount), 0);
  const cashBalance = (totalIncomeTransactions + totalLoanTaken) - totalExpenseTransactions;
  const netBalance = cashBalance - currentDebt;

  const upcomingLoanAlerts = loans.filter(loan => {
    if (!loan.dueDate || loan.paidAmount >= loan.totalAmount) return false;
    const daysRemaining = differenceInDays(new Date(loan.dueDate), currentDate);
    return daysRemaining >= 0 && daysRemaining <= 15;
  });

  const categorySpending = transactions.filter(t => t.type === 'expense').reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const todayDateStr = format(currentDate, 'yyyy-MM-dd');
  const currentMonthStr = format(currentDate, 'yyyy-MM');

  const todayIncome = transactions
    .filter(t => t.type === 'income' && t.date === todayDateStr)
    .reduce((sum, t) => sum + t.amount, 0);
  const todayExpense = transactions
    .filter(t => t.type === 'expense' && t.date === todayDateStr)
    .reduce((sum, t) => sum + t.amount, 0);

  const monthIncome = transactions
    .filter(t => t.type === 'income' && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + t.amount, 0);
  const monthExpense = transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthChartData = [
    { name: 'আয়', value: monthIncome },
    { name: 'ব্যয়', value: monthExpense }
  ].filter(d => d.value > 0);

  const todayChartData = [
    { name: 'আয়', amount: todayIncome },
    { name: 'ব্যয়', amount: todayExpense }
  ];

  return (
    <div className="space-y-4 pb-20 animate-in fade-in duration-500 max-w-full">
      
      {/* 3-Column Layout to avoid scrolling */}
      <div className="grid grid-cols-12 gap-2 items-start">
        
        {/* Left Side: Monthly Pie Chart */}
        <div className="col-span-3 space-y-2 hidden sm:block">
          <Card className="bg-white border-2 border-primary/5 shadow-md rounded-2xl p-3 h-full">
            <h2 className="text-[8px] font-black text-foreground tracking-widest uppercase mb-2 flex items-center gap-1">
              <PieChartIcon className="w-3 h-3 text-primary" /> মাসিক চিত্র
            </h2>
            <div className="h-[120px] w-full">
              {monthChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={monthChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={25}
                      outerRadius={40}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      <Cell fill="#16a34a" />
                      <Cell fill="hsl(var(--primary))" />
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '0.5rem', fontSize: '8px', padding: '4px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground text-[8px] font-black uppercase italic">তথ্য নেই</div>
              )}
            </div>
            <div className="flex flex-col gap-1 mt-1">
               <div className="flex items-center gap-1 text-[8px] font-black uppercase"><div className="w-2 h-2 bg-green-600 rounded-full"></div> আয়</div>
               <div className="flex items-center gap-1 text-[8px] font-black uppercase"><div className="w-2 h-2 bg-primary rounded-full"></div> ব্যয়</div>
            </div>
          </Card>
        </div>

        {/* Middle Side: Name, Clock, Balance Card */}
        <div className="col-span-12 sm:col-span-6 space-y-4">
          <section className="flex flex-col items-center gap-3">
            <div className="inline-flex items-center bg-gradient-to-r from-green-100 via-green-50 to-green-100 text-green-700 px-5 py-2 rounded-2xl text-lg font-black border-2 border-green-400 shadow-lg tracking-tight whitespace-nowrap">
              {settings.userName || 'Dhananjoy Kumar Roy'}
            </div>
            {currentTime && (
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2 bg-primary px-4 py-1.5 rounded-2xl border-2 border-white shadow-[0_0_15px_rgba(34,197,94,0.6)] text-white">
                  <Clock className="w-5 h-5" />
                  <span className="text-xl font-black tracking-tighter tabular-nums">
                    {format(currentTime, 'hh:mm:ss a')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <CalendarIcon className="w-3 h-3" />
                  <span className="text-[10px] font-black uppercase tracking-wider">
                    {format(currentTime, 'EEEE, dd MMMM yyyy', { locale: bn })}
                  </span>
                </div>
              </div>
            )}
          </section>

          <section className="flex justify-center">
            <div className="bg-white p-5 rounded-[1.75rem] shadow-2xl relative overflow-hidden border-4 border-primary w-full max-w-full transform scale-95">
              <div className="absolute top-0 right-0 p-3 opacity-15">
                <Wallet className="w-16 h-16 text-black" />
              </div>
              <div className="space-y-2 relative z-10">
                <div className="flex items-center gap-2">
                  <p className="text-[10px] font-black text-muted-foreground tracking-widest uppercase">নিট অবশিষ্ট (ঋণ বাদে)</p>
                </div>
                <p className={cn(
                  "text-3xl sm:text-4xl font-black tracking-tighter flex items-baseline gap-2 overflow-hidden text-ellipsis",
                  netBalance >= 0 ? "text-green-600" : "text-primary"
                )}>
                  <span className="text-lg font-bold opacity-70">{settings.currency}</span>{netBalance.toLocaleString()}
                </p>
                <div className="inline-flex items-center gap-2 bg-muted/20 px-3 py-1.5 rounded-xl border border-black/5">
                  <Info className="w-3 h-3 text-muted-foreground" />
                  <p className="text-[10px] font-black uppercase text-muted-foreground">নগদ জমা: {settings.currency}{cashBalance.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Side: Daily Bar Chart/Stats */}
        <div className="col-span-3 space-y-2 hidden sm:block">
           <Card className="bg-white border-2 border-primary/5 shadow-md rounded-2xl p-3 h-full">
            <h2 className="text-[8px] font-black text-foreground tracking-widest uppercase mb-2 flex items-center gap-1">
              <BarChartIcon className="w-3 h-3 text-primary" /> আজকের গ্রাফ
            </h2>
            <div className="h-[120px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={todayChartData}>
                    <XAxis dataKey="name" hide />
                    <YAxis hide />
                    <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '0.5rem', fontSize: '8px', padding: '4px' }} />
                    <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                       <Cell fill="#16a34a" />
                       <Cell fill="hsl(var(--primary))" />
                    </Bar>
                  </BarChart>
               </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-2">
                <div className="text-center">
                  <p className="text-[7px] font-black text-muted-foreground uppercase">আয়</p>
                  <p className="text-[11px] font-black text-green-600">{settings.currency}{todayIncome.toLocaleString()}</p>
                </div>
                <div className="text-center">
                  <p className="text-[7px] font-black text-muted-foreground uppercase">ব্যয়</p>
                  <p className="text-[11px] font-black text-primary">{settings.currency}{todayExpense.toLocaleString()}</p>
                </div>
            </div>
          </Card>
        </div>
      </div>

      {/* For Mobile view where 3-col is hidden, show info below */}
      <div className="sm:hidden space-y-4">
        <section className="grid grid-cols-2 gap-2">
          <div className="bg-white p-3 rounded-xl border-2 border-primary/5 shadow-sm">
              <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">আজকের আয়</p>
              <p className="text-lg font-black text-green-600">{settings.currency}{todayIncome.toLocaleString()}</p>
          </div>
          <div className="bg-white p-3 rounded-xl border-2 border-primary/5 shadow-sm">
              <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">আজকের ব্যয়</p>
              <p className="text-lg font-black text-primary">{settings.currency}{todayExpense.toLocaleString()}</p>
          </div>
        </section>
      </div>

      {/* Upcoming Loans Alerts */}
      {upcomingLoanAlerts.length > 0 && (
        <div className="space-y-3 px-1">
          {upcomingLoanAlerts.map(loan => {
            const daysLeft = differenceInDays(new Date(loan.dueDate!), currentDate);
            return (
              <Alert key={loan.id} className="bg-white border-2 border-primary/20 shadow-md rounded-2xl relative overflow-hidden py-3">
                <div className="absolute left-0 top-0 bottom-0 w-2 bg-primary"></div>
                <AlertTriangle className="h-5 w-5 text-primary ml-1" />
                <div className="pl-4">
                  <div className="flex justify-between items-start">
                    <AlertTitle className="font-black text-sm text-primary mb-1 uppercase">ঋণ পরিশোধ</AlertTitle>
                    <span className="bg-primary text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase shadow-sm">
                      {daysLeft === 0 ? "আজই শেষ দিন" : `${daysLeft} দিন বাকি`}
                    </span>
                  </div>
                  <AlertDescription className="text-[11px] font-black text-muted-foreground">
                    {loan.personName}-কে {settings.currency}{(loan.totalAmount - loan.paidAmount).toLocaleString()} দিন।
                  </AlertDescription>
                </div>
              </Alert>
            );
          })}
        </div>
      )}

      {/* Mini Stats Grid */}
      <div className="grid grid-cols-2 gap-4 px-1">
        <Card className="bg-white border-2 border-green-100 shadow-md rounded-2xl p-4">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 flex justify-between items-center">নগদ জমা <ArrowUpCircle className="w-4 h-4 text-green-600" /></p>
          <p className="text-xl font-black text-green-600 tracking-tighter">{settings.currency}{cashBalance.toLocaleString()}</p>
        </Card>
        <Card className="bg-white border-2 border-primary/10 shadow-md rounded-2xl p-4">
          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 flex justify-between items-center">বকেয়া ঋণ <HandCoins className="w-4 h-4 text-primary" /></p>
          <p className="text-xl font-black text-primary tracking-tighter">{settings.currency}{currentDebt.toLocaleString()}</p>
        </Card>
      </div>
    </div>
  );
}
