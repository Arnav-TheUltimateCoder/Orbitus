"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import confetti from "canvas-confetti";
import {
  ActiveRole,
  BusStop,
  BusTelemetry,
  FeeState,
  Quiz,
  SchoolInstitution,
  SchoolNotice,
  StudentPassenger,
  TimetableEntry,
} from "@/types";
import {
  DEMO_SCHOOLS,
  INITIAL_FEE_STATE,
  INITIAL_NOTICES,
  INITIAL_QUIZZES,
  INITIAL_STUDENTS,
  INITIAL_TELEMETRY,
  INITIAL_TIMETABLE,
  ROUTE_WAYPOINTS,
} from "@/data/mockData";
import { isDevMode, roleFromClaims, schoolIdFromClaims } from "@/lib/auth";
import type { AppRole } from "@/lib/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface CampusContextType {
  role: ActiveRole;
  setRole: (role: ActiveRole) => void;
  userId: string | null;
  schoolId: string | null;
  signOut: () => Promise<void>;
  authIntent: AppRole | null;
  selectAuthRole: (role: AppRole) => void;
  // School & Tenancy
  schools: SchoolInstitution[];
  currentSchool: SchoolInstitution;
  setSelectedSchool: (schoolIdOrSlug: string) => void;
  registerSchool: (school: Omit<SchoolInstitution, "id">) => SchoolInstitution;
  fastLogin: (role: AppRole, schoolIdOrSlug?: string) => void;

  // Bus Telemetry
  telemetry: BusTelemetry;
  students: StudentPassenger[];
  isSimulatorActive: boolean;
  isRealGpsActive: boolean;
  startTrip: () => void;
  pauseTrip: () => void;
  toggleSimulator: (forceState?: boolean) => void;
  toggleRealGps: () => void;
  reportDelay: (minutes: number) => void;
  toggleOffline: () => void;
  updateStudentStatus: (id: string, status: "waiting" | "boarded" | "dropped") => void;
  // Fees & UPI
  feeState: FeeState;
  simulateBankWebhook: () => void;
  resetFeeStatus: () => void;
  // Quizzes & Academic
  quizzes: Quiz[];
  addQuiz: (quiz: Quiz) => void;
  submitQuizScore: (quizId: string, score: number, total: number, answers: Record<number, number>) => void;
  addStudent: (student: Omit<StudentPassenger, "id"> & { id?: string; rollNo?: string; admissionNo?: string; section?: string; feeStatus?: "paid" | "due" }) => StudentPassenger;
  updateStudent: (id: string, updates: Partial<StudentPassenger>) => void;
  deleteStudent: (id: string) => void;
  // Notices & Timetable
  notices: SchoolNotice[];
  addNotice: (notice: Omit<SchoolNotice, "id" | "date"> & { id?: string; date?: string }) => SchoolNotice;
  deleteNotice: (id: string) => void;
  timetable: TimetableEntry[];
  // Attendance Tracking
  attendanceHistory: Record<string, Record<string, "present" | "absent" | "late">>;
  saveAttendanceRecord: (date: string, records: Record<string, "present" | "absent" | "late">) => void;
}

const CampusContext = createContext<CampusContextType | undefined>(undefined);

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const devSandbox = isDevMode();
  const [role, setRoleState] = useState<ActiveRole>("landing");
  const [schools, setSchools] = useState<SchoolInstitution[]>(devSandbox ? DEMO_SCHOOLS : []);
  const [currentSchool, setCurrentSchool] = useState<SchoolInstitution>(
    devSandbox
      ? DEMO_SCHOOLS[0]
      : {
          id: "",
          name: "Orbitus School",
          slug: "orbitus",
          type: "school",
          city: "",
          adminEmail: "",
          adminPassword: "",
          upiId: "",
          tagline: "Verified School Workspace",
        }
  );
  const [userId, setUserId] = useState<string | null>(null);
  const [schoolId, setSchoolId] = useState<string | null>(devSandbox ? DEMO_SCHOOLS[0].id : null);
  const [authIntent, setAuthIntent] = useState<AppRole | null>(null);
  const [telemetry, setTelemetry] = useState<BusTelemetry>(INITIAL_TELEMETRY);
  const [students, setStudents] = useState<StudentPassenger[]>(devSandbox ? INITIAL_STUDENTS : []);
  const [isSimulatorActive, setIsSimulatorActive] = useState<boolean>(devSandbox);
  const [isRealGpsActive, setIsRealGpsActive] = useState<boolean>(false);
  const [feeState, setFeeState] = useState<FeeState>(INITIAL_FEE_STATE);
  const [quizzes, setQuizzes] = useState<Quiz[]>(devSandbox ? INITIAL_QUIZZES : []);
  const [notices, setNotices] = useState<SchoolNotice[]>(devSandbox ? INITIAL_NOTICES : []);
  const [timetable] = useState<TimetableEntry[]>(INITIAL_TIMETABLE);
  const [attendanceHistory, setAttendanceHistory] = useState<Record<string, Record<string, "present" | "absent" | "late">>>({});

  const waypointIndexRef = useRef<number>(0);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);
  const watchPositionIdRef = useRef<number | null>(null);

  const setSelectedSchool = useCallback(
    (idOrSlug: string) => {
      const found = schools.find((s) => s.id === idOrSlug || s.slug === idOrSlug);
      if (found) {
        setCurrentSchool(found);
        setSchoolId(found.id);
      }
    },
    [schools]
  );

  const registerSchool = useCallback((schoolData: Omit<SchoolInstitution, "id">) => {
    const newId = `school-custom-${Date.now()}`;
    const fullSchool: SchoolInstitution = {
      ...schoolData,
      id: newId,
      isCustomRegistered: true,
    };
    setSchools((prev) => {
      const updated = [fullSchool, ...prev];
      if (typeof window !== "undefined") {
        localStorage.setItem("orbitus_schools", JSON.stringify(updated));
      }
      return updated;
    });
    setCurrentSchool(fullSchool);
    setSchoolId(newId);
    return fullSchool;
  }, []);

  const fastLogin = useCallback(
    (targetRole: AppRole, schoolIdOrSlug?: string) => {
      if (schoolIdOrSlug) {
        const found = schools.find((s) => s.id === schoolIdOrSlug || s.slug === schoolIdOrSlug);
        if (found) {
          setCurrentSchool(found);
          setSchoolId(found.id);
        }
      }
      setRoleState(targetRole);
    },
    [schools]
  );

  const setRole = useCallback((next: ActiveRole) => {
    setRoleState(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("orbitus_mock_role", next);
      document.cookie = `orbitus_demo_role=${next}; path=/; max-age=86400; SameSite=Lax`;
    }
  }, []);

  const signOut = useCallback(async () => {
    const client = createSupabaseBrowserClient();
    if (client) {
      await client.auth.signOut();
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("orbitus_mock_role");
      document.cookie = "orbitus_demo_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
    }
    setUserId(null);
    setRoleState("landing");
  }, []);

  const selectAuthRole = useCallback((next: AppRole) => {
    setAuthIntent(next);
    setRoleState("auth");
  }, []);

  // Restore stored role and enforce Subdomain Tenant on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      // 1. Enforce SaaS Subdomain Tenant Isolation
      const match = document.cookie.match(/(?:(?:^|.*;\s*)orbitus_tenant_slug\s*\=\s*([^;]*).*$)|^.*$/);
      const tenantSlug = match ? match[1] : null;
      
      if (tenantSlug) {
        const found = DEMO_SCHOOLS.find((s) => s.slug === tenantSlug);
        if (found) {
          setCurrentSchool(found);
          setSchoolId(found.id);
        }
      }

      // 2. Restore Demo Role only in dev mode
      if (isDevMode()) {
        const stored = localStorage.getItem("orbitus_mock_role");
        if (stored && ["student", "teacher", "parent", "admin", "driver", "receptionist", "accountant", "admissions_officer"].includes(stored)) {
          setRoleState(stored as ActiveRole);
        }

        // 3. Restore Persistent Demo Students
        const storedStudents = localStorage.getItem("orbitus_students");
        if (storedStudents) {
          try {
            const parsed = JSON.parse(storedStudents);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setStudents(parsed);
            }
          } catch {}
        }

        // 4. Restore Persistent Demo Notices
        const storedNotices = localStorage.getItem("orbitus_notices");
        if (storedNotices) {
          try {
            const parsed = JSON.parse(storedNotices);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setNotices(parsed);
            }
          } catch {}
        }

        // 5. Restore Persistent Demo Schools
        const storedSchools = localStorage.getItem("orbitus_schools");
        if (storedSchools) {
          try {
            const parsed = JSON.parse(storedSchools);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setSchools(parsed);
            }
          } catch {}
        }
      }

      // 6. Restore Persistent Attendance History
      const storedAttendance = localStorage.getItem("orbitus_attendance_history");
      if (storedAttendance) {
        try {
          setAttendanceHistory(JSON.parse(storedAttendance));
        } catch {}
      }

      // 7. Restore Persistent Fee State
      const storedFee = localStorage.getItem("orbitus_fee_state");
      if (storedFee) {
        try {
          setFeeState(JSON.parse(storedFee));
        } catch {}
      }
    }
  }, []);

  useEffect(() => {
    const client = createSupabaseBrowserClient();
    if (!client) return;

    const syncUserSchool = async (userEmail?: string, authUserId?: string) => {
      if (!userEmail && !authUserId) return;
      try {
        const cleanEmail = userEmail ? userEmail.toLowerCase() : "";
        
        // 1. Check authoritative profile via /api/auth/me and hydrate live school state
        const meRes = await fetch("/api/auth/me").catch(() => null);
        if (meRes && meRes.ok) {
          const meData = await meRes.json();
          if (meData.role) setRoleState(meData.role as ActiveRole);
          if (meData.schoolId) setSchoolId(meData.schoolId);
        }

        // Hydrate real notices & students if not demo mock account
        const isDemoOrbitusEmail = cleanEmail.endsWith(".orbitus");
        if (!isDemoOrbitusEmail) {
          fetch("/api/notices")
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
              if (d && Array.isArray(d.notices)) {
                setNotices(
                  d.notices.map((n: any) => ({
                    id: n.id,
                    title: n.title,
                    category: n.category === "transport" ? "Transit" : n.category === "urgent" ? "Urgent" : n.category === "event" ? "Event" : "Academic",
                    date: (n.published_at || n.created_at || "").slice(0, 10),
                    priority: n.priority === "high" || n.priority === "urgent" || n.priority === "critical" ? "high" : "normal",
                    content: n.content,
                    author: n.publisher?.full_name || "School Administration",
                  }))
                );
              }
            })
            .catch(() => {});

          fetch("/api/students")
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
              if (d && Array.isArray(d.students)) {
                setStudents(
                  d.students.map((s: any) => ({
                    id: s.id,
                    name: s.full_name,
                    grade: s.grade || "Assigned",
                    stopName: "School Route",
                    status: "waiting" as const,
                    guardianPhone: s.admission_no || "",
                  }))
                );
              }
            })
            .catch(() => {});
        }

        // 2. Check if user is linked to a school via public.users
        if (authUserId || cleanEmail) {
          const filter = authUserId 
            ? `auth_id.eq.${authUserId},id.eq.${authUserId}${cleanEmail ? `,email.eq.${cleanEmail}` : ""}`
            : `email.eq.${cleanEmail}`;

          const { data: userRecs } = await client
            .from("users")
            .select("*, schools(*)")
            .or(filter)
            .limit(1);

          if (userRecs && userRecs[0] && (userRecs[0] as any).schools) {
            const s = (userRecs[0] as any).schools;
            const updatedSchool: SchoolInstitution = {
              id: s.id,
              name: s.name,
              slug: s.slug,
              type: "school",
              city: s.city || "Headquarters",
              affiliation: s.board || "CBSE",
              adminEmail: s.email || cleanEmail,
              adminPassword: "",
              upiId: s.upi_vpa || "orbitus@upi",
              tagline: "Verified Institution on Orbitus",
              isCustomRegistered: true,
            };
            setCurrentSchool(updatedSchool);
            setSchoolId(s.id);
            setSchools(prev => {
              if (prev.some(item => item.id === s.id)) return prev;
              return [updatedSchool, ...prev];
            });
            return;
          }
        }

        // 2. Check direct school registration matching email
        if (cleanEmail) {
          const { data: schools } = await client
            .from("schools")
            .select("*")
            .eq("email", cleanEmail)
            .limit(1);

          if (schools && schools[0]) {
            const s = schools[0];
            const updatedSchool: SchoolInstitution = {
              id: s.id,
              name: s.name,
              slug: s.slug,
              type: "school",
              city: s.city || "Headquarters",
              affiliation: s.board || "CBSE",
              adminEmail: s.email || cleanEmail,
              adminPassword: "",
              upiId: s.upi_vpa || "orbitus@upi",
              tagline: "Verified Institution on Orbitus",
              isCustomRegistered: true,
            };
            setCurrentSchool(updatedSchool);
            setSchoolId(s.id);
            setSchools(prev => {
              if (prev.some(item => item.id === s.id)) return prev;
              return [updatedSchool, ...prev];
            });
          }
        }
      } catch {}
    };

    client.auth.getUser().then(({ data }) => {
      if (!data.user) return;
      setUserId(data.user.id);
      setSchoolId(schoolIdFromClaims(data.user));
      setRoleState(roleFromClaims(data.user));
      syncUserSchool(data.user.email, data.user.id);
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUserId(session.user.id);
        setSchoolId(schoolIdFromClaims(session.user));
        setRoleState(roleFromClaims(session.user));
        syncUserSchool(session.user.email, session.user.id);
        return;
      }
      const localRole = isDevMode() && typeof window !== "undefined" ? localStorage.getItem("orbitus_mock_role") : null;
      if (localRole && ["student", "teacher", "parent", "admin", "driver", "receptionist", "accountant", "admissions_officer"].includes(localRole)) {
        setRoleState(localRole as ActiveRole);
        return;
      }
      setUserId(null);
      setSchoolId(null);
      setRoleState("landing");
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Supabase Realtime is the cross-device source of truth for live transport.
  useEffect(() => {
    const client = createSupabaseBrowserClient();
    if (!client || !schoolId) return;

    const channel = client
      .channel(`bus-telemetry:${schoolId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bus_telemetry" },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          if (!row.lat || !row.lng) return;
          setTelemetry((previous) => ({
            ...previous,
            lat: Number(row.lat),
            lng: Number(row.lng),
            speed: Number(row.speed ?? previous.speed),
            heading: Number(row.heading ?? previous.heading),
            delayMinutes: Number(row.delay_minutes ?? previous.delayMinutes),
            isOffline: Boolean(row.is_offline),
            lastSignalTime: "Live GPS",
          }));
        }
      )
      .subscribe();

    return () => { void client.removeChannel(channel); };
  }, [schoolId]);

  // Initialize BroadcastChannel for cross-tab sync
  useEffect(() => {
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      const channel = new BroadcastChannel("orbitus-state-sync");
      broadcastChannelRef.current = channel;

      channel.onmessage = (event) => {
        const { type, payload } = event.data;
        if (type === "TELEMETRY_UPDATE") {
          setTelemetry((prev) => ({ ...prev, ...payload }));
        } else if (type === "FEE_UPDATE") {
          setFeeState((prev) => ({ ...prev, ...payload }));
        } else if (type === "QUIZ_ADDED") {
          setQuizzes((prev) => [payload, ...prev.filter((q) => q.id !== payload.id)]);
        } else if (type === "STUDENT_UPDATE") {
          setStudents(payload);
        } else if (type === "NOTICES_UPDATE") {
          setNotices(payload);
        } else if (type === "ATTENDANCE_UPDATE") {
          setAttendanceHistory(payload);
        } else if (type === "SCHOOLS_UPDATE") {
          setSchools(payload);
        }
      };

      return () => {
        channel.close();
      };
    }
  }, []);

  // Broadcast helper
  const broadcast = useCallback((type: string, payload: unknown) => {
    if (broadcastChannelRef.current) {
      try {
        broadcastChannelRef.current.postMessage({ type, payload });
      } catch (err) {
        console.warn("BroadcastChannel error:", err);
      }
    }
  }, []);

  // Helper to calculate bearing between two coordinates
  const calculateBearing = (startLat: number, startLng: number, destLat: number, destLng: number) => {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const toDeg = (rad: number) => (rad * 180) / Math.PI;

    const y = Math.sin(toRad(destLng - startLng)) * Math.cos(toRad(destLat));
    const x =
      Math.cos(toRad(startLat)) * Math.sin(toRad(destLat)) -
      Math.sin(toRad(startLat)) * Math.cos(toRad(destLat)) * Math.cos(toRad(destLng - startLng));
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  };

  // Helper to calculate distance in meters
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // metres
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  // Smooth Route Simulator Loop
  useEffect(() => {
    if (!isSimulatorActive || isRealGpsActive) return;

    const interval = setInterval(() => {
      waypointIndexRef.current = (waypointIndexRef.current + 1) % ROUTE_WAYPOINTS.length;
      const nextIdx = waypointIndexRef.current;
      const prevIdx = (nextIdx - 1 + ROUTE_WAYPOINTS.length) % ROUTE_WAYPOINTS.length;

      const currentCoord = ROUTE_WAYPOINTS[nextIdx];
      const prevCoord = ROUTE_WAYPOINTS[prevIdx];
      const bearing = Math.round(calculateBearing(prevCoord[0], prevCoord[1], currentCoord[0], currentCoord[1]));

      // realistic speed fluctuation 28 - 42 km/h
      const randomizedSpeed = Math.floor(Math.random() * 14) + 28;

      setTelemetry((prev) => {
        // Check which stops are reached or completed
        const updatedStops = prev.stops.map((stop) => {
          const dist = calculateDistance(currentCoord[0], currentCoord[1], stop.lat, stop.lng);
          if (dist < 300) {
            return { ...stop, isCompleted: true };
          }
          return stop;
        });

        // Determine current next upcoming stop
        const nextUpcomingStopIndex = updatedStops.findIndex((s) => !s.isCompleted);
        const activeNextStop = nextUpcomingStopIndex === -1 ? updatedStops.length - 1 : nextUpcomingStopIndex;

        const updated: BusTelemetry = {
          ...prev,
          lat: currentCoord[0],
          lng: currentCoord[1],
          heading: bearing,
          speed: prev.isOffline ? 0 : randomizedSpeed,
          nextStopIndex: activeNextStop,
          isTripActive: true,
          stops: updatedStops,
          lastSignalTime: "Active (2s ago)",
        };

        broadcast("TELEMETRY_UPDATE", updated);
        return updated;
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [isSimulatorActive, isRealGpsActive, broadcast]);

  // Trip controls
  const startTrip = () => {
    setTelemetry((prev) => {
      const updated = { ...prev, isTripActive: true };
      broadcast("TELEMETRY_UPDATE", updated);
      return updated;
    });
    setIsSimulatorActive(true);
  };

  const pauseTrip = () => {
    setTelemetry((prev) => {
      const updated = { ...prev, isTripActive: false, speed: 0 };
      broadcast("TELEMETRY_UPDATE", updated);
      return updated;
    });
    setIsSimulatorActive(false);
  };

  const toggleSimulator = (forceState?: boolean) => {
    setIsSimulatorActive((prev) => {
      const nextVal = forceState !== undefined ? forceState : !prev;
      if (nextVal) {
        setIsRealGpsActive(false);
        if (watchPositionIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchPositionIdRef.current);
          watchPositionIdRef.current = null;
        }
      }
      return nextVal;
    });
  };

  const toggleRealGps = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    if (isRealGpsActive) {
      // Turn off real GPS
      if (watchPositionIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchPositionIdRef.current);
        watchPositionIdRef.current = null;
      }
      setIsRealGpsActive(false);
      setIsSimulatorActive(true);
    } else {
      // Turn on real GPS
      setIsSimulatorActive(false);
      setIsRealGpsActive(true);

      watchPositionIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, speed, heading } = position.coords;
          setTelemetry((prev) => {
            const updated: BusTelemetry = {
              ...prev,
              lat: latitude,
              lng: longitude,
              speed: speed ? Math.round(speed * 3.6) : 32,
              heading: heading || prev.heading,
              lastSignalTime: "Real GPS (Live)",
            };
            broadcast("TELEMETRY_UPDATE", updated);
            return updated;
          });
        },
        (error) => {
          console.warn("GPS watchPosition error:", error.message);
          alert("GPS telemetry permission denied or unavailable. Reverting to route simulator.");
          setIsRealGpsActive(false);
          setIsSimulatorActive(true);
        },
        { enableHighAccuracy: true, maximumAge: 1000 }
      );
    }
  };

  const reportDelay = (minutes: number) => {
    setTelemetry((prev) => {
      const updated = {
        ...prev,
        delayMinutes: prev.delayMinutes + minutes,
      };
      broadcast("TELEMETRY_UPDATE", updated);
      return updated;
    });
  };

  const toggleOffline = () => {
    setTelemetry((prev) => {
      const updated = {
        ...prev,
        isOffline: !prev.isOffline,
        lastSignalTime: prev.isOffline ? "Reconnected" : "Signal Lost 4m ago",
      };
      broadcast("TELEMETRY_UPDATE", updated);
      return updated;
    });
  };

  const updateStudentStatus = (id: string, status: "waiting" | "boarded" | "dropped") => {
    setStudents((prev) => {
      const updated = prev.map((stu) => (stu.id === id ? { ...stu, status } : stu));
      if (typeof window !== "undefined") {
        localStorage.setItem("orbitus_students", JSON.stringify(updated));
      }
      broadcast("STUDENT_UPDATE", updated);
      return updated;
    });
  };

  const addStudent = useCallback((studentData: Omit<StudentPassenger, "id"> & { id?: string; rollNo?: string; admissionNo?: string; section?: string; feeStatus?: "paid" | "due" }) => {
    const newStudent: StudentPassenger = {
      ...studentData,
      id: studentData.id || `stu-${Date.now()}`,
      status: studentData.status || "waiting",
    };
    setStudents((prev) => {
      const updated = [newStudent, ...prev];
      if (typeof window !== "undefined") {
        localStorage.setItem("orbitus_students", JSON.stringify(updated));
      }
      broadcast("STUDENT_UPDATE", updated);
      return updated;
    });
    return newStudent;
  }, [broadcast]);

  const updateStudent = useCallback((id: string, updates: Partial<StudentPassenger>) => {
    setStudents((prev) => {
      const updated = prev.map((s) => (s.id === id ? { ...s, ...updates } : s));
      if (typeof window !== "undefined") {
        localStorage.setItem("orbitus_students", JSON.stringify(updated));
      }
      broadcast("STUDENT_UPDATE", updated);
      return updated;
    });
  }, [broadcast]);

  const deleteStudent = useCallback((id: string) => {
    setStudents((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      if (typeof window !== "undefined") {
        localStorage.setItem("orbitus_students", JSON.stringify(updated));
      }
      broadcast("STUDENT_UPDATE", updated);
      return updated;
    });
  }, [broadcast]);

  const addNotice = useCallback((noticeData: Omit<SchoolNotice, "id" | "date"> & { id?: string; date?: string }) => {
    const today = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const newNotice: SchoolNotice = {
      ...noticeData,
      id: noticeData.id || `notice-${Date.now()}`,
      date: noticeData.date || today,
    };
    setNotices((prev) => {
      const updated = [newNotice, ...prev];
      if (typeof window !== "undefined") {
        localStorage.setItem("orbitus_notices", JSON.stringify(updated));
      }
      broadcast("NOTICES_UPDATE", updated);
      return updated;
    });
    return newNotice;
  }, [broadcast]);

  const deleteNotice = useCallback((id: string) => {
    setNotices((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      if (typeof window !== "undefined") {
        localStorage.setItem("orbitus_notices", JSON.stringify(updated));
      }
      broadcast("NOTICES_UPDATE", updated);
      return updated;
    });
  }, [broadcast]);

  const saveAttendanceRecord = useCallback((date: string, records: Record<string, "present" | "absent" | "late">) => {
    setAttendanceHistory((prev) => {
      const updated = { ...prev, [date]: records };
      if (typeof window !== "undefined") {
        localStorage.setItem("orbitus_attendance_history", JSON.stringify(updated));
      }
      broadcast("ATTENDANCE_UPDATE", updated);
      return updated;
    });
  }, [broadcast]);

  // Fee state actions
  const simulateBankWebhook = () => {
    const randomUtr = "NPCI" + Math.floor(100000000000 + Math.random() * 900000000000);
    const now = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const updatedFee: FeeState = {
      ...feeState,
      status: "settled",
      utrNumber: randomUtr,
      verifiedAt: now,
    };

    setFeeState(updatedFee);
    if (typeof window !== "undefined") {
      localStorage.setItem("orbitus_fee_state", JSON.stringify(updatedFee));
    }
    broadcast("FEE_UPDATE", updatedFee);

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }
  };

  const resetFeeStatus = () => {
    const updatedFee: FeeState = {
      ...INITIAL_FEE_STATE,
      status: "unpaid",
      utrNumber: undefined,
      verifiedAt: undefined,
    };
    setFeeState(updatedFee);
    if (typeof window !== "undefined") {
      localStorage.setItem("orbitus_fee_state", JSON.stringify(updatedFee));
    }
    broadcast("FEE_UPDATE", updatedFee);
  };

  // Quiz actions
  const addQuiz = (newQuiz: Quiz) => {
    setQuizzes((prev) => {
      const updated = [newQuiz, ...prev];
      broadcast("QUIZ_ADDED", newQuiz);
      return updated;
    });
  };

  const submitQuizScore = (quizId: string, score: number, total: number, answers: Record<number, number>) => {
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setQuizzes((prev) =>
      prev.map((q) => {
        if (q.id === quizId) {
          return {
            ...q,
            studentScore: score,
            totalPossible: total,
            completedAt: now,
            userAnswers: answers,
          };
        }
        return q;
      })
    );

    if (score === total) {
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {
        // ignore
      }
    }
  };

  return (
    <CampusContext.Provider
      value={{
        role,
        setRole,
        userId,
        schoolId,
        signOut,
        authIntent,
        selectAuthRole,
        schools,
        currentSchool,
        setSelectedSchool,
        registerSchool,
        fastLogin,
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
        feeState,
        simulateBankWebhook,
        resetFeeStatus,
        quizzes,
        addQuiz,
        submitQuizScore,
        addStudent,
        updateStudent,
        deleteStudent,
        notices,
        addNotice,
        deleteNotice,
        timetable,
        attendanceHistory,
        saveAttendanceRecord,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
}

export function useCampusStore() {
  const context = useContext(CampusContext);
  if (!context) {
    throw new Error("useCampusStore must be used within a CampusProvider");
  }
  return context;
}
