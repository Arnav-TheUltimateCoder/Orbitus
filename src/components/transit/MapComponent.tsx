"use client";

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { BusTelemetry } from "@/types";

// Recenter helper component
function ChangeView({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);
  return null;
}

// Custom Leaflet DivIcons
const createBusIcon = (heading: number, speed: number, isOffline: boolean) => {
  return L.divIcon({
    className: "custom-bus-icon",
    html: `
      <div style="position: relative; width: 48px; height: 48px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; width: 44px; height: 44px; border-radius: 50%; background: ${
          isOffline ? "rgba(245, 158, 11, 0.35)" : "rgba(16, 185, 129, 0.35)"
        }; animation: busPulse 2s infinite;"></div>
        <div style="position: relative; width: 34px; height: 34px; background: ${
          isOffline ? "#d97706" : "#059669"
        }; border: 2.5px solid #ffffff; border-radius: 50%; box-shadow: 0 4px 12px rgba(0,0,0,0.25); display: flex; align-items: center; justify-content: center; transform: rotate(${heading}deg); transition: transform 0.5s ease;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="m12 2 7 19-7-4-7 4 7-19z"/>
          </svg>
        </div>
        <div style="position: absolute; bottom: -14px; background: rgba(15,23,42,0.9); color: #fff; font-size: 9px; font-weight: 700; padding: 1px 5px; border-radius: 6px; white-space: nowrap; border: 1px solid rgba(255,255,255,0.2);">
          ${isOffline ? "EST 34 km/h" : `${speed} km/h`}
        </div>
      </div>
    `,
    iconSize: [48, 48],
    iconAnchor: [24, 24],
    popupAnchor: [0, -20],
  });
};

const createPickupIcon = () => {
  return L.divIcon({
    className: "custom-pickup-icon",
    html: `
      <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; width: 36px; height: 36px; border-radius: 50%; background: rgba(59, 130, 246, 0.3); animation: busPulse 2.5s infinite;"></div>
        <div style="position: relative; width: 28px; height: 28px; background: #2563eb; border: 2px solid #ffffff; border-radius: 8px; box-shadow: 0 4px 10px rgba(37,99,235,0.4); display: flex; align-items: center; justify-content: center;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
};

const createStopIcon = (name: string, isCompleted: boolean, isNext: boolean) => {
  return L.divIcon({
    className: "custom-stop-icon",
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center;">
        <div style="width: ${isNext ? "20px" : "14px"}; height: ${isNext ? "20px" : "14px"}; border-radius: 50%; background: ${
      isCompleted ? "#94a3b8" : isNext ? "#10b981" : "#cbd5e1"
    }; border: 2.5px solid #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.15);"></div>
      </div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

const createSchoolIcon = () => {
  return L.divIcon({
    className: "custom-school-icon",
    html: `
      <div style="width: 32px; height: 32px; background: #047857; border: 2.5px solid #ffffff; border-radius: 50%; box-shadow: 0 4px 10px rgba(4,120,87,0.3); display: flex; align-items: center; justify-content: center;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
          <path d="M6 12v5c3 3 9 3 12 0v-5"/>
        </svg>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

interface MapComponentProps {
  telemetry: BusTelemetry;
  autoCenter?: boolean;
}

export default function MapComponent({ telemetry, autoCenter = true }: MapComponentProps) {
  const [mapCenter, setMapCenter] = useState<[number, number]>([telemetry.lat, telemetry.lng]);

  useEffect(() => {
    if (autoCenter) {
      setMapCenter([telemetry.lat, telemetry.lng]);
    }
  }, [telemetry.lat, telemetry.lng, autoCenter]);

  // Student's stop is stop-4 (Defence Colony)
  const studentPickupStop = telemetry.stops.find((s) => s.id === "stop-4") || telemetry.stops[3];
  const schoolStop = telemetry.stops[telemetry.stops.length - 1];

  return (
    <div className="relative w-full h-full min-h-[340px] rounded-2xl overflow-hidden border border-slate-200/80 shadow-inner">
      <MapContainer
        center={mapCenter}
        zoom={14}
        scrollWheelZoom={false}
        className="w-full h-full"
        style={{ background: "#e2e8f0" }}
      >
        <ChangeView center={mapCenter} zoom={14} />

        {/* Clean OpenStreetMap Vector Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {/* Route Polyline */}
        <Polyline
          positions={telemetry.routePath}
          pathOptions={{
            color: "#059669",
            weight: 5,
            opacity: 0.7,
            dashArray: "1, 8",
            lineCap: "round",
          }}
        />

        {/* Real-time Bus Pin */}
        <Marker
          position={[telemetry.lat, telemetry.lng]}
          icon={createBusIcon(telemetry.heading, telemetry.speed, telemetry.isOffline)}
        >
          <Popup>
            <div className="text-xs p-1">
              <p className="font-bold text-slate-900">Route 14 — Green Valley Bus</p>
              <p className="text-slate-600">
                Speed: <span className="font-semibold text-emerald-600">{telemetry.speed} km/h</span>
              </p>
              <p className="text-slate-600">
                Status:{" "}
                <span className={telemetry.isOffline ? "text-amber-600 font-bold" : "text-emerald-600"}>
                  {telemetry.isOffline ? "Dead-Reckoning (Offline)" : "Telemetry Live"}
                </span>
              </p>
              {telemetry.delayMinutes > 0 && (
                <p className="text-rose-600 font-semibold">Delay: +{telemetry.delayMinutes} mins</p>
              )}
            </div>
          </Popup>
        </Marker>

        {/* Intermediate Stops */}
        {telemetry.stops.slice(0, -1).map((stop, index) => {
          const isStudentStop = stop.id === "stop-4";
          if (isStudentStop) {
            return (
              <Marker key={stop.id} position={[stop.lat, stop.lng]} icon={createPickupIcon()}>
                <Popup>
                  <div className="text-xs p-1">
                    <p className="font-bold text-blue-700">📍 Aarav&apos;s Pickup Point</p>
                    <p className="text-slate-700">{stop.name}</p>
                    <p className="text-slate-500">Scheduled: {stop.scheduledTime}</p>
                    <span className="inline-block mt-1 px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-semibold text-[10px]">
                      Designated Stop
                    </span>
                  </div>
                </Popup>
              </Marker>
            );
          }

          const isNext = index === telemetry.nextStopIndex;
          return (
            <Marker
              key={stop.id}
              position={[stop.lat, stop.lng]}
              icon={createStopIcon(stop.name, stop.isCompleted, isNext)}
            >
              <Popup>
                <div className="text-xs p-1">
                  <p className="font-bold text-slate-800">
                    Stop {index + 1}: {stop.name}
                  </p>
                  <p className="text-slate-500">Scheduled: {stop.scheduledTime}</p>
                  <p className="text-slate-500">
                    Status: {stop.isCompleted ? "Completed" : isNext ? "Next upcoming stop" : "En route"}
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* School Destination Pin */}
        {schoolStop && (
          <Marker position={[schoolStop.lat, schoolStop.lng]} icon={createSchoolIcon()}>
            <Popup>
              <div className="text-xs p-1 font-sans">
                <p className="font-bold text-emerald-800">🏫 Green Valley Central Campus</p>
                <p className="text-slate-600">Final Destination</p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
