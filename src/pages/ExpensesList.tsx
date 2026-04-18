import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { Plus, Receipt, Download } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';

export default function ExpensesList() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [totalExpenses, setTotalExpenses] = useState(0);

  const [newExpense, setNewExpense] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    category: 'other',
    amount: 0,
    notes: '',
  });

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('expenses').select('*').order('date', { ascending: false });
      if (error) throw error;
      setExpenses(data || []);
      setTotalExpenses((data || []).reduce((sum, e) => sum + Number(e.amount), 0));
    } catch {
      /* Removed loading error toast */
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data: workspaces } = await supabase.from('workspaces').select('id').eq('type', 'shared').limit(1);
      const workspaceId = workspaces?.[0]?.id;
      if (!workspaceId) throw new Error("No shared workspace found");

      const { error } = await supabase.from('expenses').insert([{ ...newExpense, workspace_id: workspaceId }]);
      if (error) throw error;
      toast.success("Expense logged");
      setIsDialogOpen(false);
      fetchExpenses();
    } catch {
      toast.error("Failed to save expense");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#374151] dark:text-[#F3F4F6]">Expenses</h2>
          <p className="text-[#6B7280] dark:text-[#9CA3AF] mt-1">Track business expenses and subcontractors</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]">
              <Plus className="mr-2 h-4 w-4" /> Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log New Expense</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={newExpense.date} onChange={e => setNewExpense({...newExpense, date: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input type="number" step="0.01" value={newExpense.amount || ''} onChange={e => setNewExpense({...newExpense, amount: parseFloat(e.target.value) || 0})} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={newExpense.category} onValueChange={v => setNewExpense({...newExpense, category: v})}>
                  <SelectTrigger className="capitalize"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['software', 'internet', 'subcontractor', 'stationery', 'marketing', 'other'].map(c => (
                      <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]">Save Expense</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-[#FFFFFF] dark:bg-[#1E1E1E] rounded-xl border border-[#E5E7EB] dark:border-[#333333] p-6 flex items-center justify-between shadow-sm">
        <div>
           <p className="text-sm font-medium text-[#6B7280] dark:text-[#9CA3AF]">Total Expenses (All Time)</p>
           <p className="text-3xl font-bold text-[#374151] dark:text-[#F3F4F6]">${totalExpenses.toFixed(2)}</p>
        </div>
        <Receipt className="text-slate-200 w-16 h-16" />
      </div>

      <div className="bg-[#FFFFFF] dark:bg-[#1E1E1E] rounded-xl border border-[#E5E7EB] dark:border-[#333333] overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-[#FAFAFA] dark:bg-[#111111]">
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : expenses.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-[#6B7280] dark:text-[#9CA3AF]">No expenses recorded.</TableCell></TableRow>
            ) : (
              expenses.map((expense) => (
                <TableRow key={expense.id} className="hover:bg-[#FAFAFA] dark:bg-[#111111]">
                  <TableCell>{new Date(expense.date).toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium text-[#374151] dark:text-[#F3F4F6]">{expense.description}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize bg-[#FAFAFA] dark:bg-[#111111]">{expense.category}</Badge>
                  </TableCell>
                  <TableCell className="font-mono font-medium text-right">${expense.amount}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
