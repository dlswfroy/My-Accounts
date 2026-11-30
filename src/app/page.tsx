
"use client"

import React, { useState, useEffect } from 'react';
import { useTransactions } from '@/components/providers/TransactionProvider';
import { Card } from '@/components/ui/card';
import { Wallet, ArrowUpCircle, HandCoins, AlertTriangle, Info, Loader2, Clock, Calendar as CalendarIcon, Target, PieChart as PieChartIcon } from 'lucide-react';
import { differenceInDays, format } from 'date-fns';
import { bn } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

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

  // calculations for Daily and Monthly stats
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

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      {/* Header with Clock and User Name */}
      <section className="flex flex-wrap justify-between items-center px-1 gap-3 sm:gap-4">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center bg-gradient-to-r from-green-100 via-green-50 to-green-100 text-green-700 px-5 py-2.5 rounded-2xl text-lg sm:text-xl font-black border-2 border-green-400 shadow-lg tracking-tight whitespace-nowrap">
            {settings.userName || 'Dhananjoy Kumar Roy'}
          </div>
        </div>
        {currentTime && (
          <div className="text-right flex flex-col items-end gap-1 shrink-0">
            <div className="flex items-center gap-2 bg-primary px-4 py-1.5 rounded-2xl border-2 border-white shadow-[0_0_15px_rgba(34,197,94,0.6)] text-white">
              <Clock className="w-6 h-6" />
              <span className="text-2xl font-black tracking-tighter tabular-nums">
                {format(currentTime, 'hh:mm:ss a')}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground pr-1">
              <CalendarIcon className="w-4 h-4" />
              <span className="text-[12px] font-black uppercase tracking-wider">
                {format(currentTime, 'EEEE, dd MMMM yyyy', { locale: bn })}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Main Balance Card (White Background with Red Border) */}
      <section className="flex justify-center">
        <div className="bg-white p-5 rounded-[1.75rem] shadow-2xl relative overflow-hidden border-4 border-primary w-full max-w-[90%] transform scale-95">
          <div className="absolute top-0 right-0 p-3 opacity-15">
            <Wallet className="w-16 h-16 text-black" />
          </div>
          <div className="space-y-2 relative z-10">
            <div className="flex items-center gap-2">
              <p className="text-[12px] font-black text-muted-foreground tracking-widest uppercase">নিট অবশিষ্ট (ঋণ বাদে)</p>
            </div>
            <p className={cn(
              "text-4xl sm:text-5xl font-black tracking-tighter flex items-baseline gap-2 overflow-hidden text-ellipsis",
              netBalance >= 0 ? "text-green-600" : "text-primary"
            )}>
              <span className="text-xl font-bold opacity-70">{settings.currency}</span>{netBalance.toLocaleString()}
            </p>
            <div className="inline-flex items-center gap-2 bg-muted/20 px-4 py-2 rounded-xl border border-black/5">
              <Info className="w-4 h-4 text-muted-foreground" />
              <p className="text-[12px] font-black uppercase text-muted-foreground">নগদ জমা: {settings.currency}{cashBalance.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Income-Expense Info */}
      <section className="px-1 grid grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border-2 border-primary/5 shadow-md">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">আজকের আয়</p>
            <p className="text-2xl font-black text-green-600 tracking-tighter">{settings.currency}{todayIncome.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border-2 border-primary/5 shadow-md">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2">আজকের ব্যয়</p>
            <p className="text-2xl font-black text-primary tracking-tighter">{settings.currency}{todayExpense.toLocaleString()}</p>
        </div>
      </section>

      {/* Monthly Income-Expense Pie Chart */}
      <section className="px-1">
        <Card className="bg-white border-2 border-primary/5 shadow-xl rounded-[1.75rem] p-6">
          <h2 className="text-xs font-black text-foreground tracking-widest uppercase mb-4 flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 text-primary" /> মাসিক আয়-ব্যয় চিত্র ({format(currentDate, 'MMMM', { locale: bn })})
          </h2>
          <div className="h-[220px] w-full">
            {monthChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={monthChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    <Cell fill="#16a34a" strokeWidth={0} />
                    <Cell fill="hsl(var(--primary))" strokeWidth={0} />
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '1.25rem', border: 'none', boxShadow: '0 15px 35px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.05em' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground text-[10px] font-black uppercase tracking-widest italic">এই মাসে তথ্য নেই</div>
            )}
          </div>
        </Card>
      </section>

      {/* Upcoming Loans Alerts */}
      {upcomingLoanAlerts.length > 0 && (
        <div className="space-y-4 px-1">
          {upcomingLoanAlerts.map(loan => {
            const daysLeft = differenceInDays(new Date(loan.dueDate!), currentDate);
            return (
              <Alert key={loan.id} className="bg-white border-2 border-primary/20 shadow-xl rounded-[1.75rem] relative overflow-hidden py-5">
                <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-primary"></div>
                <AlertTriangle className="h-7 w-7 text-primary ml-1" />
                <div className="pl-4">
                  <div className="flex justify-between items-start">
                    <AlertTitle className="font-black text-base text-primary mb-1 uppercase">ঋণ পরিশোধ</AlertTitle>
                    <span className="bg-primary text-white text-[10px] font-black px-3 py-1 rounded-full uppercase shadow-sm">
                      {daysLeft === 0 ? "আজই শেষ দিন" : `${daysLeft} দিন বাকি`}
                    </span>
                  </div>
                  <AlertDescription className="text-[13px] font-black text-muted-foreground">
                    {loan.personName}-কে {settings.currency}{(loan.totalAmount - loan.paidAmount).toLocaleString()} দিন।
                  </AlertDescription>
                </div>
              </Alert>
            );
          })}
        </div>
      )}

      {/* Budget Progress */}
      {Object.keys(settings.budgets).length > 0 && (
        <section className="space-y-5 px-1">
          <h2 className="text-2xl font-black text-foreground tracking-tight uppercase flex items-center gap-2">
            <Target className="w-7 h-7 text-primary" /> বাজেট ট্র্যাকার
          </h2>
          <div className="grid gap-5">
            {Object.entries(settings.budgets).map(([cat, limit]) => {
              const spent = categorySpending[cat] || 0;
              const percent = Math.min((spent / limit) * 100, 100);
              const isOverBudget = spent > limit;
              return (
                <div key={cat} className="bg-white p-6 rounded-[1.75rem] shadow-lg border-2 border-primary/10">
                  <div className="flex justify-between text-[14px] font-black mb-4">
                    <span className="text-muted-foreground uppercase tracking-widest">{cat}</span>
                    <span className={cn(isOverBudget ? "text-primary" : "text-green-600")}>
                      {settings.currency}{spent.toLocaleString()} / {settings.currency}{limit.toLocaleString()}
                    </span>
                  </div>
                  <Progress value={percent} className={cn("h-4", isOverBudget ? "bg-primary/15" : "bg-green-100")} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Mini Stats Grid */}
      <div className="grid grid-cols-2 gap-5 px-1">
        <Card className="bg-white border-2 border-green-100 shadow-xl rounded-[1.75rem] p-6">
          <p className="text-[12px] font-black text-muted-foreground uppercase tracking-widest mb-4 flex justify-between items-center">নগদ জমা <ArrowUpCircle className="w-5 h-5 text-green-600" /></p>
          <p className="text-[26px] font-black text-green-600 tracking-tighter">{settings.currency}{cashBalance.toLocaleString()}</p>
        </Card>
        <Card className="bg-white border-2 border-primary/10 shadow-xl rounded-[1.75rem] p-6">
          <p className="text-[12px] font-black text-muted-foreground uppercase tracking-widest mb-4 flex justify-between items-center">বকেয়া ঋণ <HandCoins className="w-5 h-5 text-primary" /></p>
          <p className="text-[26px] font-black text-primary tracking-tighter">{settings.currency}{currentDebt.toLocaleString()}</p>
        </Card>
      </div>
    </div>
  );
}
