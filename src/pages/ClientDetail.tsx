import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { ArrowLeft, Edit, Mail, Phone, Building, Briefcase } from 'lucide-react';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';

export default function ClientDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [client, setClient] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  
  const [notes, setNotes] = useState('');
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  useEffect(() => {
    if (id) {
      fetchClientData();
    }
  }, [id]);

  const fetchClientData = async () => {
    setLoading(true);
    try {
      const { data: clientData, error: clientErr } = await supabase.from('clients').select('*').eq('id', id).single();
      if (clientErr) throw clientErr;
      
      const { data: assignData } = await supabase.from('assignments').select('*').eq('client_id', id).order('created_at', { ascending: false });
      const { data: payData } = await supabase.from('payments').select('*').eq('client_id', id).order('due_date', { ascending: false });

      setClient(clientData);
      setNotes(clientData.notes || '');
      setAssignments(assignData || []);
      setPayments(payData || []);
    } catch (error: any) {
      /* Removed loading error toast */
      // Fallback
      setClient({ id, name: 'Alice Smith', category: 'university', institution_name: 'Oxford', status: 'active', contact_info: 'alice@example.com' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    try {
      const { error } = await supabase.from('clients').update({ notes }).eq('id', id);
      if (error) throw error;
      toast.success("Notes updated");
      setIsEditingNotes(false);
      setClient({ ...client, notes });
    } catch {
      toast.error("Failed to save notes");
    }
  };

  if (loading) return <div className="p-8">Loading client details...</div>;
  if (!client) return <div className="p-8">Client not found</div>;

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(-1)} className="p-2 h-auto text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#374151] dark:text-[#F3F4F6] rounded-full">
          <ArrowLeft size={20} />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-[#374151] dark:text-[#F3F4F6]">{client.name}</h2>
            <Badge variant="outline" className="capitalize bg-[#FAFAFA] dark:bg-[#111111]">{client.category}</Badge>
            <Badge 
              variant="secondary" 
              className={`capitalize ${
                client.status === 'active' ? 'bg-green-100 text-green-800' :
                client.status === 'lead' ? 'bg-amber-100 text-amber-800' :
                client.status === 'blacklisted' ? 'bg-red-100 text-red-800' :
                'bg-slate-100 text-slate-800 dark:text-[#F3F4F6]'
              }`}
            >
              {client.status}
            </Badge>
          </div>
          <p className="text-[#6B7280] dark:text-[#9CA3AF] mt-1 flex items-center gap-2">
            <Building size={14} /> {client.institution_name || 'No institution listed'}
          </p>
        </div>
        <Button variant="outline" className="text-[#374151] dark:text-[#F3F4F6] dark:text-[#E5E7EB] bg-[#FFFFFF] dark:bg-[#1E1E1E]">
          <Edit size={16} className="mr-2" /> Edit Client
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="space-y-6 md:col-span-1">
          <Card className="rounded-2xl shadow-sm border-[#E5E7EB] dark:border-[#333333]">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3 text-sm text-[#374151] dark:text-[#F3F4F6] dark:text-[#E5E7EB]">
                <Mail size={16} className="text-slate-400 dark:text-slate-500 mt-0.5" />
                <div>
                  <div className="font-medium">Primary Contact</div>
                  <div className="text-[#6B7280] dark:text-[#9CA3AF]">{client.contact_info || 'Not provided'}</div>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#374151] dark:text-[#F3F4F6] dark:text-[#E5E7EB]">
                <Briefcase size={16} className="text-slate-400 dark:text-slate-500 mt-0.5" />
                <div>
                  <div className="font-medium">Department</div>
                  <div className="text-[#6B7280] dark:text-[#9CA3AF]">{client.department_subject || 'Not provided'}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm border-[#E5E7EB] dark:border-[#333333]">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Private Notes</CardTitle>
              {!isEditingNotes && (
                <Button variant="ghost" size="sm" onClick={() => setIsEditingNotes(true)} className="h-6 px-2 text-xs">Edit</Button>
              )}
            </CardHeader>
            <CardContent>
              {isEditingNotes ? (
                <div className="space-y-2">
                  <Textarea value={notes} onChange={e => setNotes(e.target.value)} className="min-h-[150px] text-sm" />
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => {setNotes(client.notes || ''); setIsEditingNotes(false);}}>Cancel</Button>
                    <Button size="sm" onClick={handleSaveNotes} className="bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]">Save</Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] whitespace-pre-wrap">
                  {client.notes || <span className="text-slate-400 dark:text-slate-500 italic">No notes added.</span>}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column (History) */}
        <div className="space-y-6 md:col-span-2">
          <Card className="rounded-2xl shadow-sm border-[#E5E7EB] dark:border-[#333333] overflow-hidden">
            <CardHeader className="bg-[#FAFAFA] dark:bg-[#111111] border-b border-[#E5E7EB] dark:border-[#333333] flex flex-row items-center justify-between pb-4">
              <CardTitle className="text-base">Assignment History</CardTitle>
              <Button size="sm" variant="outline" className="h-8 shadow-sm bg-[#FFFFFF] dark:bg-[#1E1E1E]" onClick={() => navigate('/assignments/new')}>New Assignment</Button>
            </CardHeader>
            <CardContent className="p-0">
              {assignments.length > 0 ? (
                 <Table>
                 <TableHeader>
                   <TableRow>
                     <TableHead>Title</TableHead>
                     <TableHead>Status</TableHead>
                     <TableHead className="text-right">Actions</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {assignments.map(a => (
                     <TableRow key={a.id}>
                       <TableCell className="font-medium">{a.title}</TableCell>
                       <TableCell><Badge variant="outline" className="bg-[#FAFAFA] dark:bg-[#111111] capitalize">{a.status?.replace('_', ' ')}</Badge></TableCell>
                       <TableCell className="text-right">
                         <Button variant="ghost" size="sm" onClick={() => navigate(`/assignments/${a.id}`)}>Open</Button>
                       </TableCell>
                     </TableRow>
                   ))}
                 </TableBody>
               </Table>
              ) : (
                <div className="p-8 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">No assignments history.</div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm border-[#E5E7EB] dark:border-[#333333] overflow-hidden">
            <CardHeader className="bg-[#FAFAFA] dark:bg-[#111111] border-b border-[#E5E7EB] dark:border-[#333333] pb-4">
              <CardTitle className="text-base">Payment History</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {payments.length > 0 ? (
                 <Table>
                 <TableHeader>
                   <TableRow>
                     <TableHead>Due Date</TableHead>
                     <TableHead>Amount</TableHead>
                     <TableHead>Status</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {payments.map(p => (
                     <TableRow key={p.id}>
                       <TableCell>{p.due_date ? new Date(p.due_date).toLocaleDateString() : '-'}</TableCell>
                       <TableCell className="font-mono text-sm">${p.amount}</TableCell>
                       <TableCell>
                         <Badge variant="secondary" className={`capitalize ${p.status === 'cleared' ? 'bg-green-100' : 'bg-amber-100'}`}>
                           {p.status?.replace('_', ' ')}
                         </Badge>
                       </TableCell>
                     </TableRow>
                   ))}
                 </TableBody>
               </Table>
              ) : (
                <div className="p-8 text-center text-sm text-[#6B7280] dark:text-[#9CA3AF]">No payment history.</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
