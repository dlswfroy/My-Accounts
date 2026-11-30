
"use client"

import React, { useState } from 'react';
import { useTransactions } from '@/components/providers/TransactionProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Calendar as CalendarIcon, Bell, CreditCard, RefreshCw } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function SubscriptionsPage() {
  const { subscriptions, settings, addSubscription, deleteSubscription } = useTransactions();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    billingCycle: 'monthly' as 'monthly' | 'yearly',
    nextBillingDate: format(new Date(), 'yyyy-MM-dd'),
    category: 'ইন্টারনেট'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.amount) return;

    addSubscription({
      name: formData.name,
      amount: parseFloat(formData.amount),
      billingCycle: formData.billingCycle,
      nextBillingDate: formData.nextBillingDate,
      category: formData.category
    });

    setFormData({
      name: '',
      amount: '',
      billingCycle: 'monthly',
      nextBillingDate: format(new Date(), 'yyyy-MM-dd'),
      category: 'ইন্টারনেট'
    });
    setIsDialogOpen(false);
  };

  const totalMonthly = subscriptions.reduce((sum, sub) => {
    return sum + (sub.billingCycle === 'monthly' ? sub.amount : sub.amount / 12);
  }, 0);

  return (
    <div className="space-y-6 pb-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-xl text-primary-foreground shadow-lg">
            <RefreshCw className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black font-headline text-primary uppercase">সাবস্ক্রিপশন</h1>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 rounded-full w-12 h-12 p-0 shadow-lg">
              <Plus className="w-6 h-6" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[90vw] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-headline">নতুন সাবস্ক্রিপশন</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">সেবার নাম</Label>
                <Input id="name" placeholder="যেমন: নেটফ্লিক্স, ইন্টারনেট" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">টাকার পরিমাণ</Label>
                  <Input id="amount" type="number" placeholder="0.00" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label>চক্র</Label>
                  <Select value={formData.billingCycle} onValueChange={(val: any) => setFormData({...formData, billingCycle: val})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">মাসিক</SelectItem>
                      <SelectItem value="yearly">বাৎসরিক</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="nextBillingDate">পরবর্তী বিলের তারিখ</Label>
                <Input id="nextBillingDate" type="date" value={formData.nextBillingDate} onChange={e => setFormData({...formData, nextBillingDate: e.target.value})} required />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full bg-primary mt-2">সংরক্ষণ করুন</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-white border-2 border-primary/10 p-6 rounded-[2rem] shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Bell className="w-16 h-16" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">মাসিক সাবস্ক্রিপশন ব্যয়</p>
        <p className="text-4xl font-black text-primary tracking-tighter">
          {settings.currency}{totalMonthly.toLocaleString()}
        </p>
      </Card>

      <div className="grid gap-4">
        {subscriptions.length > 0 ? (
          subscriptions.map((sub) => (
            <div key={sub.id} className="bg-white p-4 rounded-2xl shadow-sm border-2 border-primary/5 flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/5 text-primary rounded-xl">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">{sub.name}</h3>
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <CalendarIcon className="w-3 h-3" /> পরবর্তী বিল: {format(new Date(sub.nextBillingDate), 'dd MMM, yyyy', { locale: bn })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-black text-sm text-primary">{settings.currency}{sub.amount.toLocaleString()}</p>
                  <p className="text-[9px] font-bold text-muted-foreground uppercase">{sub.billingCycle === 'monthly' ? 'মাসিক' : 'বাৎসরিক'}</p>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteSubscription(sub.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-muted-foreground italic text-sm">কোন সাবস্ক্রিপশন নেই।</div>
        )}
      </div>
    </div>
  );
}
