import Navbar from "@/components/layout/Navbar";
import AcademicsDashboard from "@/components/admin/academics/AcademicsDashboard";

export const metadata = {
  title: "Academics | Orbitus",
  description: "Manage homework assignments and exam results",
};

export default function AcademicsPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50/50">
      <div>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
           <AcademicsDashboard />
        </main>
      </div>
    </div>
  )
}
