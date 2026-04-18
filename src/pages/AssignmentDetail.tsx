import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Textarea } from '../../components/ui/textarea';
import { ArrowLeft, Save } from 'lucide-react';

export default function AssignmentDetail({ isNew }: { isNew?: boolean }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  
  const [assignment, setAssignment] = useState({
    title: '',
    client_id: '',
    subject_course: '',
    type_of_work: 'essay',
    word_count: 0,
    deadline: '',
    status: 'new',
    payment_amount: 0,
    payment_due_date: '',
    notes: '',
  });

  useEffect(() => {
    fetchClients();
    if (!isNew && id) {
      fetchAssignment();
    }
  }, [id, isNew]);

  const fetchClients = async () => {
    const { data } = await supabase.from('clients').select('id, name');
    if (data) setClients(data);
  };

  const fetchAssignment = async () => {
    try {
      const { data, error } = await supabase.from('assignments').select('*').eq('id', id).single();
      if (error) throw error;
      if (data) {
        setAssignment({
          ...data,
          deadline: data.deadline ? new Date(data.deadline).toISOString().slice(0,16) : '',
          payment_due_date: data.payment_due_date || ''
        });
      }
    } catch {
      /* Removed loading error toast */
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      let workspaceId = null;
      
      if (isNew) {
        const { data: workspaces } = await supabase.from('workspaces').select('id').eq('type', 'shared').limit(1);
        workspaceId = workspaces?.[0]?.id;
        if (!workspaceId) throw new Error("No shared workspace found");
      }

      const payload = {
        title: assignment.title,
        client_id: assignment.client_id,
        subject_course: assignment.subject_course,
        type_of_work: assignment.type_of_work,
        word_count: assignment.word_count,
        deadline: assignment.deadline ? new Date(assignment.deadline).toISOString() : null,
        status: assignment.status,
        payment_amount: assignment.payment_amount,
        payment_due_date: assignment.payment_due_date || null,
        notes: assignment.notes,
        ...(isNew && { workspace_id: workspaceId })
      };

      if (isNew) {
        const { data, error } = await supabase.from('assignments').insert([payload]).select().single();
        if (error) throw error;
        
        // Auto-create payment record
        if (assignment.payment_amount > 0 && assignment.payment_due_date) {
          await supabase.from('payments').insert([{
            client_id: assignment.client_id,
            assignment_id: data.id,
            amount: assignment.payment_amount,
            status: 'pending',
            due_date: assignment.payment_due_date,
            workspace_id: workspaceId
          }]);
        }
        
        toast.success("Assignment created successfully");
        navigate('/assignments');
      } else {
        const { error } = await supabase.from('assignments').update(payload).eq('id', id);
        if (error) throw error;
        toast.success("Assignment updated");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(-1)} className="p-2 h-auto text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#374151] dark:text-[#F3F4F6] rounded-full">
          <ArrowLeft size={20} />
        </Button>
        <h2 className="text-2xl font-bold tracking-tight text-[#374151] dark:text-[#F3F4F6]">
          {isNew ? 'New Assignment' : 'Edit Assignment'}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card className="rounded-2xl border-[#E5E7EB] dark:border-[#333333] shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Core Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={assignment.title} onChange={e => setAssignment({...assignment, title: e.target.value})} placeholder="e.g. History 101 Final Essay" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Client</Label>
                  <Select value={assignment.client_id} onValueChange={v => setAssignment({...assignment, client_id: v})}>
                    <SelectTrigger><SelectValue placeholder="Select client" /></SelectTrigger>
                    <SelectContent>
                      {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Type of Work</Label>
                  <Select value={assignment.type_of_work} onValueChange={v => setAssignment({...assignment, type_of_work: v})}>
                    <SelectTrigger className="capitalize"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['essay', 'research_paper', 'dissertation_chapter', 'report', 'case_study', 'technical_writing', 'blog_post', 'other'].map(t => (
                        <SelectItem key={t} value={t} className="capitalize">{t.replace('_', ' ')}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Subject/Course</Label>
                  <Input value={assignment.subject_course} onChange={e => setAssignment({...assignment, subject_course: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Word Count</Label>
                  <Input type="number" value={assignment.word_count || ''} onChange={e => setAssignment({...assignment, word_count: parseInt(e.target.value) || 0})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notes & Instructions</Label>
                <Textarea value={assignment.notes} onChange={e => setAssignment({...assignment, notes: e.target.value})} className="min-h-[120px]" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="rounded-2xl border-[#E5E7EB] dark:border-[#333333] shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Status & Deadlines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={assignment.status} onValueChange={v => setAssignment({...assignment, status: v})}>
                  <SelectTrigger className="capitalize"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['new', 'brief_received', 'in_progress', 'under_review', 'revision', 'delivered', 'completed'].map(t => (
                      <SelectItem key={t} value={t} className="capitalize">{t.replace('_', ' ')}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Deadline</Label>
                <Input type="datetime-local" value={assignment.deadline} onChange={e => setAssignment({...assignment, deadline: e.target.value})} />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-[#E5E7EB] dark:border-[#333333] shadow-sm border-l-4 border-l-[#000000]">
            <CardHeader>
              <CardTitle className="text-lg">Payment Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Amount ($)</Label>
                <Input type="number" step="0.01" value={assignment.payment_amount || ''} onChange={e => setAssignment({...assignment, payment_amount: parseFloat(e.target.value) || 0})} />
              </div>
              <div className="space-y-2">
                <Label>Payment Due Date</Label>
                <Input type="date" value={assignment.payment_due_date} onChange={e => setAssignment({...assignment, payment_due_date: e.target.value})} />
              </div>
              {isNew && (
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">A pending payment record will be automatically generated upon save.</p>
              )}
            </CardContent>
          </Card>
          
          <Button onClick={handleSave} disabled={saving || !assignment.title} className="w-full bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]">
            <Save className="w-4 h-4 mr-2" /> {saving ? 'Saving...' : 'Save Assignment'}
          </Button>
        </div>
      </div>
    </div>
  );
}
