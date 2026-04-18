import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Search, Plus, ExternalLink, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { isPast, isToday, addDays, isBefore } from 'date-fns';

export default function AssignmentsList({ view, userId }: { view: string, userId?: string }) {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAssignments();
  }, [view, userId]);

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      let query = supabase.from('assignments').select('*, clients(name)');
      
      if (view === 'my' && userId) {
        query = query.eq('assigned_to', userId);
      }
      if (view === 'deadlines') {
        query = query.order('deadline', { ascending: true }).not('deadline', 'is', null);
      } else {
        query = query.order('created_at', { ascending: false });
      }

      const { data, error } = await query;
      if (error) throw error;
      setAssignments(data || []);
    } catch (error: any) {
      console.error("Failed to load assignments.", error);
    } finally {
      setLoading(false);
    }
  };

  const getDeadlineColor = (deadlineStr: string) => {
    if (!deadlineStr) return 'text-[#6B7280] dark:text-[#9CA3AF]';
    const date = new Date(deadlineStr);
    if (isPast(date) && !isToday(date)) return 'text-red-600 font-bold';
    if (isToday(date)) return 'text-red-600 font-bold';
    if (isBefore(date, addDays(new Date(), 3))) return 'text-amber-600 font-bold';
    return 'text-green-600';
  };

  const filteredAssignments = assignments.filter(a => 
    a.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.clients?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#374151] dark:text-[#F3F4F6]">
            {view === 'my' ? 'My Assignments' : view === 'deadlines' ? 'Deadline Tracker' : 'All Assignments'}
          </h2>
          <p className="text-[#6B7280] dark:text-[#9CA3AF] mt-1">Manage all writing projects and trace their progression</p>
        </div>
        <Button onClick={() => navigate('/assignments/new')} className="bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]">
          <Plus className="mr-2 h-4 w-4" /> New Assignment
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#9CA3AF]" size={16} />
          <Input 
            placeholder="Search assignments or clients..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-9 border-[#E5E7EB] dark:border-[#333333] bg-[#FFFFFF] dark:bg-[#1E1E1E] text-[#374151] dark:text-[#F3F4F6]"
          />
        </div>
      </div>

      <div className="bg-[#FFFFFF] dark:bg-[#1E1E1E] rounded-xl border border-[#E5E7EB] dark:border-[#333333] overflow-hidden shadow-sm transition-colors duration-200">
        <Table>
          <TableHeader className="bg-[#FAFAFA] dark:bg-[#111111]">
            <TableRow className="border-[#E5E7EB] dark:border-[#333333] hover:bg-transparent">
              <TableHead className="text-[#6B7280] dark:text-[#9CA3AF]">Title</TableHead>
              <TableHead className="text-[#6B7280] dark:text-[#9CA3AF]">Client</TableHead>
              <TableHead className="text-[#6B7280] dark:text-[#9CA3AF]">Type</TableHead>
              <TableHead className="text-[#6B7280] dark:text-[#9CA3AF]">Deadline</TableHead>
              <TableHead className="text-[#6B7280] dark:text-[#9CA3AF]">Status</TableHead>
              <TableHead className="text-right text-[#6B7280] dark:text-[#9CA3AF]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow className="border-[#E5E7EB] dark:border-[#333333]"><TableCell colSpan={6} className="text-center py-8 text-[#374151] dark:text-[#F3F4F6]">Loading...</TableCell></TableRow>
            ) : filteredAssignments.length === 0 ? (
              <TableRow className="border-[#E5E7EB] dark:border-[#333333]"><TableCell colSpan={6} className="text-center py-8 text-[#6B7280] dark:text-[#9CA3AF]">No assignments found.</TableCell></TableRow>
            ) : (
              filteredAssignments.map((assignment) => (
                <TableRow key={assignment.id} className="hover:bg-[#FAFAFA] dark:bg-[#111111] dark:hover:bg-[#2A2A2A] border-[#E5E7EB] dark:border-[#333333]">
                  <TableCell className="font-medium text-[#374151] dark:text-[#F3F4F6] dark:text-[#FFFFFF]">
                    {assignment.title}
                  </TableCell>
                  <TableCell className="text-[#6B7280] dark:text-[#9CA3AF]">
                    {assignment.clients?.name || 'Unknown'}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF] capitalize">
                      {assignment.type_of_work?.replace('_', ' ')}
                    </span>
                  </TableCell>
                  <TableCell>
                    {assignment.deadline ? (
                      <div className={`flex items-center gap-1.5 text-sm ${getDeadlineColor(assignment.deadline)}`}>
                        <Clock size={14} />
                        {new Date(assignment.deadline).toLocaleDateString()}
                      </div>
                    ) : (
                      <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">No deadline</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="secondary" 
                      className="bg-[#E0E7FF] dark:bg-[#1e1b4b] text-[#4338CA] dark:text-[#818cf8] capitalize border-none"
                    >
                      {assignment.status?.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => navigate(`/assignments/${assignment.id}`)} className="text-[#374151] dark:text-[#F3F4F6]">
                      Edit <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
