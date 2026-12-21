"use client";

import { useEffect, useState } from "react";
import { Save, Globe, Phone, Mail, Image as ImageIcon } from "lucide-react";

type SiteSettings = {
  id: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  facebook: string;
  instagram: string;
  twitter: string;
  serviceAreas: string[];
};

type Hero = {
  badgeEn: string;
  badgeAr: string;
  headlineEn: string;
  headlineAr: string;
  subheadlineEn: string;
  subheadlineAr: string;
  ctaTextEn: string;
  ctaTextAr: string;
  backgroundImage: string;
  heroImage: string;
};

type NanoCoating = {
  labelEn: string;
  labelAr: string;
  descriptionEn: string;
  descriptionAr: string;
  surchargePercent: number;
  badgeTextEn: string;
  badgeTextAr: string;
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [hero, setHero] = useState<Hero | null>(null);
  const [nano, setNano] = useState<NanoCoating | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [uploadingImage, setUploadingImage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        setSettings(data.siteSettings);
        setHero(data.hero);
        setNano(data.nanoCoating);
      })
      .catch(() => {});
  }, []);

  const handleImageUpload = async (target: string, file: File | null) => {
    if (!file) return;
    setUploadingImage(target);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.success) {
        if (target === "bg") setHero({ ...hero!, backgroundImage: data.url });
        if (target === "hero") setHero({ ...hero!, heroImage: data.url });
      }
    } catch {}
    setUploadingImage(null);
  };

  const save = async () => {
    setSaving(true);
    try {
      const body: Record<string, unknown> = {};
      if (settings) body.siteSettings = settings;
      if (hero) body.hero = hero;
      if (nano) body.nanoCoating = nano;

      await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setMessage("All settings saved!");
      setTimeout(() => setMessage(""), 3000);
    } catch {
      setMessage("Error saving settings");
    }
    setSaving(false);
  };

  if (!settings || !hero || !nano) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Site Settings</h1>
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-brand-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-600 transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save All Changes"}
        </button>
      </div>

      {message && (
        <div className="mb-6 px-4 py-3 bg-emerald-50 text-emerald-700 text-sm rounded-xl">
          {message}
        </div>
      )}

      <div className="space-y-6">
        {/* Hero Content */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-brand-500" /> Hero Section Content
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* EN fields */}
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">English</p>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Badge</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={hero.badgeEn} onChange={(e) => setHero({ ...hero, badgeEn: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Headline</label>
                <textarea className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" rows={2} value={hero.headlineEn} onChange={(e) => setHero({ ...hero, headlineEn: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Subheadline</label>
                <textarea className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" rows={2} value={hero.subheadlineEn} onChange={(e) => setHero({ ...hero, subheadlineEn: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">CTA Text</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={hero.ctaTextEn} onChange={(e) => setHero({ ...hero, ctaTextEn: e.target.value })} />
              </div>
            </div>
            {/* AR fields */}
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">العربية</p>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">الشارة</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={hero.badgeAr} onChange={(e) => setHero({ ...hero, badgeAr: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">العنوان</label>
                <textarea className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" rows={2} value={hero.headlineAr} onChange={(e) => setHero({ ...hero, headlineAr: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">النص الفرعي</label>
                <textarea className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" rows={2} value={hero.subheadlineAr} onChange={(e) => setHero({ ...hero, subheadlineAr: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">نص الدعوة</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={hero.ctaTextAr} onChange={(e) => setHero({ ...hero, ctaTextAr: e.target.value })} />
              </div>
            </div>
          </div>
          {/* Hero images */}
          <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-100">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Background Image</label>
              <div className="flex gap-3 items-center">
                <input type="text" className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm" value={hero.backgroundImage || ""} onChange={(e) => setHero({ ...hero, backgroundImage: e.target.value })} placeholder="URL or /uploads/..." />
                <label className="px-3 py-2 bg-gray-100 text-gray-600 text-sm rounded-xl cursor-pointer hover:bg-gray-200 transition-colors whitespace-nowrap">
                  {uploadingImage === "bg" ? "..." : "Upload"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload("bg", e.target.files?.[0] ?? null)} />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">Hero Image</label>
              <div className="flex gap-3 items-center">
                <input type="text" className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm" value={hero.heroImage || ""} onChange={(e) => setHero({ ...hero, heroImage: e.target.value })} placeholder="URL or /uploads/..." />
                <label className="px-3 py-2 bg-gray-100 text-gray-600 text-sm rounded-xl cursor-pointer hover:bg-gray-200 transition-colors whitespace-nowrap">
                  {uploadingImage === "hero" ? "..." : "Upload"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload("hero", e.target.files?.[0] ?? null)} />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Nano Coating */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Nano Coating Config</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">English</p>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Label</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.labelEn} onChange={(e) => setNano({ ...nano, labelEn: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.descriptionEn} onChange={(e) => setNano({ ...nano, descriptionEn: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Badge Text</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.badgeTextEn} onChange={(e) => setNano({ ...nano, badgeTextEn: e.target.value })} />
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">العربية</p>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">التسمية</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.labelAr} onChange={(e) => setNano({ ...nano, labelAr: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">الوصف</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.descriptionAr} onChange={(e) => setNano({ ...nano, descriptionAr: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">نص الشارة</label>
                <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.badgeTextAr} onChange={(e) => setNano({ ...nano, badgeTextAr: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Surcharge %</label>
              <input type="number" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.surchargePercent} onChange={(e) => setNano({ ...nano, surchargePercent: Number(e.target.value) })} />
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Phone className="w-4 h-4 text-brand-500" /> Contact Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">WhatsApp Number</label>
              <input type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.whatsappNumber} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Phone</label>
              <input type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
              <input type="email" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
            </div>
          </div>
        </div>

        {/* Social */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-500" /> Social Media
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Facebook</label>
              <input type="url" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.facebook || ""} onChange={(e) => setSettings({ ...settings, facebook: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Instagram</label>
              <input type="url" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.instagram || ""} onChange={(e) => setSettings({ ...settings, instagram: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Twitter / X</label>
              <input type="url" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.twitter || ""} onChange={(e) => setSettings({ ...settings, twitter: e.target.value })} />
            </div>
          </div>
        </div>

        {/* Service Areas */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Service Areas</h3>
          <div className="flex flex-wrap gap-2">
            {(settings.serviceAreas || []).map((area, i) => (
              <span key={i} className="inline-flex items-center gap-1 bg-brand-50 text-brand-700 text-sm font-medium px-3 py-1.5 rounded-lg border border-brand-200">
                {area}
                <button className="text-brand-400 hover:text-brand-600 ml-1" onClick={() => { const updated = settings.serviceAreas.filter((_, idx) => idx !== i); setSettings({ ...settings, serviceAreas: updated }); }}>&times;</button>
              </span>
            ))}
            <button className="text-sm text-brand-500 font-medium hover:text-brand-600 px-2 py-1" onClick={() => { const area = prompt("Enter new service area:"); if (area) setSettings({ ...settings, serviceAreas: [...settings.serviceAreas, area] }); }}>+ Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}