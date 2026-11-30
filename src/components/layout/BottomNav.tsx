
"use client"

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  TrendingUp, 
  TrendingDown, 
  BookOpen, 
  Settings, 
  HandCoins, 
  ChartPie, 
  RefreshCw, 
  Users,
  Calculator as CalculatorIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calculator } from '@/components/Calculator';

const navItems = [
  { label: 'হোম', icon: LayoutDashboard, href: '/' },
  { label: 'আয়', icon: TrendingUp, href: '/income' },
  { label: 'ব্যয়', icon: TrendingDown, href: '/expenses' },
  { label: 'ক্যাশ বুক', icon: BookOpen, href: '/cashbook' },
  { label: 'রিপোর্ট', icon: ChartPie, href: '/reports' },
  { label: 'ঋণ', icon: HandCoins, href: '/loans' },
  { label: 'সাব', icon: RefreshCw, href: '/subscriptions' },
  { label: 'ফ্যামিলি', icon: Users, href: '/family' },
  { label: 'সেটিং', icon: Settings, href: '/settings' },
];

export function BottomNav() {
  const pathname = usePathname();
  const [isCalcOpen, setIsCalcOpen] = useState(false);

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-[52px] bg-primary text-primary-foreground border-t border-white/30 flex items-center justify-around px-1 z-50 shadow-[0_-8px_30px_rgba(255,0,0,0.3)] overflow-x-auto no-scrollbar">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 transition-all duration-300 px-2 py-1 rounded-xl min-w-[50px]",
              isActive ? "bg-white text-primary scale-110 shadow-lg" : "opacity-100 hover:bg-white/10"
            )}
          >
            <item.icon className={cn("w-4 h-4", isActive ? "stroke-[3px]" : "stroke-[2.5px]")} />
            <span className={cn("text-[8px] font-black whitespace-nowrap uppercase tracking-tighter")}>
              {item.label}
            </span>
          </Link>
        );
      })}

      {/* Global Calculator Item */}
      <Dialog open={isCalcOpen} onOpenChange={setIsCalcOpen}>
        <DialogTrigger asChild>
          <button
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 transition-all duration-300 px-2 py-1 rounded-xl min-w-[50px]",
              isCalcOpen ? "bg-white text-primary scale-110 shadow-lg" : "opacity-100 hover:bg-white/10"
            )}
          >
            <CalculatorIcon className={cn("w-4 h-4", isCalcOpen ? "stroke-[3px]" : "stroke-[2.5px]")} />
            <span className={cn("text-[8px] font-black whitespace-nowrap uppercase tracking-tighter")}>
              ক্যালক
            </span>
          </button>
        </DialogTrigger>
        <DialogContent className="max-w-[350px] p-0 border-none bg-transparent rounded-[2.5rem] shadow-none sm:max-w-[350px]">
          <DialogHeader className="sr-only">
            <DialogTitle>ক্যালকুলেটর</DialogTitle>
          </DialogHeader>
          <Calculator />
        </DialogContent>
      </Dialog>
    </nav>
  );
}
