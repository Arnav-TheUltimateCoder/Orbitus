import Navbar from "@/components/layout/Navbar";
import { CMSDashboard } from "@/components/admin/cms/CMSDashboard";

export default function CMSPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between">
      <div>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
           <CMSDashboard />
        </main>
      </div>
    </div>
  );
}
