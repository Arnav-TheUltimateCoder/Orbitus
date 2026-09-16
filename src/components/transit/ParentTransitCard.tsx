"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useCampusStore } from "@/context/CampusContext";
import {
  Clock,
  Navigation,
  Gauge,
  AlertTriangle,
  PhoneCall,
  WifiOff,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

// Dynamic import for Leaflet map to ensure 0 SSR hydration errors
const DynamicMap = dynamic(() => import("./MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[340px] bg-slate-100/80 rounded-2xl flex flex-col items-center justify-center border border-slate-200 animate-pulse">
      <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-2">
        <Navigation className="w-6 h-6 animate-spin" />
      </div>
      <p className="text-sm font-semibold text-slate-600">Initializing Live OpenStreetMap Telemetry...</p>
      <p className="text-xs text-slate-400">Rendering GPS vector overlays</p>
    </div>
  ),
});

export default function ParentTransitCard() {
  const { telemetry } = useCampusStore();

  // Calculate distance to student stop (stop-4: Defence Colony [12.9565, 77.6438])
  const studentLat = 12.9565;
  const studentLng = 77.6438;

  const calculateDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const distKm = calculateDistanceKm(telemetry.lat, telemetry.lng, studentLat, studentLng);
  const studentStop = telemetry.stops.find((s) => s.id === "stop-4");
  const studentStopIndex = telemetry.stops.findIndex((s) => s.id === "stop-4");
  const stopsAway = Math.max(0, studentStopIndex - telemetry.nextStopIndex);

  // Dynamic ETA
  const effectiveSpeed = telemetry.speed > 0 ? telemetry.speed : 32;
  const rawMinutes = Math.round((distKm / effectiveSpeed) * 60);
  const totalEtaMinutes = Math.max(2, rawMinutes + telemetry.delayMinutes);

  return (
    <div className="glass-panel-elevated rounded-3xl p-5 sm:p-6 border border-white/60 relative overflow-hidden flex flex-col justify-between">
      {/* Header telemetry ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-700 shadow-sm">
            <Navigation className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 leading-none">Bus Route 14 — Live Radar</h3>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Zero-Hardware GPS
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Driver: Rajesh Kumar · Bus KA-01-MJ-8821</p>
          </div>
        </div>

        {/* Dynamic ETA and Stops Pill */}
        <div className="flex items-center gap-2">
          <div className="px-3.5 py-1.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600 animate-pulse" />
            <div>
              <span className="text-[10px] text-emerald-700 uppercase font-bold block leading-none">ETA at Stop</span>
              <span className="text-sm font-extrabold leading-tight">
                {studentStop?.isCompleted ? "Departed" : stopsAway === 0 ? "Arriving Now" : `~${totalEtaMinutes} mins`}
              </span>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 hidden sm:flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-900">
              {studentStop?.isCompleted ? "0" : stopsAway}
            </span>
            <span className="text-xs text-slate-500">stops away</span>
          </div>
        </div>
      </div>

      {/* Offline dead-reckoning alert banner */}
      {telemetry.isOffline && (
        <div className="mb-3 px-4 py-2.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-900 flex items-center justify-between text-xs backdrop-blur-md animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <WifiOff className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <div>
              <span className="font-bold">⚠️ Dead-Reckoning Mode Active: </span>
              <span>Driver phone lost 4G connection. Showing velocity-based projection (34 km/h estimate).</span>
            </div>
          </div>
          <span className="hidden md:inline-block font-mono text-[11px] bg-amber-200/60 px-2 py-0.5 rounded font-semibold text-amber-800">
            GPS Signal Lost
          </span>
        </div>
      )}

      {/* Driver Delay alert banner */}
      {telemetry.delayMinutes > 0 && !telemetry.isOffline && (
        <div className="mb-3 px-4 py-2 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between text-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>
              <strong>Congestion Broadcast:</strong> Driver reported corridor delay. +{telemetry.delayMinutes} mins
              factored into arrival estimates.
            </span>
          </div>
          <span className="font-mono text-[11px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
            +{telemetry.delayMinutes}m
          </span>
        </div>
      )}

      {/* Embedded Leaflet Map */}
      <div className="w-full h-[320px] sm:h-[360px] relative rounded-2xl overflow-hidden">
        <DynamicMap telemetry={telemetry} autoCenter={true} />

        {/* Floating telemetry HUD over map */}
        <div className="absolute top-3 left-3 z-[400] glass-panel px-3 py-2 rounded-xl shadow-md flex items-center gap-3 text-xs border border-white/60">
          <div className="flex items-center gap-1.5 text-slate-700">
            <Gauge className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-bold">{telemetry.speed} km/h</span>
          </div>
          <div className="h-3 w-px bg-slate-300" />
          <div className="text-slate-600">
            Next: <strong className="text-slate-900">{telemetry.stops[telemetry.nextStopIndex]?.name || "Final"}</strong>
          </div>
        </div>

        {/* Floating Distance to Pickup HUD */}
        <div className="absolute bottom-3 right-3 z-[400] glass-panel px-3 py-1.5 rounded-xl shadow-md text-xs border border-white/60 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="text-slate-600">
            Aarav&apos;s Stop: <strong className="text-slate-900">{distKm.toFixed(1)} km</strong> away
          </span>
        </div>
      </div>

      {/* Footer quick action bar */}
      <div className="mt-4 pt-3 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-600">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
          <span>Last telemetry packet: {telemetry.lastSignalTime}</span>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="tel:+919845012345"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5 text-slate-600" />
            <span>Call Driver</span>
          </a>
          <button
            onClick={() => alert("SOS Alert dispatched to School Security Desk and Transport Manager.")}
            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold transition-colors"
          >
            SOS Help
          </button>
        </div>
      </div>
    </div>
  );
}
