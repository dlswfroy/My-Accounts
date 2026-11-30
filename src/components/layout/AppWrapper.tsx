
"use client"

import React, { useEffect, useState } from 'react';
import { TopBar } from './TopBar';
import { BottomNav } from './BottomNav';
import { useUser } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Calculator as CalculatorIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calculator } from '@/components/Calculator';

export function AppWrapper({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [isCalcOpen, setIsCalcOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-8 space-y-4 flex-col">
        <Skeleton className="w-20 h-20 rounded-3xl" />
        <Skeleton className="w-48 h-6 rounded-full" />
      </div>
    );
  }

  if (!user && pathname !== '/login') {
    return null; // Will redirect via useEffect
  }

  if (pathname === '/login') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      <TopBar />
      <main className="flex-1 pt-16 pb-20 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-4 md:px-8">
          {children}
        </div>
      </main>

      {/* Global Calculator FAB */}
      <div className="fixed bottom-24 right-6 z-[60] print:hidden">
        <Dialog open={isCalcOpen} onOpenChange={setIsCalcOpen}>
          <DialogTrigger asChild>
            <Button 
              size="icon" 
              className="w-14 h-14 rounded-2xl bg-primary text-primary-foreground shadow-[0_10px_30px_rgba(255,0,0,0.4)] border-2 border-white hover:scale-110 active:scale-90 transition-all duration-300"
            >
              <CalculatorIcon className="w-6 h-6" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[350px] p-0 border-none bg-transparent rounded-[2.5rem] shadow-none sm:max-w-[350px]">
            <DialogHeader className="sr-only">
              <DialogTitle>ক্যালকুলেটর</DialogTitle>
            </DialogHeader>
            <Calculator />
          </DialogContent>
        </Dialog>
      </div>

      <BottomNav />
    </div>
  );
}
