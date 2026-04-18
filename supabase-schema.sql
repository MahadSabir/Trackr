-- WriteDesk Supabase Schema

-- Users table extension (Supabase Auth built-in handles base users)
-- Create a trigger to auto-create public user profiles

CREATE TABLE public.user_profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  display_photo_url text,
  role_label text default 'Member',
  notification_prefs jsonb default '{"email": true, "in_app": true}'::jsonb,
  created_at timestamptz default now()
);

-- Workspaces
CREATE TYPE workspace_type AS ENUM ('private', 'shared');

CREATE TABLE public.workspaces (
  id uuid default gen_random_uuid() primary key,
  type workspace_type not null,
  owner_id uuid references auth.users(id) on delete cascade nullable,
  created_at timestamptz default now()
);

-- Clients
CREATE TYPE client_category AS ENUM ('university', 'college');
CREATE TYPE comm_method AS ENUM ('whatsapp', 'email', 'phone', 'other');
CREATE TYPE client_status AS ENUM ('active', 'dormant', 'lead', 'blacklisted');

CREATE TABLE public.clients (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  category client_category not null default 'university',
  institution_name text,
  department_subject text,
  contact_info text,
  preferred_communication comm_method default 'whatsapp',
  status client_status default 'active',
  date_added timestamptz default now(),
  notes text,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Assignments
CREATE TYPE assignment_type AS ENUM ('essay', 'research_paper', 'dissertation_chapter', 'report', 'case_study', 'technical_writing', 'blog_post', 'other');
CREATE TYPE assignment_status AS ENUM ('new', 'brief_received', 'in_progress', 'under_review', 'revision', 'delivered', 'completed');
CREATE TYPE payment_status_enum AS ENUM ('unpaid', 'partially_paid', 'paid', 'pending', 'overdue', 'partially_cleared', 'cleared');

CREATE TABLE public.assignments (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  client_id uuid references public.clients(id) on delete cascade not null,
  subject_course text,
  type_of_work assignment_type default 'essay',
  word_count integer,
  deadline timestamptz,
  assigned_to uuid references auth.users(id) on delete set null,
  status assignment_status default 'new',
  payment_amount numeric default 0.00,
  payment_status payment_status_enum default 'unpaid',
  payment_due_date date,
  notes text,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Payments
CREATE TYPE payment_method_enum AS ENUM ('bank_transfer', 'cash', 'jazzCash_easypaisa', 'other');

CREATE TABLE public.payments (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references public.clients(id) on delete cascade not null,
  assignment_id uuid references public.assignments(id) on delete set null,
  amount numeric not null,
  amount_paid numeric default 0.00,
  status payment_status_enum default 'pending',
  due_date date,
  date_cleared date,
  payment_method payment_method_enum,
  last_reminded timestamptz,
  notes text,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Expenses
CREATE TYPE expense_category AS ENUM ('software', 'internet', 'subcontractor', 'stationery', 'marketing', 'other');

CREATE TABLE public.expenses (
  id uuid default gen_random_uuid() primary key,
  date date not null,
  description text not null,
  category expense_category not null default 'other',
  amount numeric not null,
  paid_by uuid references auth.users(id) on delete set null,
  receipt_url text,
  notes text,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS Setup (Row Level Security)
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- Note: The following rules give full access to shared workspaces and lock private workspaces to their owners.
-- Be sure to deploy this in Supabase!

-- Set up a trigger to automatically create a user profile when a new auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger as $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, display_photo_url)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  
  -- Create a private workspace for the new user automatically
  INSERT INTO public.workspaces (type, owner_id)
  VALUES ('private', new.id);
  
  -- Check if a shared workspace exists, if not, create one
  IF NOT EXISTS (SELECT 1 FROM public.workspaces WHERE type = 'shared') THEN
    INSERT INTO public.workspaces (type) VALUES ('shared');
  END IF;

  RETURN new;
END;
$$ language plpgsql security definer;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Policies Helper: You will need more advanced granular RLS depending on exact security goals, these are the requested baseline.
CREATE POLICY "Users can view their own profile" ON public.user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.user_profiles FOR UPDATE USING (auth.uid() = id);

-- Workspaces Policies
CREATE POLICY "Users can view shared or their own private workspaces" ON public.workspaces FOR SELECT 
  USING (type = 'shared' OR owner_id = auth.uid());

-- Clients Policies
CREATE POLICY "View clients in allowed workspaces" ON public.clients FOR SELECT 
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE type = 'shared' OR owner_id = auth.uid()));
CREATE POLICY "Modify clients in allowed workspaces" ON public.clients FOR ALL 
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE type = 'shared' OR owner_id = auth.uid()));

-- Assignments Policies
CREATE POLICY "View assignments in allowed workspaces" ON public.assignments FOR SELECT 
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE type = 'shared' OR owner_id = auth.uid()));
CREATE POLICY "Modify assignments in allowed workspaces" ON public.assignments FOR ALL 
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE type = 'shared' OR owner_id = auth.uid()));

-- Payments Policies
CREATE POLICY "View payments in allowed workspaces" ON public.payments FOR SELECT 
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE type = 'shared' OR owner_id = auth.uid()));
CREATE POLICY "Modify payments in allowed workspaces" ON public.payments FOR ALL 
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE type = 'shared' OR owner_id = auth.uid()));

-- Expenses Policies
CREATE POLICY "View expenses in allowed workspaces" ON public.expenses FOR SELECT 
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE type = 'shared' OR owner_id = auth.uid()));
CREATE POLICY "Modify expenses in allowed workspaces" ON public.expenses FOR ALL 
  USING (workspace_id IN (SELECT id FROM public.workspaces WHERE type = 'shared' OR owner_id = auth.uid()));
