import { Users, BookOpen, Clock } from "lucide-react";

export default function ClassesPage() {
  return (
    <div className="flex flex-col gap-6">
      
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Classes</h1>
        <p className="text-sm text-gray-500">Manage your assigned sections and subjects.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[
          { grade: "9B", subject: "Physics", students: 34, time: "09:00 AM" },
          { grade: "10A", subject: "Physics", students: 35, time: "11:15 AM" },
          { grade: "11C", subject: "Advanced Mechanics", students: 28, time: "02:00 PM" },
        ].map((cls, i) => (
          <div key={i} className="flex flex-col rounded-xl border bg-white p-6 shadow-sm transition-all hover:border-emerald-500 hover:shadow-md dark:border-white/10 dark:bg-orbitus-dark">
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                <BookOpen className="h-6 w-6" />
              </div>
              <span className="rounded-full bg-gray-50 px-3 py-1 text-xs font-bold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                Grade {cls.grade}
              </span>
            </div>
            <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">{cls.subject}</h3>
            
            <div className="mt-4 flex items-center justify-between text-sm text-gray-500 border-t pt-4 dark:border-white/10">
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                <span>{cls.students} Students</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                <span>{cls.time}</span>
              </div>
            </div>
            
            <button className="mt-6 w-full rounded-lg bg-gray-900 py-2.5 text-sm font-bold text-white transition-colors hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200">
              Manage Class
            </button>
          </div>
        ))}
      </div>
      
    </div>
  );
}

