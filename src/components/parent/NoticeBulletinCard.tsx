"use client";

import React from "react";
import { useCampusStore } from "@/context/CampusContext";
import {
  Bell,
  CheckCircle2,
  CalendarCheck,
  AlertCircle,
  Megaphone,
  UserCheck,
  Sparkles,
} from "lucide-react";

export default function NoticeBulletinCard() {
  const { notices } = useCampusStore();

  return (
    <div className="glass-panel-elevated rounded-3xl p-5 sm:p-6 border border-white/60 flex flex-col md:flex-row gap-6 justify-between">
      {/* Attendance & Biometric Status Mini-Panel */}
      <div className="md:w-5/12 flex flex-col justify-between border-b md:border-b-0 md:border-r pb-5 md:pb-0 md:pr-6 border-slate-200/70">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-600/10 border border-teal-500/20 flex items-center justify-center text-teal-700 shadow-sm">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-none">Biometric Attendance</h3>
              <p className="text-[11px] text-slate-500 mt-1">Smart Turnstile Gate Telemetry</p>
            </div>
          </div>

          {/* Attendance Stats */}
          <div className="p-4 rounded-2xl bg-gradient-to-tr from-teal-50 to-emerald-50 border border-teal-200/70">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-teal-900">Term Attendance</span>
              <span className="text-xs font-bold text-teal-700 bg-teal-100 px-2 py-0.5 rounded-full">
                Exemplary
              </span>
            </div>

            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-black text-teal-950">96.4%</span>
              <span className="text-xs text-teal-700 font-semibold">108 / 112 sessions</span>
            </div>

            <div className="mt-3 pt-2.5 border-t border-teal-200/60 flex items-center justify-between text-[11px] text-teal-800">
              <span className="flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Today: Marked Present
              </span>
              <span className="font-mono text-slate-500">08:14 AM</span>
            </div>
          </div>
        </div>

        <div className="mt-3 text-[11px] text-slate-400 flex items-center gap-1.5">
          <CalendarCheck className="w-3.5 h-3.5 text-slate-400" />
          <span>Next scheduled holiday: Gandhi Jayanti (Oct 2)</span>
        </div>
      </div>

      {/* School Notices Feed */}
      <div className="md:w-7/12 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Campus Notice Board</h3>
            </div>
            <span className="text-[10px] font-semibold text-slate-400">Updated today</span>
          </div>

          <div className="space-y-2.5">
            {notices.map((notice) => {
              const isUrgent = notice.priority === "high";
              return (
                <div
                  key={notice.id}
                  className={`p-3 rounded-2xl border text-xs transition-colors ${
                    isUrgent
                      ? "bg-amber-50/60 border-amber-200/80 text-amber-950"
                      : "bg-white border-slate-200/80 text-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-slate-900">{notice.title}</span>
                    <span
                      className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                        isUrgent
                          ? "bg-amber-200 text-amber-900"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {notice.category}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                    {notice.content}
                  </p>

                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                    <span>{notice.author}</span>
                    <span>{notice.date}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
