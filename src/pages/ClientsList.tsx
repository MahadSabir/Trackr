import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Search, Plus, ExternalLink } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';

export default function ClientsList() {
  const { category } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Form State
  const [newClient, setNewClient] = useState({
    name: '',
    category: 'university',
    institution_name: '',
    department_subject: '',
    contact_info: '',
    preferred_communication: 'whatsapp',
    status: 'active',
  });

  useEffect(() => {
    fetchClients();
  }, [category]);

  const fetchClients = async () => {
    setLoading(true);
    try {
      let query = supabase.from('clients').select('*').order('name');
      if (category) {
        query = query.eq('category', category);
      }
      const { data, error } = await query;
      if (error) throw error;
      setClients(data || []);
    } catch (error: any) {
      /* No static fallback */
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // In a real app we need the workspace_id. Let's try to get it.
      const { data: workspaces } = await supabase.from('workspaces').select('id').eq('type', 'shared').limit(1);
      const workspaceId = workspaces?.[0]?.id;

      if (!workspaceId) {
        toast.error("No shared workspace found. Please check setup.");
        return;
      }

      const { data, error } = await supabase.from('clients').insert([{ ...newClient, workspace_id: workspaceId }]).select();
      if (error) throw error;
      
      toast.success("Client created successfully");
      setIsDialogOpen(false);
      fetchClients();
    } catch (error: any) {
      toast.error(error.message || "Failed to create client");
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.institution_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#374151] dark:text-[#F3F4F6]">
            {category ? `${category.charAt(0).toUpperCase() + category.slice(1)} Clients` : 'All Clients'}
          </h2>
          <p className="text-[#6B7280] dark:text-[#9CA3AF] mt-1">Manage your client database and see their status</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]">
              <Plus className="mr-2 h-4 w-4" /> Add Client
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Client</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateClient} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={newClient.category} onValueChange={v => setNewClient({...newClient, category: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="university">University</SelectItem>
                      <SelectItem value="college">College</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={newClient.status} onValueChange={v => setNewClient({...newClient, status: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="lead">Lead</SelectItem>
                      <SelectItem value="dormant">Dormant</SelectItem>
                      <SelectItem value="blacklisted">Blacklisted</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="institution">Institution Name</Label>
                <Input id="institution" value={newClient.institution_name} onChange={e => setNewClient({...newClient, institution_name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact">Contact Info</Label>
                <Input id="contact" value={newClient.contact_info} onChange={e => setNewClient({...newClient, contact_info: e.target.value})} />
              </div>
              <Button type="submit" className="w-full bg-[#000000] dark:bg-[#FFFFFF] text-[#FFFFFF] dark:text-[#000000] hover:bg-[#333333] dark:hover:bg-[#E5E7EB]">Save Client</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
          <Input 
            placeholder="Search clients..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="bg-[#FFFFFF] dark:bg-[#1E1E1E] rounded-xl border border-[#E5E7EB] dark:border-[#333333] overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-[#FAFAFA] dark:bg-[#111111]">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Institution</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : filteredClients.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-[#6B7280] dark:text-[#9CA3AF]">No clients found.</TableCell></TableRow>
            ) : (
              filteredClients.map((client) => (
                <TableRow key={client.id} className="hover:bg-[#FAFAFA] dark:bg-[#111111]">
                  <TableCell className="font-medium text-[#374151] dark:text-[#F3F4F6]">{client.name}</TableCell>
                  <TableCell className="text-[#6B7280] dark:text-[#9CA3AF]">{client.institution_name || '-'}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize text-[#6B7280] dark:text-[#9CA3AF] bg-[#FAFAFA] dark:bg-[#111111]">
                      {client.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[#6B7280] dark:text-[#9CA3AF]">{client.contact_info}</TableCell>
                  <TableCell>
                    <Badge 
                      variant="secondary" 
                      className={`capitalize ${
                        client.status === 'active' ? 'bg-green-100 text-green-800 hover:bg-green-100' :
                        client.status === 'lead' ? 'bg-amber-100 text-amber-800 hover:bg-amber-100' :
                        client.status === 'blacklisted' ? 'bg-red-100 text-red-800 hover:bg-red-100' :
                        'bg-slate-100 text-slate-800 dark:text-[#F3F4F6] hover:bg-slate-100'
                      }`}
                    >
                      {client.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => navigate(`/clients/detail/${client.id}`)}>
                      View <ExternalLink className="ml-2 h-4 w-4" />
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
