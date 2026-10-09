"use client";

import { CreditCard, FileText, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "../../../lib/supabase/client";
import { useCampusStore } from "../../../context/CampusContext";
import { PremiumCard } from "@/components/ui/PremiumCard";
import { motion } from "framer-motion";

export default function FeesPage() {
  const { userId, schoolId } = useCampusStore();
  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState<any>(null);
  const [invoiceItems, setInvoiceItems] = useState<any[]>([]);

  useEffect(() => {
    const fetchFees = async () => {
      if (!userId || !schoolId) return;
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;

      const { data: parentLink } = await supabase
        .from('student_parents')
        .select('student_id')
        .eq('parent_id', userId)
        .limit(1)
        .single();

      if (parentLink?.student_id) {
        const { data: invData } = await supabase
          .from('invoices')
          .select('*')
          .eq('student_id', parentLink.student_id)
          .eq('status', 'unpaid')
          .limit(1)
          .single();

        if (invData) {
          setInvoice(invData);
          const { data: itemsData } = await supabase
            .from('invoice_items')
            .select('*')
            .eq('invoice_id', invData.id);
          
          if (itemsData) setInvoiceItems(itemsData);
        }
      }
      setLoading(false);
    };

    fetchFees();
  }, [userId, schoolId]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.32, 0.72, 0, 1] as const } }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-orbitus-gold" />
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-10 p-4 md:p-8 lg:px-12 xl:px-16 animate-in fade-in duration-1000">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <h1 className="text-4xl sm:text-5xl font-black text-zinc-950 dark:text-white tracking-tight">Fee Management</h1>
        <p className="text-base text-zinc-500 dark:text-white/50 mt-2">View upcoming dues, payment history, and seamless checkouts.</p>
      </motion.div>

      <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Active Dues Widget */}
        <PremiumCard variants={itemVariants} className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-white/10 pb-6">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Current Dues</h2>
            {invoice ? (
              <span className="rounded-full bg-rose-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
                Due: {new Date(invoice.due_date).toLocaleDateString()}
              </span>
            ) : (
              <span className="rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                All Cleared
              </span>
            )}
          </div>
          
          <div className="my-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-zinc-500 dark:text-white/40 mb-4">{invoice ? invoice.invoice_no : "No pending invoices"}</p>
            <h3 className="text-6xl font-black tracking-tighter text-zinc-950 dark:text-white">
              ₹{invoice ? invoice.total_amount.toLocaleString() : "0"}
            </h3>
          </div>

          {invoice && (
            <div className="mt-auto flex flex-col gap-4 sm:flex-row border-t border-zinc-200 dark:border-white/10 pt-6">
              <button className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orbitus-gold py-4 text-sm font-bold text-zinc-950 transition-all hover:bg-orbitus-gold/90 shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                <CreditCard className="h-5 w-5" /> Pay Now (0% UPI Fee)
              </button>
              <button className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/[0.02] py-4 px-8 text-sm font-bold text-zinc-600 dark:text-white/70 hover:bg-zinc-100 dark:hover:bg-white/5 transition-all">
                View Invoice
              </button>
            </div>
          )}
        </PremiumCard>

        {/* Breakdown */}
        <PremiumCard variants={itemVariants}>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white border-b border-zinc-200 dark:border-white/10 pb-6">Fee Breakdown</h2>
          <div className="mt-6 space-y-5">
            {invoiceItems.length > 0 ? invoiceItems.map(item => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-zinc-600 dark:text-white/60 font-medium">{item.title}</span>
                <span className="font-bold text-zinc-950 dark:text-white">₹{item.amount.toLocaleString()}</span>
              </div>
            )) : (
              <p className="text-sm text-zinc-500 dark:text-white/40 font-medium">No items to display.</p>
            )}
            
            {invoice && (
              <div className="flex justify-between border-t border-zinc-200 dark:border-white/10 pt-5 text-sm">
                <span className="font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Total</span>
                <span className="font-black text-orbitus-gold text-lg">₹{invoice.total_amount.toLocaleString()}</span>
              </div>
            )}
          </div>
        </PremiumCard>
      </motion.div>

      {/* Payment History */}
      <motion.div variants={containerVariants} initial="hidden" animate="show">
        <PremiumCard variants={itemVariants}>
          <div className="border-b border-zinc-200 dark:border-white/10 pb-6 mb-6">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Payment History</h2>
          </div>
          <div className="p-12 text-center border border-dashed border-zinc-200 dark:border-white/10 rounded-2xl bg-zinc-50/50 dark:bg-white/[0.01]">
            <p className="text-zinc-500 dark:text-white/40 font-medium">No previous payments found for this academic year.</p>
          </div>
        </PremiumCard>
      </motion.div>
    </div>
  );
}
