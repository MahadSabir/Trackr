# Trackr — Client OS (Instruction Documentation)

## Overview
**Trackr** (formerly WriteDesk) is a full-stack bookkeeping and client management web application tailored for small academic writing and freelancing teams. Designed with a strict "Sleek Interface" aesthetic that prioritizes sharp, high-contrast typography, crisp borders, and dedicated workflow state tracking.

## Technical Stack
* **Frontend:** React (Vite), React Router DOM v6
* **Styling:** Tailwind CSS + shadcn/ui components
* **Typography:** Inter (main UI font), JetBrains Mono / Archivo Black (logo/lockups)
* **Backend Backend/Auth/Storage:** Supabase
* **Hosting:** Intended for Vercel / Cloud Run
* **Date Utilities:** `date-fns`
* **Icons:** `lucide-react`

## Supabase Schema & Structure
The Supabase database encapsulates standard relational CRM + Bookkeeping:
1. **workspaces**: Multi-tenant isolation (Defaults to 'Main Workspace' for team).
2. **user_profiles**: Bound to `auth.users`, stores user names and avatars.
3. **clients**: Stores client CRM data (Institution, Notes, Status).
4. **assignments**: Core work tasks (Deadlines, statuses ranging from 'new' to 'cleared').
5. **payments**: Financial ledger bound to assignments and clients.
6. **expenses**: Generic team expense logging.

*Note: Triggers automatically provision User Profiles and join them to a Workspace on signup.*

## System Pages & Capabilities (CRUD)
The app is fully routable via React Router and possesses functioning dynamic CRUD interactions with Supabase across these modules:
*   **Authentication (`/auth`)**: Supabase Auth (Email + Password) login and registration. Includes Trackr styling.
*   **Dashboard (`/dashboard`)**: Dynamically fetches the current month's revenue, active assignments, and splits overdue/upcoming deadlines into specific data-table styled widgets.
*   **Assignments (`/assignments` & `/assignments/:id`)**: Browse workflows, sort by status. Detailed view allows updating statuses, deadlines, and auto-generates underlying Pending Payment ledger entries if payment amounts are assigned.
*   **Clients (`/clients` & `/clients/:id`)**: Full CRUD for clients. Client Detail view aggregations past assignments & revenue inside an overview table. Notes support inline updates.
*   **Payments (`/payments`)**: Filterable display parsing 'pending', 'overdue' and 'cleared' states. Overdue status dynamically calculated against the due_date vs today.
*   **Calendar (`/calendar`)**: Real-time month-grid view grouping assignments and payments onto specific calendar days.
*   **Expenses (`/expenses`)**: Standard ledger allowing teams to track external tool costs or fees.
*   **Workload (`/workload`)**: Side-by-side capacity view mapping active jobs directly to `user_profiles`.

## Design System Rules
When generating components or updating the interface, **STRICTLY FOLLOW THESE RULES**:
*   **Color Palette:**
    *   Background: `#F8F9FB`
    *   Cards/Containers/Sidebar: `#FFFFFF`
    *   Text (Main): `#374151`
    *   Text (Dim): `#6B7280`
    *   Borders: `#E5E7EB`
    *   Primary Accent: `#000000`
    *   Accent Soft (Highlights): `#F3F4F6`
    *   Red (Urgent/Overdue): `#EF4444`
    *   Amber (Due Soon): `#F59E0B`
    *   Green (Success/Cleared): `#10B981`
*   **Gradients & Shadows:** NO GRADIENTS. Shadows should be strictly flat or near-invisible `shadow-[0_1px_3px_rgba(0,0,0,0.02)]`. No heavy dropshadows.
*   **Borders & Radii:** Explicit uses of 1px `#E5E7EB` boundaries. Standard rounding is `rounded-[8px]` for inputs/buttons and `rounded-[12px]` for large structural cards/panels.
*   **Tables:** Tables emulate a spreadsheet look. `th` elements must be `#FAFAFA` with text `#6B7280`. `td` elements have simple bottom borders.
*   **Status Pills:**
    *   In Progress/Active: `bg-[#E0E7FF] text-[#4338CA]`
    *   Review/Pending: `bg-[#FEF3C7] text-[#92400E]`
    *   Urgent/Overdue: `bg-[#FEE2E2] text-[#B91C1C]`
    *   Cleared/Done: `bg-[#D1FAE5] text-[#065F46]`

## Branding
*   **Name:** Trackr
*   **Lockup Format:** Black SVG architectural Cursor Mark alongside tracking-tight uppercase "TRACKR".

## Recent Changes Log
*   Update applied: Initialized instruction.md baseline.
*   Update applied: Renamed application from WriteDesk to Trackr across metadata/manifests.
*   Update applied: Migrated app layout styling to new rigid 'Sleek Interface' with explicit `#HEX` code overrides.
*   Update applied: Replaced generic logos with Trackr Stacked Lockup and Cursor Mark SVG in Sidebar and Auth forms.
*   Update applied: Verified and re-wrote Database SQL to bypass parsing errors for Supabase execution.
*   Update applied: Changed UI accent color globally from slate-blue to monochrome (black/white) scheme. Minimized logo SVG spacing in AuthPage and AppLayout.
*   Update applied: In AppLayout, the top-right profile header is now completely dynamic, fetching the logged-in user's profile and generating their initials directly from Supabase upon mount.
*   Update applied: Integrated `recharts` into the Reports page to dynamically display a stacked financial column chart over the previous 6 months (aggregating Cleared, Pending, and Overdue statuses).
*   Update applied: Added a complete system-wide Dark/Light Theme toggle to `AppLayout` leveraging `dark:` Tailwind classes against all previously explicit HEX codes. SVGs react instantly via `dark:fill-[#FFFFFF]`.
*   Update applied: Notifications in the Sidebar Header are now dynamic! It pings the database for 'overdue' payments, lights up a red bell indicator, and injects actionable alerts inside a dropdown popover.
*   Update applied: Dashboard Workload meter is now 100% dynamic, mapping completion percentage against `activeAssignments`.

*(Note for AI: When making future changes, append the exact updates made to the "Recent Changes Log" block above to maintain synchronization.)*
