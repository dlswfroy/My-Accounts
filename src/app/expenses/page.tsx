
"use client"

import React, { useState, useRef } from 'react';
import { useTransactions } from '@/components/providers/TransactionProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Tag, ShoppingCart, Image as ImageIcon, Users, Upload, X, Eye } from 'lucide-react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale';

export default function MyExpenses() {
  const { transactions, settings, addTransaction, deleteTransaction } = useTransactions();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    purpose: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    receiptUrl: '',
    isShared: false
  });

  const expenseTransactions = transactions.filter(t => t.type === 'expense');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Resize logic to maintain aspect ratio with a max dimension
          const MAX_SIZE = 1000;
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Compress quality to 0.6 (60%) to ensure it fits comfortably in storage
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.6);
            setFormData({ ...formData, receiptUrl: compressedDataUrl });
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const removeReceipt = () => {
    setFormData({ ...formData, receiptUrl: '' });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || !formData.category) return;

    addTransaction({
      type: 'expense',
      amount: parseFloat(formData.amount),
      category: formData.category,
      purpose: formData.purpose,
      date: formData.date,
      source: '',
      receiptUrl: formData.receiptUrl,
      isShared: formData.isShared
    });

    setFormData({
      amount: '',
      category: '',
      purpose: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      receiptUrl: '',
      isShared: false
    });
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-headline text-foreground">আমার ব্যয়</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 rounded-full w-12 h-12 p-0 shadow-lg">
              <Plus className="w-6 h-6" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[90vw] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-headline">নতুন ব্যয় যোগ করুন</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="amount">টাকার পরিমাণ</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{settings.currency}</span>
                  <Input 
                    id="amount" 
                    type="number" 
                    placeholder="0.00" 
                    className="pl-8" 
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>ধরণ</Label>
                <Select 
                  onValueChange={val => setFormData({...formData, category: val})}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="ধরণ নির্বাচন করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    {settings.expenseCategories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="purpose">উদ্দেশ্য (অপশনাল)</Label>
                <Input 
                  id="purpose" 
                  placeholder="যেমন: বাজার করা" 
                  value={formData.purpose}
                  onChange={e => setFormData({...formData, purpose: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label>রসিদ/ভাউচার আপলোড (স্বয়ংক্রিয় কমপ্রেস হবে)</Label>
                <div className="flex flex-col gap-3">
                  {!formData.receiptUrl ? (
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-muted rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-muted/30 transition-colors"
                    >
                      <Upload className="w-6 h-6 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">ছবি তুলুন বা ফাইল আপলোড করুন</span>
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        accept="image/*"
                        capture="environment"
                        onChange={handleFileChange}
                      />
                    </div>
                  ) : (
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden border">
                      <img src={formData.receiptUrl} alt="Receipt Preview" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={removeReceipt}
                        className="absolute top-2 right-2 bg-primary text-white p-1 rounded-full shadow-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2 py-2">
                <Checkbox 
                  id="isShared" 
                  checked={formData.isShared} 
                  onCheckedChange={(checked) => setFormData({...formData, isShared: checked as boolean})} 
                />
                <Label htmlFor="isShared" className="flex items-center gap-2 cursor-pointer">
                  <Users className="w-4 h-4 text-muted-foreground" /> শেয়ার্ড ক্যাশবুক (Shared)
                </Label>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">তারিখ</Label>
                <Input 
                  id="date" 
                  type="date" 
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  required
                />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 mt-2">সংরক্ষণ করুন</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {expenseTransactions.length > 0 ? (
          expenseTransactions.map((t) => (
            <div key={t.id} className="group flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all border border-transparent hover:border-primary/20">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 text-primary rounded-xl">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm">{t.category}</p>
                    {t.isShared && <Users className="w-3 h-3 text-primary" />}
                    {t.receiptUrl && (
                      <button 
                        onClick={() => {
                          setSelectedImage(t.receiptUrl!);
                          setIsPreviewOpen(true);
                        }}
                        className="p-1 hover:bg-muted rounded"
                      >
                        <ImageIcon className="w-3 h-3 text-primary" />
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(t.date), 'dd MMMM, yyyy', { locale: bn })}
                    {t.purpose && ` • ${t.purpose}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-primary">
                  -{settings.currency}{t.amount.toLocaleString()}
                </span>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-2xl max-w-[90vw]">
                    <AlertDialogHeader>
                      <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
                      <AlertDialogDescription>
                        এই ব্যয়ের রেকর্ডটি মুছে ফেলা হবে। এটি আর ফিরে পাওয়া সম্ভব নয়।
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-xl">না</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => deleteTransaction(t.id)}
                        className="bg-primary text-white rounded-xl"
                      >
                        হ্যাঁ, মুছে ফেলুন
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground opacity-50 space-y-4">
            <div className="p-6 bg-muted rounded-full">
              <Plus className="w-12 h-12" />
            </div>
            <p className="font-medium">কোন ব্যয়ের রেকর্ড নেই।</p>
          </div>
        )}
      </div>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-[500px] p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="sr-only">
            <DialogTitle>রসিদ প্রিভিউ</DialogTitle>
          </DialogHeader>
          {selectedImage && (
            <div className="relative">
              <img src={selectedImage} alt="Receipt" className="w-full h-auto max-h-[80vh] object-contain" />
              <div className="p-4 bg-white/90 absolute bottom-0 left-0 right-0 flex justify-between items-center backdrop-blur-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">রসিদ/ভাউচার প্রিভিউ</span>
                <Button variant="ghost" size="sm" onClick={() => setIsPreviewOpen(false)} className="rounded-full h-8 w-8 p-0">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
