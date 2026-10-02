import { BookOpen, TrendingUp, Award, Clock } from "lucide-react";

export default function AcademicsPage() {
  return (
    <div className="flex flex-col gap-6">
      
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Academic Performance</h1>
        <p className="text-sm text-gray-500">Track your ward's grades, assignments, and attendance.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-4 rounded-xl border bg-white p-4 shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Overall GPA</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">3.8<span className="text-sm text-gray-400">/4.0</span></p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border bg-white p-4 shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Class Rank</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">4<span className="text-sm text-gray-400">th</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Grades */}
        <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
          <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Recent Grades</h2>
          <div className="space-y-4">
            {[
              { subject: "Mathematics", task: "Mid-Term Exam", grade: "A", date: "Oct 12" },
              { subject: "Physics", task: "Lab Report 3", grade: "B+", date: "Oct 10" },
              { subject: "English", task: "Essay Submission", grade: "A-", date: "Oct 08" },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border p-4 dark:border-white/10">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 dark:bg-gray-800">
                    <BookOpen className="h-5 w-5 text-gray-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{item.task}</h3>
                    <p className="text-xs text-gray-500">{item.subject} â€¢ {item.date}</p>
                  </div>
                </div>
                <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">{item.grade}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Assignments */}
        <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
          <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Upcoming Due Dates</h2>
          <div className="space-y-4">
            {[
              { subject: "History", task: "World War II Project", due: "Tomorrow" },
              { subject: "Chemistry", task: "Chapter 4 Worksheet", due: "In 3 Days" },
              { subject: "Computer Science", task: "Python Scripting", due: "Next Week" },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-4 dark:border-white/10 dark:bg-orbitus-dark">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">{item.task}</h3>
                  <p className="text-xs text-gray-500">{item.subject}</p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                  <Clock className="h-3 w-3" /> {item.due}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
    </div>
  );
}

