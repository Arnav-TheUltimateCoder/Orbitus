import { Calendar, Medal, CreditCard, Clock, CheckCircle } from "lucide-react";

export default function ActivitiesPage() {
  return (
    <div className="flex h-full flex-col space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Events & Activities</h1>
          <p className="text-sm text-gray-500">Register for events and view your badges.</p>
        </div>
        <div className="flex items-center gap-2">
          {['All', 'Sports', 'Academic', 'Arts'].map((filter) => (
            <button 
              key={filter}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${filter === 'All' ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'bg-white text-gray-600 hover:bg-gray-50 dark:bg-orbitus-dark dark:text-gray-300 border border-gray-200 dark:border-white/10'}`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* Left Col: Event Cards */}
        <div className="col-span-1 space-y-4 lg:col-span-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-all hover:shadow-md dark:border-white/10 dark:bg-orbitus-dark sm:flex-row">
              <div className="flex w-full flex-col justify-center bg-emerald-50 p-6 dark:bg-emerald-950/20 sm:w-40 sm:border-r dark:border-white/10">
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">OCT</span>
                <span className="text-4xl font-bold text-gray-900 dark:text-white">{12 + i}</span>
                <span className="mt-2 text-xs text-gray-500">2026</span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                      Sports
                    </span>
                    {i === 1 ? (
                       <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                         <CheckCircle className="h-3.5 w-3.5" /> Registered
                       </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                        <Clock className="h-3.5 w-3.5" /> Closes in 2 days
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-gray-900 dark:text-white">Annual Inter-House Athletics</h3>
                  <p className="mt-1 text-sm text-gray-500">Participate in track and field events. Selection trials start next week.</p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t pt-4 dark:border-white/10">
                  <div className="flex items-center gap-2 text-sm">
                    <CreditCard className="h-4 w-4 text-gray-400" />
                    <span className="font-medium text-gray-900 dark:text-white">â‚¹500</span>
                    {i === 1 ? (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Paid</span>
                    ) : (
                      <span className="rounded bg-gray-50 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600 dark:bg-gray-800 dark:text-white/50">Pending</span>
                    )}
                  </div>
                  <button 
                    disabled={i === 1}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${i === 1 ? 'bg-gray-50 text-gray-400 cursor-not-allowed dark:bg-gray-800' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
                  >
                    {i === 1 ? 'Registered' : 'Register Now'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Col: Badge Vault */}
        <div className="col-span-1 rounded-xl border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
          <div className="flex items-center justify-between border-b pb-4 dark:border-white/10">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Badge Vault</h2>
            <Medal className="h-5 w-5 text-amber-500" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center justify-center rounded-xl border border-amber-100 bg-amber-50 p-4 text-center dark:border-amber-900/30 dark:bg-amber-950/20">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/50">
                <Medal className="h-6 w-6" />
              </div>
              <span className="mt-3 text-xs font-bold text-amber-900 dark:text-amber-500">Science Fair Winner</span>
              <span className="mt-1 text-[10px] text-amber-700/70 dark:text-amber-500/70">2025</span>
            </div>
            
            <div className="flex flex-col items-center justify-center rounded-xl border border-blue-100 bg-blue-50 p-4 text-center dark:border-blue-900/30 dark:bg-blue-950/20">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/50">
                <Medal className="h-6 w-6" />
              </div>
              <span className="mt-3 text-xs font-bold text-blue-900 dark:text-blue-500">Perfect Attendance</span>
              <span className="mt-1 text-[10px] text-blue-700/70 dark:text-blue-500/70">Term 1</span>
            </div>
            
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 p-4 text-center dark:border-white/10 dark:bg-orbitus-dark">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-400 dark:bg-orbitus-dark">
                <span className="text-xl font-bold">?</span>
              </div>
              <span className="mt-3 text-xs font-medium text-gray-500">Locked Badge</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

