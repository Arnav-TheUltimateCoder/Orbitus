import Navbar from "@/components/layout/Navbar";
import DriverCockpit from "@/components/transit/DriverCockpit";

export default function Page() {
  return (
    <div className="min-h-screen flex flex-col justify-between">
      <div>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
           <DriverCockpit />
        </main>
      </div>
    </div>
  )
}
