import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { StaffIdleLock } from "@/components/security/StaffIdleLock";
import { PageTransition } from "@/components/layout/PageTransition";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-[#F6F1E7] dark:bg-[#050507] relative text-[#1C1917] dark:text-white transition-colors duration-300 selection:bg-orbitus-gold selection:text-white">
      {/* Ambient Lighting Auroras */}
      <div className="pointer-events-none fixed -top-24 left-1/2 -translate-x-1/2 w-[800px] h-[450px] rounded-full bg-orbitus-gold/[0.05] blur-[150px] z-0" />
      <div className="pointer-events-none fixed bottom-0 right-0 w-[550px] h-[350px] rounded-full bg-emerald-500/[0.025] blur-[140px] z-0" />

      {/* Subtle Space Background Grid with Radial Mask */}
      <div 
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.035]"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(255, 255, 255, 0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.5) 1px, transparent 1px)`,
          backgroundSize: '4rem 4rem',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 15%, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 15%, black 40%, transparent 100%)'
        }}
      />
      
      <DashboardSidebar />
      <StaffIdleLock />
      <div className="flex flex-1 flex-col pl-0 pb-16 md:pl-[5.5rem] md:pb-0 relative z-10">
        <DashboardHeader />
        <main className="flex-1 p-6 pb-24 md:pb-6">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
