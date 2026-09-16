"use client";

import { useState, useEffect } from "react";
import { 
  Layout, 
  Save, 
  Loader2, 
  Palette, 
  Type, 
  Phone, 
  Mail, 
  MapPin,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface CMSSettings {
  hero_title: string;
  hero_subtitle: string;
  primary_color: string;
  secondary_color: string;
  contact_email: string;
  contact_phone: string;
  address: string;
}

const defaultSettings: CMSSettings = {
  hero_title: "Welcome to Orbitus",
  hero_subtitle: "Empowering education through technology",
  primary_color: "#0f172a",
  secondary_color: "#3b82f6",
  contact_email: "contact@school.edu",
  contact_phone: "+1 234 567 8900",
  address: "123 Education Lane, Academic City",
};

export function CMSDashboard() {
  const [settings, setSettings] = useState<CMSSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/v1/cms/settings', {
        headers: session?.access_token ? { 'Authorization': `Bearer ${session.access_token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        setSettings({ ...defaultSettings, ...data });
      } else {
        console.warn("Failed to fetch settings, using defaults.");
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage(null);
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/v1/cms/settings', {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          ...(session?.access_token ? { 'Authorization': `Bearer ${session.access_token}` } : {})
        },
        body: JSON.stringify(settings)
      });
      
      if (res.ok) {
        setMessage({ type: 'success', text: 'Settings saved successfully.' });
      } else {
        setMessage({ type: 'error', text: 'Failed to save settings.' });
      }
    } catch (error) {
      console.error("Error saving settings:", error);
      setMessage({ type: 'error', text: 'An unexpected error occurred.' });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Loading CMS settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Layout className="w-6 h-6 text-blue-600" />
            Website Content Manager
          </h1>
          <p className="text-slate-500 text-sm mt-1">Configure your public school website appearance and details</p>
        </div>
        
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 focus:ring-2 focus:ring-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-xl flex items-center gap-3 text-sm font-medium border ${message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Typography & Content */}
        <section className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <Type className="w-5 h-5 text-indigo-500" />
            <h2 className="text-lg font-semibold text-slate-900">Hero Section</h2>
          </div>
          
          <div className="space-y-5">
            <div>
              <label htmlFor="hero_title" className="block text-sm font-medium text-slate-700 mb-1">
                Hero Title
              </label>
              <input
                type="text"
                id="hero_title"
                name="hero_title"
                value={settings.hero_title}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                placeholder="Enter hero title"
              />
            </div>
            
            <div>
              <label htmlFor="hero_subtitle" className="block text-sm font-medium text-slate-700 mb-1">
                Hero Subtitle
              </label>
              <textarea
                id="hero_subtitle"
                name="hero_subtitle"
                value={settings.hero_subtitle}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors resize-none"
                placeholder="Enter hero subtitle"
              />
            </div>
          </div>
        </section>

        {/* Branding & Colors */}
        <section className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <Palette className="w-5 h-5 text-rose-500" />
            <h2 className="text-lg font-semibold text-slate-900">Branding Colors</h2>
          </div>
          
          <div className="space-y-6">
            <div>
              <label htmlFor="primary_color" className="block text-sm font-medium text-slate-700 mb-2">
                Primary Color
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="color"
                  id="primary_color"
                  name="primary_color"
                  value={settings.primary_color}
                  onChange={handleChange}
                  className="w-12 h-12 p-1 rounded-xl bg-white border border-slate-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.primary_color}
                  name="primary_color"
                  onChange={handleChange}
                  className="flex-1 px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="secondary_color" className="block text-sm font-medium text-slate-700 mb-2">
                Secondary Color
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="color"
                  id="secondary_color"
                  name="secondary_color"
                  value={settings.secondary_color}
                  onChange={handleChange}
                  className="w-12 h-12 p-1 rounded-xl bg-white border border-slate-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.secondary_color}
                  name="secondary_color"
                  onChange={handleChange}
                  className="flex-1 px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono text-sm"
                />
              </div>
            </div>
            
            {/* Live Preview of Colors */}
            <div className="mt-6 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
              <p className="text-xs font-medium text-slate-500 mb-3 uppercase tracking-wider">Preview</p>
              <div className="flex gap-3">
                <div 
                  className="px-4 py-2 rounded-lg text-white text-sm font-medium" 
                  style={{ backgroundColor: settings.primary_color }}
                >
                  Primary Button
                </div>
                <div 
                  className="px-4 py-2 rounded-lg text-white text-sm font-medium" 
                  style={{ backgroundColor: settings.secondary_color }}
                >
                  Secondary Button
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200/60 p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <Phone className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-semibold text-slate-900">Contact Information</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="contact_email" className="block text-sm font-medium text-slate-700 mb-1">
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="w-4 h-4 text-slate-400" />
                  Email Address
                </div>
              </label>
              <input
                type="email"
                id="contact_email"
                name="contact_email"
                value={settings.contact_email}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                placeholder="school@example.com"
              />
            </div>
            
            <div>
              <label htmlFor="contact_phone" className="block text-sm font-medium text-slate-700 mb-1">
                <div className="flex items-center gap-2 mb-1">
                  <Phone className="w-4 h-4 text-slate-400" />
                  Phone Number
                </div>
              </label>
              <input
                type="tel"
                id="contact_phone"
                name="contact_phone"
                value={settings.contact_phone}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                placeholder="+1 (234) 567-8900"
              />
            </div>
            
            <div className="md:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-slate-700 mb-1">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  Physical Address
                </div>
              </label>
              <textarea
                id="address"
                name="address"
                value={settings.address}
                onChange={handleChange}
                rows={2}
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors resize-none"
                placeholder="School full address"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
