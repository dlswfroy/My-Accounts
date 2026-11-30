
"use client"

import React, { useState } from 'react';
import { useTransactions } from '@/components/providers/TransactionProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Users, User, ShieldCheck, ArrowRightCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { bn } from 'date-fns/locale';
import { format } from 'date-fns';

export default function FamilyPage() {
  const { familyMembers, transactions, settings, addFamilyMember, deleteFamilyMember } = useTransactions();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', role: 'সদস্য' });

  const sharedTransactions = transactions.filter(t => t.isShared);
  const totalSharedExpense = sharedTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    addFamilyMember(formData);
    setFormData({ name: '', role: 'সদস্য' });
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-6 pb-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-xl text-primary-foreground shadow-lg">
            <Users className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black font-headline text-primary uppercase">ফ্যামিলি গ্রুপ</h1>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 rounded-full w-12 h-12 p-0 shadow-lg">
              <Plus className="w-6 h-6" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[90vw] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-headline">সদস্য যোগ করুন</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">সদস্যের নাম</Label>
                <Input id="name" placeholder="যেমন: মা, বাবা, স্ত্রী" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">সম্পর্ক/রোল</Label>
                <Input id="role" placeholder="যেমন: সদস্য, ম্যানেজার" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} />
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
          <ShieldCheck className="w-16 h-16" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">যৌথ ক্যাশবুক খরচ</p>
        <p className="text-4xl font-black text-primary tracking-tighter">
          {settings.currency}{totalSharedExpense.toLocaleString()}
        </p>
        <p className="text-[9px] font-bold text-muted-foreground mt-2 uppercase">মোট {familyMembers.length + 1} জন সদস্যের জন্য</p>
      </Card>

      <div className="space-y-3">
        <h2 className="text-xs font-black text-muted-foreground uppercase tracking-widest px-1">গ্রুপ মেম্বার</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-primary/5 p-4 rounded-2xl border-2 border-primary/10 flex items-center gap-3">
             <div className="bg-primary p-2 rounded-full text-white"><User className="w-4 h-4" /></div>
             <div>
               <p className="font-bold text-xs">{settings.userName}</p>
               <p className="text-[8px] font-black uppercase opacity-60">অ্যাডমিন</p>
             </div>
          </div>
          {familyMembers.map((member) => (
            <div key={member.id} className="bg-white p-4 rounded-2xl border-2 border-primary/5 flex items-center justify-between group">
              <div className="flex items-center gap-3">
                <div className="bg-muted p-2 rounded-full"><User className="w-4 h-4 text-muted-foreground" /></div>
                <div>
                  <p className="font-bold text-xs">{member.name}</p>
                  <p className="text-[8px] font-black uppercase opacity-60">{member.role}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100" onClick={() => deleteFamilyMember(member.id)}>
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-xs font-black text-muted-foreground uppercase tracking-widest px-1">সাম্প্রতিক যৌথ লেনদেন</h2>
        {sharedTransactions.slice(0, 5).map((t) => (
          <div key={t.id} className="bg-white p-3 rounded-xl border border-primary/5 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <ArrowRightCircle className="w-4 h-4 text-primary" />
              <div>
                <p className="text-xs font-bold">{t.category}</p>
                <p className="text-[9px] text-muted-foreground">{format(new Date(t.date), 'dd MMM', { locale: bn })}</p>
              </div>
            </div>
            <span className="text-xs font-black text-primary">-{settings.currency}{t.amount.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
