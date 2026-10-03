"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "../../../../lib/supabase/client";
import { Database, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function SeedDatabasePage() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [log, setLog] = useState<string[]>([]);

  const addLog = (msg: string) => setLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const handleSeed = async () => {
    setLoading(true);
    setStatus("idle");
    setLog([]);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      addLog("Supabase client not initialized. Check .env variables.");
      setStatus("error");
      setLoading(false);
      return;
    }
    
    try {
      addLog("Checking current session...");
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        addLog("No active Supabase session found. Using anon key for setup...");
      }

      addLog("Seeding public.classes...");
      const classesData = [
        { name: "Advanced Physics", code: "PHY-301", description: "Grade 11 Physics" },
        { name: "Calculus I", code: "MAT-401", description: "Grade 12 Mathematics" },
        { name: "World History", code: "HIS-201", description: "Grade 10 History" },
        { name: "Computer Science", code: "CS-101", description: "Intro to Programming" }
      ];

      const { data: insertedClasses, error: classError } = await supabase
        .from('classes')
        .upsert(classesData, { onConflict: 'code' })
        .select();

      if (classError) {
        addLog(`Error seeding classes: ${classError.message}`);
        throw classError;
      }
      
      addLog(`Successfully seeded ${insertedClasses?.length || 0} classes.`);
      
      if (user) {
        addLog("Seeding demo profile for current user...");
        
        // Use raw query for upserting profile if RLS blocks normal insert
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            first_name: "Demo",
            last_name: "User",
            role: "teacher" // Setting as teacher to unlock all views
          });
          
        if (profileError) {
           addLog(`Note: Profile upsert failed (likely RLS restrictions or trigger already fired). ${profileError.message}`);
        } else {
           addLog("Demo Profile confirmed.");
        }
        
        if (insertedClasses && insertedClasses.length > 0) {
          addLog("Enrolling user in all seeded classes...");
          const enrollments = insertedClasses.map(c => ({
            class_id: c.id,
            user_id: user.id,
            role: "teacher"
          }));
          
          const { error: enrollError } = await supabase
            .from('enrollments')
            .upsert(enrollments, { onConflict: 'class_id,user_id' });
            
          if (enrollError) addLog(`Enrollment note: ${enrollError.message}`);
          else addLog("Enrollments successful.");
        }
      }

      setStatus("success");
      addLog("Seeding Complete! Database is ready to use.");
    } catch (err: any) {
      console.error(err);
      setStatus("error");
      addLog(`CRITICAL FAILURE: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-12 pb-24 pt-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4"
      >
        <h1 className="text-4xl font-normal tracking-tighter text-gray-900 md:text-5xl dark:text-white flex items-center gap-4">
          Database <span className="text-orbitus-gold italic font-light">Seeder</span>
          <Database className="h-10 w-10 text-orbitus-gold" strokeWidth={1} />
        </h1>
        <p className="text-lg text-gray-500 dark:text-white/60 font-light">
          Inject starting data into your Supabase project to verify the schema.
        </p>
      </motion.div>

      <div className="rounded-[2rem] border border-gray-200 dark:border-white/5 bg-white/50 dark:bg-[#0a0a0a]/50 p-8 backdrop-blur-xl">
        <button
          onClick={handleSeed}
          disabled={loading}
          className="group flex w-full items-center justify-center gap-3 rounded-[1.25rem] bg-orbitus-gold text-black px-6 py-4 font-bold tracking-widest uppercase transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Database className="h-5 w-5" />}
          {loading ? "Injecting Data..." : "Run Database Seed"}
        </button>

        {status === "success" && (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-emerald-500">
            <CheckCircle className="h-5 w-5" />
            <p className="text-sm font-semibold tracking-wide uppercase">Seed completed successfully</p>
          </div>
        )}
        
        {status === "error" && (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-red-500">
            <AlertTriangle className="h-5 w-5" />
            <p className="text-sm font-semibold tracking-wide uppercase">Seed encountered errors</p>
          </div>
        )}

        {log.length > 0 && (
          <div className="mt-8 rounded-2xl bg-black p-4 text-xs font-mono text-green-400">
            {log.map((entry, i) => (
              <div key={i}>{entry}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

