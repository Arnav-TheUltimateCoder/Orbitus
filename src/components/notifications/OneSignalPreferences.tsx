"use client";

import { useState, useEffect } from "react";
import { NOTIFICATION_CATEGORIES, NotificationCategory } from "@/lib/onesignal/categories";
import { Bell, BellOff, Loader2 } from "lucide-react";

declare global {
  interface Window {
    OneSignalDeferred: any[];
    OneSignal: any;
  }
}

export default function OneSignalPreferences() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tags, setTags] = useState<Record<string, string>>({});
  
  // Default states for toggles
  const [preferences, setPreferences] = useState<Record<NotificationCategory, boolean>>({
    cat_alerts: true, // Always true essentially, but let's show it
    cat_academics: true,
    cat_attendance: true,
    cat_events: false,
    cat_admin: false,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const initOneSignal = async () => {
      window.OneSignalDeferred = window.OneSignalDeferred || [];
      window.OneSignalDeferred.push(async function(OneSignal: any) {
        
        // Check current subscription status
        const isPushEnabled = OneSignal.User.PushSubscription.optedIn;
        setIsSubscribed(isPushEnabled);

        // If subscribed, fetch current tags
        if (isPushEnabled) {
          const currentTags = await OneSignal.User.getTags();
          setTags(currentTags || {});
          
          // Map OneSignal tags to local preferences
          const updatedPrefs = { ...preferences };
          (Object.keys(NOTIFICATION_CATEGORIES) as NotificationCategory[]).forEach(cat => {
            // If tag exists and is "1", it's enabled. If missing, we default it to true for core, false for others
            // Let's assume if they haven't explicitly set it, we rely on standard defaults.
            if (currentTags && currentTags[cat] !== undefined) {
              updatedPrefs[cat] = currentTags[cat] === "1";
            } else {
              // Standard defaults
              updatedPrefs[cat] = ["cat_alerts", "cat_academics", "cat_attendance"].includes(cat);
            }
          });
          setPreferences(updatedPrefs);
        }
        
        setLoading(false);

        // Listen for subscription changes
        OneSignal.User.PushSubscription.addEventListener("change", (e: any) => {
           setIsSubscribed(e.current.optedIn);
        });
      });
    };

    initOneSignal();
  }, []);

  const toggleSubscription = async () => {
    if (typeof window === "undefined" || !window.OneSignal) return;
    setLoading(true);
    
    if (isSubscribed) {
      await window.OneSignal.User.PushSubscription.optOut();
    } else {
      await window.OneSignal.User.PushSubscription.optIn();
    }
    
    setIsSubscribed(!isSubscribed);
    setLoading(false);
  };

  const handleToggleCategory = async (category: NotificationCategory) => {
    if (!isSubscribed || typeof window === "undefined" || !window.OneSignal) return;
    
    const newValue = !preferences[category];
    
    // Optimistic UI update
    setPreferences(prev => ({ ...prev, [category]: newValue }));

    if (newValue) {
      await window.OneSignal.User.addTag(category, "1");
    } else {
      await window.OneSignal.User.addTag(category, "0"); // or removeTag
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-6 border rounded-xl bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="border rounded-xl bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 p-6 shadow-sm max-w-md">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-neutral-900 dark:text-white">Push Notifications</h3>
          <p className="text-sm text-neutral-500">Manage device alerts</p>
        </div>
        <button
          onClick={toggleSubscription}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${
            isSubscribed 
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" 
              : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400"
          }`}
        >
          {isSubscribed ? <><Bell className="h-4 w-4" /> Enabled</> : <><BellOff className="h-4 w-4" /> Disabled</>}
        </button>
      </div>

      <div className={`space-y-4 transition-opacity duration-300 ${isSubscribed ? "opacity-100" : "opacity-50 pointer-events-none"}`}>
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Preferences</p>
        
        {(Object.entries(NOTIFICATION_CATEGORIES) as [NotificationCategory, string][]).map(([key, label]) => (
          <div key={key} className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              {label}
            </span>
            <button
              onClick={() => handleToggleCategory(key)}
              disabled={key === "cat_alerts"} // Prevent disabling emergency alerts
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                preferences[key] ? "bg-emerald-500" : "bg-neutral-300 dark:bg-neutral-700"
              } ${key === "cat_alerts" ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  preferences[key] ? "translate-x-2" : "-translate-x-2"
                }`}
              />
            </button>
          </div>
        ))}

        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-lg text-xs">
          <strong>Note:</strong> Emergency and Urgent priority notices will bypass these preferences to ensure student safety.
        </div>
      </div>
    </div>
  );
}
