
"use client"

import React, { useState, useEffect } from 'react';
import { useTransactions } from '@/components/providers/TransactionProvider';
import { Card } from '@/components/ui/card';
import { Wallet, ArrowUpCircle, HandCoins, AlertTriangle, Info, Loader2, Clock, Calendar as CalendarIcon, PieChart as PieChartIcon, BarChart as BarChartIcon } from 'lucide-react';
import { differenceInDays, format } from 'date-fns';
import { bn } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';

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
    <div className="w-full space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* Identity (Name and Clock) - Mobile: 1st, Desktop: 2nd col */}
        <section className="flex flex-col items-center gap-4 w-full order-1 md:order-2 md:col-start-2">
          <div className="inline-flex items-center bg-gradient-to-r from-green-100 via-green-50 to-green-100 text-green-700 px-6 py-2.5 rounded-2xl text-xl font-black border-2 border-green-400 shadow-lg tracking-tight whitespace-nowrap">
            {settings.userName || 'Dhananjoy Kumar Roy'}
          </div>
          {currentTime && (
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-3 bg-primary px-5 py-2 rounded-2xl border-2 border-white shadow-[0_0_20px_rgba(34,197,94,0.6)] text-white">
                <Clock className="w-6 h-6" />
                <span className="text-2xl font-black tracking-tighter tabular-nums">
                  {format(currentTime, 'hh:mm:ss a')}
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <CalendarIcon className="w-4 h-4" />
                <span className="text-xs font-black uppercase tracking-wider">
                  {format(currentTime, 'EEEE, dd MMMM yyyy', { locale: bn })}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Left Part: Monthly Pie Chart - Mobile: 2nd, Desktop: 1st col */}
        <Card className="bg-white border-2 border-primary/10 shadow-2xl rounded-[2rem] p-6 flex flex-col h-full transform transition-transform hover:scale-[1.02] order-2 md:order-1 md:col-start-1 md:row-start-1 md:row-span-2">
          <h2 className="text-xs font-black text-foreground tracking-widest uppercase mb-4 flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 text-primary" /> মাসিক আয়-ব্যয় চিত্র
          </h2>
          <div className="h-[250px] w-full">
            {monthChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={monthChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    <Cell fill="#16a34a" />
                    <Cell fill="hsl(var(--primary))" />
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground text-xs font-black uppercase italic">কোন তথ্য নেই</div>
            )}
          </div>
          <div className="flex flex-col gap-2 mt-auto">
             <div className="flex items-center gap-2 text-[10px] font-black uppercase">
               <div className="w-3 h-3 bg-green-600 rounded-full"></div> মাসিক আয়: {settings.currency}{monthIncome.toLocaleString()}
             </div>
             <div className="flex items-center gap-2 text-[10px] font-black uppercase">
               <div className="w-3 h-3 bg-primary rounded-full"></div> মাসিক ব্যয়: {settings.currency}{monthExpense.toLocaleString()}
             </div>
          </div>
        </Card>

        {/* Middle Part: Balance and Alerts - Mobile: 3rd, Desktop: 2nd col */}
        <div className="space-y-6 flex flex-col items-center w-full order-3 md:order-2 md:col-start-2">
          <section className="w-full">
            <div className="bg-white p-6 rounded-[2rem] shadow-2xl relative overflow-hidden border-4 border-primary w-full transform transition-transform hover:scale-[1.02]">
              <div className="absolute top-0 right-0 p-4 opacity-15">
                <Wallet className="w-20 h-20 text-black" />
              </div>
              <div className="space-y-3 relative z-10">
                <div className="flex items-center gap-2">
                  <p className="text-[11px] font-black text-muted-foreground tracking-widest uppercase">নিট অবশিষ্ট (ঋণ বাদে)</p>
                </div>
                <p className={cn(
                  "text-4xl sm:text-5xl font-black tracking-tighter flex items-baseline gap-2 overflow-hidden text-ellipsis",
                  netBalance >= 0 ? "text-green-600" : "text-primary"
                )}>
                  <span className="text-xl font-bold opacity-70">{settings.currency}</span>{netBalance.toLocaleString()}
                </p>
                <div className="inline-flex items-center gap-2 bg-muted/20 px-4 py-2 rounded-xl border border-black/5">
                  <Info className="w-4 h-4 text-muted-foreground" />
                  <p className="text-[11px] font-black uppercase text-muted-foreground">নগদ জমা: {settings.currency}{cashBalance.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </section>

          {upcomingLoanAlerts.length > 0 && (
            <div className="w-full space-y-3">
              {upcomingLoanAlerts.map(loan => {
                const daysLeft = differenceInDays(new Date(loan.dueDate!), currentDate);
                return (
                  <Alert key={loan.id} className="bg-white border-2 border-primary/20 shadow-md rounded-2xl relative overflow-hidden py-4">
                    <div className="absolute left-0 top-0 bottom-0 w-2 bg-primary"></div>
                    <AlertTriangle className="h-6 w-6 text-primary ml-1" />
                    <div className="pl-5">
                      <div className="flex justify-between items-start">
                        <AlertTitle className="font-black text-sm text-primary mb-1 uppercase">ঋণ পরিশোধ</AlertTitle>
                        <span className="bg-primary text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase shadow-sm">
                          {daysLeft === 0 ? "আজই শেষ দিন" : `${daysLeft} দিন বাকি`}
                        </span>
                      </div>
                      <AlertDescription className="text-xs font-black text-muted-foreground">
                        {loan.personName}-কে {settings.currency}{(loan.totalAmount - loan.paidAmount).toLocaleString()} দিন।
                      </AlertDescription>
                    </div>
                  </Alert>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Part: Daily Graph - Mobile: 4th, Desktop: 3rd col */}
        <Card className="bg-white border-2 border-primary/10 shadow-2xl rounded-[2rem] p-6 flex flex-col h-full transform transition-transform hover:scale-[1.02] order-4 md:order-3 md:col-start-3 md:row-start-1 md:row-span-2">
          <h2 className="text-xs font-black text-foreground tracking-widest uppercase mb-4 flex items-center gap-2">
            <BarChartIcon className="w-4 h-4 text-primary" /> আজকের আয়-ব্যয় গ্রাফ
          </h2>
          <div className="h-[250px] w-full">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={todayChartData}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                     <Cell fill="#16a34a" />
                     <Cell fill="hsl(var(--primary))" />
                  </Bar>
                </BarChart>
             </ResponsiveContainer>
          </div>
          <div className="mt-auto space-y-3 pt-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl border border-green-100">
                <p className="text-[10px] font-black text-muted-foreground uppercase">আজকের আয়</p>
                <p className="text-lg font-black text-green-600">{settings.currency}{todayIncome.toLocaleString()}</p>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-xl border border-primary/10">
                <p className="text-[10px] font-black text-muted-foreground uppercase">আজকের ব্যয়</p>
                <p className="text-lg font-black text-primary">{settings.currency}{todayExpense.toLocaleString()}</p>
              </div>
          </div>
        </Card>
      </div>

      {/* Mini Stats Grid (Bottom) */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-white border-2 border-green-100 shadow-xl rounded-[2rem] p-5 transform transition-transform hover:scale-[1.02]">
          <p className="text-[11px] font-black text-muted-foreground uppercase tracking-widest mb-2 flex justify-between items-center">নগদ জমা <ArrowUpCircle className="w-5 h-5 text-green-600" /></p>
          <p className="text-2xl font-black text-green-600 tracking-tighter">{settings.currency}{cashBalance.toLocaleString()}</p>
        </Card>
        <Card className="bg-white border-2 border-primary/10 shadow-xl rounded-[2rem] p-5 transform transition-transform hover:scale-[1.02]">
          <p className="text-[11px] font-black text-muted-foreground uppercase tracking-widest mb-2 flex justify-between items-center">বকেয়া ঋণ <HandCoins className="w-5 h-5 text-primary" /></p>
          <p className="text-2xl font-black text-primary tracking-tighter">{settings.currency}{currentDebt.toLocaleString()}</p>
        </Card>
      </div>
    </div>
  );
}
