"use client";

import { CreditCard, FileText, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "../../../lib/supabase/client";
import { useCampusStore } from "../../../context/CampusContext";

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

      // 1. Get the parent's linked student
      const { data: parentLink } = await supabase
        .from('student_parents')
        .select('student_id')
        .eq('parent_id', userId)
        .limit(1)
        .single();

      if (parentLink?.student_id) {
        // 2. Fetch the active unpaid invoice
        const { data: invData } = await supabase
          .from('invoices')
          .select('*')
          .eq('student_id', parentLink.student_id)
          .eq('status', 'unpaid')
          .limit(1)
          .single();

        if (invData) {
          setInvoice(invData);
          // 3. Fetch breakdown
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

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Fee Management</h1>
        <p className="text-sm text-gray-500">View upcoming dues and payment history.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Active Dues Widget */}
        <div className="col-span-1 flex flex-col rounded-xl border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-orbitus-dark lg:col-span-2">
          <div className="flex items-center justify-between border-b pb-4 dark:border-white/10">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Current Dues</h2>
            {invoice ? (
              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700 dark:bg-rose-900/30 dark:text-rose-400">
                Due: {new Date(invoice.due_date).toLocaleDateString()}
              </span>
            ) : (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                All Cleared
              </span>
            )}
          </div>
          
          <div className="my-8 text-center">
            <p className="text-sm text-gray-500">{invoice ? invoice.invoice_no : "No pending invoices"}</p>
            <h3 className="text-5xl font-black text-gray-900 dark:text-white">
              â‚¹{invoice ? invoice.total_amount.toLocaleString() : "0"}
            </h3>
          </div>

          {invoice && (
            <div className="mt-auto flex flex-col gap-3 sm:flex-row">
              <button className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 font-bold text-white transition-colors hover:bg-emerald-700">
                <CreditCard className="h-5 w-5" /> Pay Now (0% UPI Fee)
              </button>
              <button className="flex items-center justify-center gap-2 rounded-lg border py-3 px-6 font-bold text-gray-600 hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-gray-800">
                View Invoice
              </button>
            </div>
          )}
        </div>

        {/* Breakdown */}
        <div className="flex flex-col rounded-xl border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b pb-4 dark:border-white/10">Fee Breakdown</h2>
          <div className="mt-4 space-y-4">
            {invoiceItems.length > 0 ? invoiceItems.map(item => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-white/50">{item.title}</span>
                <span className="font-bold text-gray-900 dark:text-white">â‚¹{item.amount.toLocaleString()}</span>
              </div>
            )) : (
              <p className="text-sm text-gray-500">No items to display.</p>
            )}
            
            {invoice && (
              <div className="flex justify-between border-t pt-4 text-sm dark:border-white/10">
                <span className="font-bold text-gray-900 dark:text-white">Total Amount</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">â‚¹{invoice.total_amount.toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Payment History */}
      <div className="rounded-xl border bg-white shadow-sm dark:border-white/10 dark:bg-orbitus-dark">
        <div className="border-b p-4 dark:border-white/10">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Payment History</h2>
        </div>
        <div className="divide-y dark:divide-neutral-800 p-8 text-center">
          <p className="text-gray-500">No previous payments found for this academic year.</p>
        </div>
      </div>
    </div>
  );
}

