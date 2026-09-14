"use client";

import React from "react";
import ParentTransitCard from "@/components/transit/ParentTransitCard";
import AcademicFeedCard from "@/components/parent/AcademicFeedCard";
import FeeLedgerCard from "@/components/billing/FeeLedgerCard";
import NoticeBulletinCard from "@/components/parent/NoticeBulletinCard";

export default function ParentDashboard() {
  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Parent Central Command
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Student: <strong>Aarav Sharma</strong> · Grade 9-B · Green Valley Public School
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-xs text-slate-600 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="font-semibold text-slate-800">Campus Live Sync Active</span>
          </div>
        </div>
      </div>

      {/* 4-Panel Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Bento Panel A: Live Transit & Bus Radar */}
        <div className="lg:col-span-7 flex flex-col">
          <ParentTransitCard />
        </div>

        {/* Bento Panel C: Zero-Fee Checkout Card */}
        <div className="lg:col-span-5 flex flex-col">
          <FeeLedgerCard />
        </div>

        {/* Bento Panel B: Academic Feed & Daily Timetable */}
        <div className="lg:col-span-5 flex flex-col">
          <AcademicFeedCard />
        </div>

        {/* Bento Panel D: School Notice Bulletin & Attendance */}
        <div className="lg:col-span-7 flex flex-col">
          <NoticeBulletinCard />
        </div>
      </div>
    </div>
  );
}
