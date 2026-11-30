
"use client"

import React, { useState } from 'react';
import { useTransactions } from '@/components/providers/TransactionProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, HandCoins, CheckCircle2, History, Calendar as CalendarIcon, Pencil, Users, Calculator } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from '@/components/ui/alert-dialog';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';

export default function LoansPage() {
  const { loans, settings, addLoan, updateLoan, updateLoanPayment, deleteLoan } = useTransactions();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isPayDialogOpen, setIsPayDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);
  
  const [loanForm, setLoanForm] = useState({
    personName: '',
    totalAmount: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    dueDate: '',
    note: '',
    installmentAmount: '',
    isShared: false
  });

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    nextDueDate: ''
  });

  const handleAddLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loanForm.personName || !loanForm.totalAmount) return;

    const newLoanData: any = {
      personName: loanForm.personName,
      totalAmount: parseFloat(loanForm.totalAmount),
      date: loanForm.date,
      note: loanForm.note,
      isShared: loanForm.isShared
    };

    if (loanForm.dueDate) newLoanData.dueDate = loanForm.dueDate;
    if (loanForm.installmentAmount) newLoanData.installmentAmount = parseFloat(loanForm.installmentAmount);

    addLoan(newLoanData);

    setLoanForm({
      personName: '',
      totalAmount: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      dueDate: '',
      note: '',
      installmentAmount: '',
      isShared: false
    });
    setIsAddDialogOpen(false);
  };

  const handleEditLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoanId || !loanForm.personName || !loanForm.totalAmount) return;

    const updatedLoanData: any = {
      personName: loanForm.personName,
      totalAmount: parseFloat(loanForm.totalAmount),
      date: loanForm.date,
      note: loanForm.note,
      isShared: loanForm.isShared
    };

    if (loanForm.dueDate) updatedLoanData.dueDate = loanForm.dueDate;
    if (loanForm.installmentAmount) updatedLoanData.installmentAmount = parseFloat(loanForm.installmentAmount);

    updateLoan(selectedLoanId, updatedLoanData);

    setIsEditDialogOpen(false);
    setSelectedLoanId(null);
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLoanId || !paymentForm.amount) return;

    updateLoanPayment(
      selectedLoanId, 
      parseFloat(paymentForm.amount), 
      paymentForm.nextDueDate || undefined
    );
    
    setPaymentForm({ amount: '', nextDueDate: '' });
    setIsPayDialogOpen(false);
    setSelectedLoanId(null);
  };

  const totalLoanTaken = loans.reduce((sum, l) => sum + l.totalAmount, 0);
  const totalLoanPaid = loans.reduce((sum, l) => sum + l.paidAmount, 0);
  const currentDebt = totalLoanTaken - totalLoanPaid;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-headline">ঋণ ব্যবস্থাপনা</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 rounded-full w-12 h-12 p-0 shadow-lg">
              <Plus className="w-6 h-6" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[90vw] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-headline">নতুন ঋণ যোগ করুন</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddLoan} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="personName">ব্যক্তির নাম</Label>
                <Input 
                  id="personName" 
                  placeholder="কার থেকে নিয়েছেন?" 
                  value={loanForm.personName}
                  onChange={e => setLoanForm({...loanForm, personName: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="totalAmount">ঋণের পরিমাণ</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{settings.currency}</span>
                    <Input 
                      id="totalAmount" 
                      type="number" 
                      placeholder="0.00" 
                      className="pl-8" 
                      value={loanForm.totalAmount}
                      onChange={e => setLoanForm({...loanForm, totalAmount: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="installmentAmount">কিস্তির পরিমাণ (ঐচ্ছিক)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{settings.currency}</span>
                    <Input 
                      id="installmentAmount" 
                      type="number" 
                      placeholder="0.00" 
                      className="pl-8" 
                      value={loanForm.installmentAmount}
                      onChange={e => setLoanForm({...loanForm, installmentAmount: e.target.value})}
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">গ্রহণের তারিখ</Label>
                  <Input 
                    id="date" 
                    type="date" 
                    value={loanForm.date}
                    onChange={e => setLoanForm({...loanForm, date: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dueDate">পরিশোধের তারিখ</Label>
                  <Input 
                    id="dueDate" 
                    type="date" 
                    value={loanForm.dueDate}
                    onChange={e => setLoanForm({...loanForm, dueDate: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2 py-2">
                <Checkbox 
                  id="isSharedLoan" 
                  checked={loanForm.isShared} 
                  onCheckedChange={(checked) => setLoanForm({...loanForm, isShared: checked as boolean})} 
                />
                <Label htmlFor="isSharedLoan" className="flex items-center gap-2 cursor-pointer">
                  <Users className="w-4 h-4 text-muted-foreground" /> শেয়ার্ড ক্যাশবুক (Shared)
                </Label>
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">নোট (অপショナル)</Label>
                <Input 
                  id="note" 
                  placeholder="অতিরিক্ত তথ্য" 
                  value={loanForm.note}
                  onChange={e => setLoanForm({...loanForm, note: e.target.value})}
                />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 mt-2">সংরক্ষণ করুন</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-border">
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm font-medium text-muted-foreground">বর্তমান মোট ঋণ</p>
            <HandCoins className="w-5 h-5 text-primary opacity-50" />
          </div>
          <p className="text-3xl font-bold text-primary">{settings.currency}{currentDebt.toLocaleString()}</p>
          <div className="mt-4 flex gap-4 text-xs">
            <div>
              <span className="text-muted-foreground">মোট নেওয়া: </span>
              <span className="font-semibold">{settings.currency}{totalLoanTaken.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-muted-foreground">পরিশোধিত: </span>
              <span className="font-semibold text-green-600">{settings.currency}{totalLoanPaid.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-muted-foreground">ঋণের তালিকা</h2>
        {loans.length > 0 ? (
          loans.map((loan) => (
            <div key={loan.id} className="bg-white p-4 rounded-2xl shadow-sm space-y-3 relative group border border-transparent hover:border-primary/10">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg">{loan.personName}</h3>
                    {loan.isShared && <Users className="w-3.5 h-3.5 text-primary" />}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <CalendarIcon className="w-3 h-3" /> গ্রহণ: {format(new Date(loan.date), 'dd MMM, yyyy', { locale: bn })}
                    </p>
                    {loan.dueDate && (
                      <p className="text-[10px] text-primary font-medium flex items-center gap-1">
                        <CalendarIcon className="w-3 h-3" /> পরিশোধের সম্ভাব্য তারিখ: {format(new Date(loan.dueDate), 'dd MMM, yyyy', { locale: bn })}
                      </p>
                    )}
                    {loan.installmentAmount && (
                      <p className="text-[10px] text-green-600 font-black flex items-center gap-1">
                        <Calculator className="w-3 h-3" /> কিস্তি: {settings.currency}{loan.installmentAmount.toLocaleString()}
                        {loan.paidAmount < loan.totalAmount && (
                          <span className="ml-1 opacity-70">
                            (বাকি: {Math.ceil((loan.totalAmount - loan.paidAmount) / loan.installmentAmount)} টি)
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">{settings.currency}{(loan.totalAmount - loan.paidAmount).toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground">বাকি পাওনা</p>
                </div>
              </div>
              
              <div className="space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span>পরিশোধিত: {settings.currency}{loan.paidAmount.toLocaleString()}</span>
                  <span>মোট: {settings.currency}{loan.totalAmount.toLocaleString()}</span>
                </div>
                <Progress value={(loan.paidAmount / loan.totalAmount) * 100} className="h-1.5" />
              </div>

              <div className="flex gap-2 pt-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="flex-1 text-xs h-8"
                  onClick={() => {
                    setSelectedLoanId(loan.id);
                    setPaymentForm({ amount: loan.installmentAmount ? loan.installmentAmount.toString() : '', nextDueDate: loan.dueDate || '' });
                    setIsPayDialogOpen(true);
                  }}
                  disabled={loan.paidAmount >= loan.totalAmount}
                >
                  <History className="w-3 h-3 mr-1" />
                  পরিশোধ করুন
                </Button>
                <div className="flex gap-1">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
                    onClick={() => {
                      setSelectedLoanId(loan.id);
                      setLoanForm({
                        personName: loan.personName,
                        totalAmount: loan.totalAmount.toString(),
                        date: loan.date,
                        dueDate: loan.dueDate || '',
                        note: loan.note,
                        installmentAmount: loan.installmentAmount ? loan.installmentAmount.toString() : '',
                        isShared: loan.isShared || false
                      });
                      setIsEditDialogOpen(true);
                    }}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-2xl max-w-[90vw]">
                      <AlertDialogHeader>
                        <AlertDialogTitle>ঋণ মুছে ফেলতে চান?</AlertDialogTitle>
                        <AlertDialogDescription>
                          {loan.personName}-এর ঋণের সম্পূর্ণ রেকর্ড মুছে ফেলা হবে।
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-xl">না</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => deleteLoan(loan.id)}
                          className="bg-primary text-white rounded-xl"
                        >
                          হ্যাঁ, মুছে ফেলুন
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              {loan.paidAmount >= loan.totalAmount && (
                <div className="absolute top-2 right-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-muted-foreground italic">
            এখনো কোন ঋণের রেকর্ড নেই।
          </div>
        )}
      </div>

      {/* Payment Dialog */}
      <Dialog open={isPayDialogOpen} onOpenChange={setIsPayDialogOpen}>
        <DialogContent className="max-w-[90vw] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline">ঋণ পরিশোধ</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePayment} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="payAmount">পরিশোধের পরিমাণ</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{settings.currency}</span>
                <Input 
                  id="payAmount" 
                  type="number" 
                  placeholder="0.00" 
                  className="pl-8" 
                  value={paymentForm.amount}
                  onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="nextDueDate">পরবর্তী পরিশোধের তারিখ (ঐচ্ছিক)</Label>
              <Input 
                id="nextDueDate" 
                type="date" 
                value={paymentForm.nextDueDate}
                onChange={e => setPaymentForm({...paymentForm, nextDueDate: e.target.value})}
              />
              <p className="text-[10px] text-muted-foreground italic">আংশিক পরিশোধের পর নতুন তারিখ সেট করতে পারেন।</p>
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full bg-primary mt-2">পরিশোধ নিশ্চিত করুন</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-[90vw] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline">ঋণের তথ্য পরিবর্তন</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditLoan} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="editPersonName">ব্যক্তির নাম</Label>
              <Input 
                id="editPersonName" 
                value={loanForm.personName}
                onChange={e => setLoanForm({...loanForm, personName: e.target.value})}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editTotalAmount">ঋণের পরিমাণ</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{settings.currency}</span>
                  <Input 
                    id="editTotalAmount" 
                    type="number" 
                    value={loanForm.totalAmount}
                    onChange={e => setLoanForm({...loanForm, totalAmount: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="editInstallment">কিস্তির পরিমাণ</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{settings.currency}</span>
                  <Input 
                    id="editInstallment" 
                    type="number" 
                    value={loanForm.installmentAmount}
                    onChange={e => setLoanForm({...loanForm, installmentAmount: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="editDate">গ্রহণের তারিখ</Label>
                <Input 
                  id="editDate" 
                  type="date" 
                  value={loanForm.date}
                  onChange={e => setLoanForm({...loanForm, date: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editDueDate">পরিশোধের তারিখ</Label>
                <Input 
                  id="editDueDate" 
                  type="date" 
                  value={loanForm.dueDate}
                  onChange={e => setLoanForm({...loanForm, dueDate: e.target.value})}
                />
              </div>
            </div>
            <div className="flex items-center space-x-2 py-2">
              <Checkbox 
                id="editIsShared" 
                checked={loanForm.isShared} 
                onCheckedChange={(checked) => setLoanForm({...loanForm, isShared: checked as boolean})} 
              />
              <Label htmlFor="editIsShared" className="cursor-pointer">শেয়ার্ড ক্যাশবুক (Shared)</Label>
            </div>
            <div className="space-y-2">
              <Label htmlFor="editNote">নোট</Label>
              <Input 
                id="editNote" 
                value={loanForm.note}
                onChange={e => setLoanForm({...loanForm, note: e.target.value})}
              />
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full bg-primary mt-2">আপডেট করুন</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
