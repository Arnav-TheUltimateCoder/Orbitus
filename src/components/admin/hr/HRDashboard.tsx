"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Users, IndianRupee, Search, Calendar, Briefcase, Plus, FileText, CheckCircle2, Building2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const DEMO_EMPLOYEES = [
  { id: "e1", employee_code: "EMP-001", department_id: "Academics", designation: "Senior Teacher", joining_date: "2020-05-10", basic_salary: 45000, users: { email: "john.doe@orbitus.edu", phone: "9876543210" } },
  { id: "e2", employee_code: "EMP-002", department_id: "Administration", designation: "HR Manager", joining_date: "2021-08-15", basic_salary: 55000, users: { email: "admin@orbitus.edu", phone: "8765432109" } }
];

const DEMO_PAYROLL = [
  { id: "p1", employee_id: "e1", month: "2023-10", basic_pay: 45000, allowances: 5000, deductions: 2000, employee_profiles: { employee_code: "EMP-001", designation: "Senior Teacher", users: { email: "john.doe@orbitus.edu" } } },
  { id: "p2", employee_id: "e2", month: "2023-10", basic_pay: 55000, allowances: 6000, deductions: 3000, employee_profiles: { employee_code: "EMP-002", designation: "HR Manager", users: { email: "admin@orbitus.edu" } } }
];

export function HRDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"directory" | "payroll">("directory");
  
  const [employees, setEmployees] = useState(DEMO_EMPLOYEES);
  const [payroll, setPayroll] = useState(DEMO_PAYROLL);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          setLoading(false);
          return;
        }

        const token = session.access_token;
        const headers = { Authorization: `Bearer ${token}` };

        const empRes = await fetch("http://localhost:8000/api/v1/hr/employees", { headers });
        if (empRes.ok) {
          const empData = await empRes.json();
          if (empData && empData.length > 0) setEmployees(empData);
        }

        const payRes = await fetch("http://localhost:8000/api/v1/hr/payroll", { headers });
        if (payRes.ok) {
          const payData = await payRes.json();
          if (payData && payData.length > 0) setPayroll(payData);
        }
      } catch (err) {
        console.error("Failed to fetch HR data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button onClick={() => router.push("/admin")} className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Center
          </button>
          <h1 className="text-3xl font-black tracking-tight text-slate-950 flex items-center gap-3">
            <Building2 className="w-8 h-8 text-emerald-600" /> HR & Payroll
          </h1>
          <p className="mt-1 text-sm text-slate-500">Manage employee records and payroll processing.</p>
        </div>
        
        {/* Tabs */}
        <div className="flex bg-slate-200/50 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab("directory")}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 ${activeTab === "directory" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            <Users className="w-4 h-4" /> Employee Directory
          </button>
          <button 
            onClick={() => setActiveTab("payroll")}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 ${activeTab === "payroll" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            <IndianRupee className="w-4 h-4" /> Payroll Processing
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : activeTab === "directory" ? (
        <DirectoryView employees={employees} />
      ) : (
        <PayrollView payroll={payroll} />
      )}
    </div>
  );
}

function DirectoryView({ employees }: { employees: any[] }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search employees..." 
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm outline-none"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Add Employee
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {employees.map(emp => (
          <div key={emp.id} className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-5 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm">
                  {emp.users?.email?.charAt(0).toUpperCase() || emp.employee_code.charAt(0)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{emp.users?.email?.split('@')[0] || 'Unknown'}</h3>
                  <p className="text-xs text-slate-500">{emp.employee_code}</p>
                </div>
              </div>
              <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                {emp.department_id || "General"}
              </span>
            </div>
            
            <div className="space-y-2 mt-4">
              <div className="flex items-center gap-2 text-sm">
                <Briefcase className="w-4 h-4 text-slate-400" />
                <span className="text-slate-700">{emp.designation}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-slate-700">Joined: {new Date(emp.joining_date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <IndianRupee className="w-4 h-4 text-slate-400" />
                <span className="text-slate-700">Base: ₹{emp.basic_salary?.toLocaleString() || "0"}</span>
              </div>
            </div>
          </div>
        ))}
        {employees.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 bg-white/50 rounded-2xl border border-slate-200/60 border-dashed">
            No employees found.
          </div>
        )}
      </div>
    </div>
  );
}

function PayrollView({ payroll }: { payroll: any[] }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-600" /> Recent Payroll Runs
        </h2>
        <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Process Payroll
        </button>
      </div>

      <div className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Month</th>
                <th className="px-4 py-3 text-right">Basic Pay</th>
                <th className="px-4 py-3 text-right">Allowances</th>
                <th className="px-4 py-3 text-right">Deductions</th>
                <th className="px-4 py-3 text-right font-bold text-slate-900">Net Salary</th>
                <th className="px-4 py-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {payroll.map((pay) => {
                const net = pay.basic_pay + pay.allowances - pay.deductions;
                const userEmail = pay.employee_profiles?.users?.email || "Unknown";
                return (
                  <tr key={pay.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{userEmail.split('@')[0]}</div>
                      <div className="text-xs text-slate-500">{pay.employee_profiles?.employee_code || "-"}</div>
                    </td>
                    <td className="px-4 py-3">{pay.month}</td>
                    <td className="px-4 py-3 text-right">₹{pay.basic_pay?.toLocaleString() || "0"}</td>
                    <td className="px-4 py-3 text-right text-emerald-600">+₹{pay.allowances?.toLocaleString() || "0"}</td>
                    <td className="px-4 py-3 text-right text-red-600">-₹{pay.deductions?.toLocaleString() || "0"}</td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">₹{net.toLocaleString()}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg">
                        <CheckCircle2 className="w-3 h-3" /> Paid
                      </span>
                    </td>
                  </tr>
                )
              })}
              {payroll.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">No payroll records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
