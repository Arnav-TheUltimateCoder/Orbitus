import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-[#FAFAFA] dark:bg-orbitus-dark relative text-gray-900 dark:text-white transition-colors duration-500">
      {/* Subtle Space Background Grid */}
      <div 
        className="pointer-events-none fixed inset-0 z-0 hidden dark:block opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
        }}
      />
      <div 
        className="pointer-events-none fixed inset-0 z-0 dark:hidden opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(to right, #000000 1px, transparent 1px), linear-gradient(to bottom, #000000 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
        }}
      />
      
      <DashboardSidebar />
      <div className="flex flex-1 flex-col pl-0 pb-16 md:pl-[5.5rem] md:pb-0 relative z-10">
        <DashboardHeader />
        <main className="flex-1 p-6 pb-24 md:pb-6">
          {children}
        </main>
      </div>
    </div>
  );
}
