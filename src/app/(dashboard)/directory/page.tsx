import { Plus, Search, MoreVertical, ShieldAlert, GraduationCap, Users } from "lucide-react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { requireApiUser } from "@/lib/api/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ALLOWED_DIRECTORY_ROLES = new Set(["admin", "receptionist", "admissions_officer", "accountant"]);

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const activeTab = typeof searchParams.tab === "string" ? searchParams.tab : "staff";
  const queryText = typeof searchParams.q === "string" ? searchParams.q.trim().toLowerCase() : "";

  let userCtx;
  try {
    userCtx = await requireApiUser();
  } catch {
    redirect("/auth/login");
  }

  const hasAccess = userCtx.isSuperAdmin || userCtx.roles.some((r) => ALLOWED_DIRECTORY_ROLES.has(r)) || ALLOWED_DIRECTORY_ROLES.has(userCtx.role);
  if (!hasAccess) {
    redirect("/dashboard");
  }

  if (!userCtx.schoolId) {
    return (
      <div className="max-w-3xl mx-auto p-8 text-white">
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6">
          <h1 className="text-xl font-bold text-amber-300">School Workspace Not Assigned</h1>
          <p className="mt-2 text-sm text-zinc-300">
            Your account does not have an active institution membership yet. Register your school or ask an administrator to assign your role.
          </p>
        </div>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: staffData }, { data: studentsData }] = await Promise.all([
    supabase
      .from("users")
      .select("id, full_name, email, role, is_active, created_at")
      .eq("school_id", userCtx.schoolId)
      .neq("role", "student")
      .order("created_at", { ascending: false }),
    supabase
      .from("students")
      .select("id, full_name, admission_no, roll_no, is_active, status, created_at, sections(name, classes(name))")
      .eq("school_id", userCtx.schoolId)
      .order("created_at", { ascending: false }),
  ]);

  const staff = (staffData || []).filter((m: any) =>
    !queryText ||
    (m.full_name || "").toLowerCase().includes(queryText) ||
    (m.email || "").toLowerCase().includes(queryText) ||
    (m.role || "").toLowerCase().includes(queryText)
  );
  const students = (studentsData || []).filter((m: any) =>
    !queryText ||
    (m.full_name || "").toLowerCase().includes(queryText) ||
    (m.admission_no || "").toLowerCase().includes(queryText)
  );

  const displayData = activeTab === "students" ? students : staff;

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Directory</h1>
          <p className="mt-1 text-sm text-gray-500">Manage all staff, teachers, and students in your institution.</p>
        </div>
        <Link
          href={activeTab === "students" ? "/students" : "/settings"}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition-all hover:bg-emerald-700 shadow-sm"
        >
          <Plus className="h-4 w-4" /> {activeTab === "students" ? "Add Student" : "Manage Staff"}
        </Link>
      </div>

      <div className="flex gap-4 border-b border-gray-200 pb-px dark:border-white/10">
        <Link 
          href="/directory?tab=staff"
          className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${activeTab === 'staff' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
        >
          Staff & Teachers ({staff.length})
        </Link>
        <Link 
          href="/directory?tab=students"
          className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${activeTab === 'students' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
        >
          Students ({students.length})
        </Link>
      </div>

      <div className="flex-1 overflow-hidden rounded-xl border bg-white shadow-sm dark:border-white/10 dark:bg-orbitus-dark flex flex-col">
        <div className="flex items-center justify-between border-b p-4 dark:border-white/10">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder={`Search ${activeTab === "students" ? "students" : "staff"}...`}
              className="h-10 w-full rounded-lg border bg-gray-50 pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-orbitus-dark transition-colors"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-sm text-gray-600 dark:text-white/50">
            <thead className="sticky top-0 bg-gray-50 text-xs font-semibold uppercase text-gray-500 dark:bg-orbitus-dark/50 shadow-sm z-10">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">{activeTab === "students" ? "Grade" : "Role"}</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {displayData.map((member: any) => (
                <tr key={member.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 font-bold text-gray-600 dark:bg-gray-800 dark:text-white/50">
                        {((member.full_name || member.email || "?")[0]).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span>{member.full_name || member.email || "Unnamed"}</span>
                        <span className="text-xs font-normal text-gray-500">{activeTab === "students" ? member.admission_no : member.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {activeTab === "students" ? (
                       <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                         <GraduationCap className="h-3 w-3" />
                         {member.sections?.classes?.name ? `${member.sections.classes.name}${member.sections?.name ? `-${member.sections.name}` : ""}` : "Unassigned"}
                       </span>
                    ) : (
                       <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                         member.role === 'admin' 
                           ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                           : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                       }`}>
                         {member.role === 'admin' ? <ShieldAlert className="h-3 w-3" /> : <GraduationCap className="h-3 w-3" />}
                         {member.role ? (member.role.charAt(0).toUpperCase() + member.role.slice(1)) : 'Unknown'}
                       </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`flex items-center gap-1.5 text-xs font-medium ${member.is_active === false ? "text-zinc-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                      <span className={`h-2 w-2 rounded-full ${member.is_active === false ? "bg-zinc-500" : "bg-emerald-500"}`}></span> {member.is_active === false ? "Inactive" : "Active"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                      <MoreVertical className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
              
              {displayData.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="h-8 w-8 text-gray-400 mb-2" />
                      <p className="font-semibold text-gray-700 dark:text-gray-300">No {activeTab === "students" ? "students" : "staff members"} found.</p>
                      <p className="text-xs">Click 'Add {activeTab === "students" ? "Student" : "User"}' to register a new member.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

