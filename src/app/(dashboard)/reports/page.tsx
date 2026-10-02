import { BarChart3, TrendingUp, Users, BookOpen } from "lucide-react";

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-6">
      
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Campus Analytics</h1>
        <p className="text-sm text-gray-500">Global performance, attendance, and financial reports.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-white p-4 shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
              <Users className="h-5 w-5" />
            </div>
            <p className="font-medium text-gray-500">Avg Attendance</p>
          </div>
          <div className="mt-4 flex items-end gap-2">
            <h3 className="text-3xl font-black text-gray-900 dark:text-white">94.2%</h3>
            <span className="mb-1 flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-3 w-3" /> +1.2%
            </span>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-4 shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <p className="font-medium text-gray-500">School GPA Avg</p>
          </div>
          <div className="mt-4 flex items-end gap-2">
            <h3 className="text-3xl font-black text-gray-900 dark:text-white">3.2</h3>
            <span className="mb-1 flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-3 w-3" /> +0.1
            </span>
          </div>
        </div>
      </div>

      <div className="flex h-96 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="text-center">
          <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">Detailed Charts Coming Soon</h3>
          <p className="mt-1 text-sm text-gray-500">The reporting engine is currently indexing historical data.</p>
        </div>
      </div>

    </div>
  );
}

