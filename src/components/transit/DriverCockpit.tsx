"use client";

import React, { useEffect, useRef, useState } from "react";
import { useCampusStore } from "@/context/CampusContext";
import {
  Play,
  Pause,
  Clock,
  Wifi,
  WifiOff,
  Radio,
  Users,
  Compass,
  Gauge,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Phone,
} from "lucide-react";

export default function DriverCockpit() {
  const {
    telemetry,
    students,
    isSimulatorActive,
    isRealGpsActive,
    startTrip,
    pauseTrip,
    toggleSimulator,
    toggleRealGps,
    reportDelay,
    toggleOffline,
    updateStudentStatus,
  } = useCampusStore();
  const [syncState, setSyncState] = useState<"idle" | "syncing" | "live" | "error">("idle");
  const [sosState, setSosState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const lastSyncAt = useRef(0);
  const wakeLock = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    async function updateWakeLock() {
      if (!telemetry.isTripActive || !("wakeLock" in navigator)) {
        await wakeLock.current?.release();
        wakeLock.current = null;
        return;
      }
      try {
        wakeLock.current = await navigator.wakeLock.request("screen");
      } catch {
        wakeLock.current = null;
      }
    }
    void updateWakeLock();
    return () => { void wakeLock.current?.release(); };
  }, [telemetry.isTripActive]);

  useEffect(() => {
    if (!telemetry.isTripActive || Date.now() - lastSyncAt.current < 5_000) return;
    lastSyncAt.current = Date.now();
    setSyncState("syncing");
    void fetch("/api/transport/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bus_id: "BUS_01",
        lat: telemetry.lat,
        lng: telemetry.lng,
        speed: telemetry.speed,
        heading: Math.round(telemetry.heading),
        delay_minutes: telemetry.delayMinutes,
        is_offline: telemetry.isOffline,
      }),
    }).then((response) => setSyncState(response.ok ? "live" : "error"))
      .catch(() => setSyncState("error"));
  }, [telemetry]);

  async function sendSos() {
    setSosState("sending");
    try {
      const response = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "transport_sos",
          summary: "Driver SOS from BUS_01",
          details: { lat: telemetry.lat, lng: telemetry.lng, speed: telemetry.speed },
        }),
      });
      setSosState(response.ok ? "sent" : "error");
    } catch {
      setSosState("error");
    }
  }

  const currentStop = telemetry.stops[telemetry.nextStopIndex] || telemetry.stops[0];
  const boardedCount = students.filter((s) => s.status === "boarded").length;
  const droppedCount = students.filter((s) => s.status === "dropped").length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Cockpit Header Card */}
      <div className="glass-panel-elevated rounded-3xl p-6 border border-white/60">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
              <Radio className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Driver Telemetry Cockpit</h1>
                <span className="text-xs uppercase font-bold tracking-widest px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Route 14
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-0.5">
                Driver: Rajesh Kumar · Bus ID: KA-01-MJ-8821 · Zero-Hardware Phone Telemetry
              </p>
            </div>
          </div>

          {/* Primary Trip Toggle Action */}
          <div className="flex items-center gap-3">
            {telemetry.isTripActive ? (
              <button
                onClick={pauseTrip}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-md shadow-amber-500/20 transition-all scale-100 active:scale-95"
              >
                <Pause className="w-5 h-5 fill-white" />
                <span>Pause Trip</span>
              </button>
            ) : (
              <button
                onClick={startTrip}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-lg shadow-emerald-600/25 transition-all scale-100 active:scale-95"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>Start Trip</span>
              </button>
            )}
          </div>
        </div>

        {/* Telemetry Gauge Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-200/60">
          {/* Speed */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider">Speed</span>
              <Gauge className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">{telemetry.speed}</span>
              <span className="text-xs text-slate-500 font-semibold">km/h</span>
            </div>
            <span className="text-[11px] text-emerald-600 font-medium">Within safe school limit (45)</span>
          </div>

          {/* Heading */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider">Compass Heading</span>
              <Compass className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">{telemetry.heading}°</span>
              <span className="text-xs text-slate-500 font-semibold">Bearing</span>
            </div>
            <span className="text-[11px] text-slate-500 font-mono">
              {telemetry.lat.toFixed(4)}, {telemetry.lng.toFixed(4)}
            </span>
          </div>

          {/* Next Stop */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider">Target Stop</span>
              <MapPin className="w-4 h-4 text-rose-500" />
            </div>
            <p className="text-sm font-bold text-slate-900 truncate">{currentStop?.name || "School"}</p>
            <span className="text-[11px] text-slate-500">Sched: {currentStop?.scheduledTime || "08:20 AM"}</span>
          </div>

          {/* Broadcast Delay */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
              <span className="font-semibold uppercase tracking-wider">Broadcast Delay</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-slate-900">+{telemetry.delayMinutes}</span>
              <span className="text-xs text-slate-500 font-semibold">mins</span>
            </div>
            <span className="text-[11px] text-slate-500">Notified to parents</span>
          </div>
        </div>

        {/* Action Controls Toolbar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Toggle Simulator */}
            <button
              onClick={() => toggleSimulator()}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all active:scale-95 ${
                isSimulatorActive
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              <Radio className="w-4 h-4 text-emerald-600" />
              <span>{isSimulatorActive ? "Stop Simulator" : "Start Route Simulator"}</span>
            </button>

            {/* Report 10m delay (F14) */}
            <button
              onClick={() => reportDelay(10)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-xs font-bold transition-all active:scale-95"
            >
              <Clock className="w-4 h-4" />
              <span>Report Delay (+10m)</span>
            </button>

            {/* Emergency SOS (F18) */}
            <button
              onClick={() => void sendSos()}
              disabled={sosState === "sending" || sosState === "sent"}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/30 text-xs font-bold transition-all active:scale-95"
            >
              <AlertCircle className="w-4 h-4" />
              <span>{sosState === "sent" ? "SOS Sent" : sosState === "sending" ? "Sending SOS…" : "Emergency SOS"}</span>
            </button>

            {/* Simulate Signal Loss / Offline */}
            <button
              onClick={toggleOffline}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all active:scale-95 ${
                telemetry.isOffline
                  ? "bg-amber-100 text-amber-900 border-amber-300"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              {telemetry.isOffline ? <WifiOff className="w-4 h-4 text-amber-700" /> : <Wifi className="w-4 h-4 text-slate-500" />}
              <span>{telemetry.isOffline ? "Restore Signal" : "Toggle Signal Loss"}</span>
            </button>
          </div>
          
          {/* Wake-Lock Power Guard Badge (F17) */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-slate-200 text-[10px] font-bold border border-slate-700">
             <div className={`w-2 h-2 rounded-full ${wakeLock.current ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`}></div>
             {wakeLock.current ? "Wake-Lock Active" : "Wake-Lock Unavailable"} · {syncState === "live" ? "Telemetry Live" : syncState === "syncing" ? "Syncing" : syncState === "error" ? "Sync Failed" : "Ready"}
          </div>
        </div>
      </div>

      {/* Student Passenger Checklist Card */}
      <div className="glass-panel-elevated rounded-3xl p-6 border border-white/60">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Student Pickup & Drop Checklist</h2>
              <p className="text-xs text-slate-500">Live passenger manifest for Route 14 morning pickup</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full font-bold">
              {boardedCount} Boarded
            </span>
            <span className="px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-full font-bold">
              {droppedCount} Dropped
            </span>
            <span className="px-3 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-full font-semibold">
              {students.length} Total
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          {students.map((student) => {
            const isBoarded = student.status === "boarded";
            const isDropped = student.status === "dropped";
            const isWaiting = student.status === "waiting";

            return (
              <div
                key={student.id}
                className="p-4 rounded-2xl bg-white/70 border border-slate-200/80 shadow-sm flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{student.name}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {student.grade}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Stop: {student.stopName}</p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${student.guardianPhone}`}
                    title={`Call Guardian: ${student.guardianPhone}`}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>

                  {isWaiting && (
                    <button
                      onClick={() => updateStudentStatus(student.id, "boarded")}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all"
                    >
                      Mark Boarded
                    </button>
                  )}

                  {isBoarded && (
                    <button
                      onClick={() => updateStudentStatus(student.id, "dropped")}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
                    >
                      Mark Dropped
                    </button>
                  )}

                  {isDropped && (
                    <span className="flex items-center gap-1 text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-xl">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      At Campus
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
