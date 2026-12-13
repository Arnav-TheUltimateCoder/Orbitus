"use client";

import { useEffect, useState, useCallback } from "react";
import { Calendar, Clock, Loader2, Plus, Search, User, X } from "lucide-react";

interface Appointment {
  id: string;
  visitor_name: string;
  purpose: string;
  staff_name: string;
  appointment_date: string;
  appointment_time: string;
  status: "Scheduled" | "Arrived" | "Completed" | "Cancelled";
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [visitorName, setVisitorName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [staffName, setStaffName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reception/appointments");
      const data = await res.json();
      if (res.ok) {
        setAppointments(data.appointments || []);
      }
    } catch {
      setErrorMsg("Failed to load appointments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const createAppointment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!visitorName || !purpose || !staffName || !date || !time) return;

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/reception/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorName, purpose, staffName, date, time }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to schedule appointment");
      setVisitorName("");
      setPurpose("");
      setStaffName("");
      setDate("");
      setTime("");
      setOpen(false);
      await loadAppointments();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to schedule appointment");
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (id: string, status: Appointment["status"]) => {
    try {
      const res = await fetch("/api/reception/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setAppointments((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status } : a))
        );
      }
    } catch {}
  };

  const filtered = appointments.filter((appointment) =>
    `${appointment.visitor_name} ${appointment.purpose} ${appointment.staff_name}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-32 text-white">
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-orbitus-gold">Reception Desk</p>
          <h1 className="mt-2 text-3xl font-light sm:text-4xl">
            Appointment <span className="font-serif italic text-orbitus-gold">Desk</span>
          </h1>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-2xl bg-orbitus-gold px-5 py-3 text-xs font-bold uppercase tracking-wider text-black"
        >
          <Plus className="h-4 w-4" /> New Appointment
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {errorMsg}
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search visitor or staff"
          className="h-11 w-full rounded-2xl border border-white/10 bg-white/[0.03] pl-11 pr-4 text-sm outline-none focus:border-orbitus-gold/50"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-orbitus-gold" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center text-xs text-zinc-500">
          No appointments scheduled yet. Click &ldquo;New Appointment&rdquo; to add one.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((appointment) => (
            <div key={appointment.id} className="grid gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 md:grid-cols-[1fr_auto] md:items-center">
              <div className="flex items-start gap-4">
                <div className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04]">
                  <Calendar className="h-5 w-5 text-orbitus-gold" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold">{appointment.visitor_name}</h2>
                    <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-zinc-400">
                      {appointment.id.slice(0, 8).toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-400">{appointment.purpose}</p>
                  <p className="mt-2 flex flex-wrap gap-4 text-xs text-zinc-500">
                    <span className="inline-flex items-center gap-1"><User className="h-3.5 w-3.5" />{appointment.staff_name}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{appointment.appointment_date} · {appointment.appointment_time}</span>
                  </p>
                </div>
              </div>
              <select
                value={appointment.status}
                onChange={(event) => updateStatus(appointment.id, event.target.value as Appointment["status"])}
                className="rounded-xl border border-white/10 bg-[#111116] px-3 py-2 text-xs font-bold"
              >
                <option>Scheduled</option>
                <option>Arrived</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <form onSubmit={createAppointment} className="w-full max-w-md space-y-4 rounded-3xl border border-white/10 bg-[#0d0d12] p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Schedule Appointment</h2>
              <button type="button" onClick={() => setOpen(false)}><X className="h-5 w-5 text-zinc-400" /></button>
            </div>
            <input value={visitorName} onChange={(e) => setVisitorName(e.target.value)} required placeholder="Visitor full name" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none" />
            <input value={purpose} onChange={(e) => setPurpose(e.target.value)} required placeholder="Purpose" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none" />
            <input value={staffName} onChange={(e) => setStaffName(e.target.value)} required placeholder="Staff member" className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm outline-none" />
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-sm outline-none" />
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-sm outline-none" />
            </div>
            <button disabled={submitting} type="submit" className="w-full rounded-xl bg-orbitus-gold py-3 text-xs font-bold uppercase tracking-wider text-black disabled:opacity-50">
              {submitting ? "Saving..." : "Confirm Appointment"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
