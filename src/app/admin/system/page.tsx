import Navbar from "@/components/layout/Navbar";
import SystemAdminManager from "@/components/admin/SystemAdminManager";

export default function Page() {
  return (
    <div className="min-h-screen flex flex-col justify-between">
      <div>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
           <SystemAdminManager />
        </main>
      </div>
    </div>
  )
}
