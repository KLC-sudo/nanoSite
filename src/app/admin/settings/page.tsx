"use client";

import { useEffect, useState, useRef } from "react";
import { Save, Globe, Phone, Image as ImageIcon } from "lucide-react";

type SiteSettings = {
  id: string;
  logo: string;
  favicon: string;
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
  comparisonBefore: string;
  comparisonAfter: string;
  overlayOpacity: number;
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

function ImageUploader({ label, value, onUrlChange, showResize, acceptVideo }: { label: string; value: string; onUrlChange: (url: string) => void; showResize?: boolean; acceptVideo?: boolean }) {
  const [uploading, setUploading] = useState(false);
  const [resizePercent, setResizePercent] = useState(100);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isVideoUrl = (url: string) => {
    const u = url.toLowerCase();
    return u.endsWith(".mp4") || u.endsWith(".webm") || u.endsWith(".mov");
  };

  const doUpload = async (file: File, sizePct?: number) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (sizePct) fd.append("size", String(sizePct));
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd, credentials: "include" });
      const data = await res.json();
      if (data.success) onUrlChange(data.url);
    } catch (e) {
      console.error("Upload failed", e);
    }
    setUploading(false);
  };

  const pickFile = (file: File | null) => {
    if (!file) return;
    setPendingFile(file);
    // Immediately upload with current resize percent
    doUpload(file, showResize ? resizePercent : undefined);
  };

  const reUpload = () => {
    if (pendingFile) doUpload(pendingFile, resizePercent);
  };

  return (
    <div className="border border-gray-100 rounded-xl p-4 bg-gray-50/50">
      <label className="block text-xs font-medium text-gray-500 mb-2">{label}</label>
      <div className="flex gap-3 items-start">
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <input type="text" className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm" value={value} onChange={(e) => onUrlChange(e.target.value)} placeholder="URL or /api/uploads/..." />
            <label className="px-3 py-2 bg-white border border-gray-200 text-gray-600 text-sm rounded-xl cursor-pointer hover:bg-gray-50 transition-colors whitespace-nowrap">
              {uploading ? "Uploading..." : "Upload"}
              <input ref={fileInputRef} type="file" accept={acceptVideo ? "image/*,video/*" : "image/*"} className="hidden" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
            </label>
          </div>
          {showResize && (
            <div className="bg-white rounded-lg border border-gray-200 p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500">Resize width: <strong>{Math.round(resizePercent * 8)}px</strong></p>
                {pendingFile && (
                  <button onClick={reUpload} className="text-xs font-semibold text-brand-500 hover:text-brand-600">
                    Re-upload at this size
                  </button>
                )}
              </div>
              <input
                type="range" min={10} max={100} value={resizePercent}
                onChange={(e) => setResizePercent(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
              <div className="mt-3 overflow-hidden rounded-lg border border-gray-200 mx-auto" style={{ maxWidth: "200px" }}>
                {value ? (
                  isVideoUrl(value) ? (
                    <video src={value} className="w-full h-auto" autoPlay muted loop playsInline style={{ maxHeight: "160px" }} />
                  ) : (
                    <img src={value} alt="preview" className="w-full h-auto" style={{ objectFit: "cover" }} />
                  )
                ) : (
                  <div className="h-24 bg-gray-100 flex items-center justify-center text-gray-400 text-xs">Preview</div>
                )}
              </div>
            </div>
          )}
        </div>
        {value && (
          <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden border border-gray-200 bg-white">
            {isVideoUrl(value) ? (
              <video src={value} className="w-full h-full object-cover" autoPlay muted loop playsInline />
            ) : (
              <img src={value} alt="thumb" className="w-full h-full object-cover" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [hero, setHero] = useState<Hero | null>(null);
  const [nano, setNano] = useState<NanoCoating | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setSettings(data.siteSettings);
        setHero(data.hero);
        setNano(data.nanoCoating);
      })
      .catch(() => {});
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const body: Record<string, unknown> = {};
      if (settings) body.siteSettings = settings;
      if (hero) body.hero = hero;
      if (nano) body.nanoCoating = nano;

      await fetch("/api/admin/settings", {
        method: "PUT",
        credentials: "include",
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
        <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 bg-brand-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-600 transition-colors disabled:opacity-50">
          <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save All Changes"}
        </button>
      </div>

      {message && <div className="mb-6 px-4 py-3 bg-emerald-50 text-emerald-700 text-sm rounded-xl">{message}</div>}

      <div className="space-y-6">
        {/* Branding */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><ImageIcon className="w-4 h-4 text-brand-500" /> Branding</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ImageUploader label="Logo (png, jpg, gif)" value={settings.logo || ""} onUrlChange={(url) => setSettings({ ...settings, logo: url })} showResize />
            <ImageUploader label="Favicon (32x32)" value={settings.favicon || ""} onUrlChange={(url) => setSettings({ ...settings, favicon: url })} />
          </div>
        </div>

        {/* Hero Content */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><ImageIcon className="w-4 h-4 text-brand-500" /> Hero Section Content</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">English</p>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">Badge</label><input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={hero.badgeEn} onChange={(e) => setHero({ ...hero, badgeEn: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">Headline</label><textarea className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" rows={2} value={hero.headlineEn} onChange={(e) => setHero({ ...hero, headlineEn: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">Subheadline</label><textarea className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" rows={2} value={hero.subheadlineEn} onChange={(e) => setHero({ ...hero, subheadlineEn: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">CTA Text</label><input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={hero.ctaTextEn} onChange={(e) => setHero({ ...hero, ctaTextEn: e.target.value })} /></div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">العربية</p>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">الشارة</label><input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={hero.badgeAr} onChange={(e) => setHero({ ...hero, badgeAr: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">العنوان</label><textarea className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" rows={2} value={hero.headlineAr} onChange={(e) => setHero({ ...hero, headlineAr: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">النص الفرعي</label><textarea className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" rows={2} value={hero.subheadlineAr} onChange={(e) => setHero({ ...hero, subheadlineAr: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">نص الدعوة</label><input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={hero.ctaTextAr} onChange={(e) => setHero({ ...hero, ctaTextAr: e.target.value })} /></div>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-gray-100 space-y-4">
            {/* Overlay Opacity */}
            <div className="flex items-center gap-6 pb-2">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Overlay Darkness: <strong>{hero.overlayOpacity}%</strong>
                </label>
                <p className="text-xs text-gray-400 mb-2">Controls the dark gradient overlay opacity on the hero background.</p>
                <input
                  type="range" min={0} max={100} value={hero.overlayOpacity || 80}
                  onChange={(e) => setHero({ ...hero, overlayOpacity: Number(e.target.value) })}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-500"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>0 (transparent)</span>
                  <span>100 (solid)</span>
                </div>
              </div>
              <div
                className="w-16 h-16 rounded-lg border border-gray-200 shrink-0"
                style={{
                  background: `linear-gradient(180deg, rgba(0,22,41,${(hero.overlayOpacity || 80) / 100}) 0%, rgba(0,22,41,${(hero.overlayOpacity || 80) / 100 * 0.7}) 100%)`,
                }}
              />
            </div>
            <ImageUploader label="Background Image" value={hero.backgroundImage || ""} onUrlChange={(url) => setHero({ ...hero, backgroundImage: url })} acceptVideo />
            <ImageUploader label="Hero Foreground Image" value={hero.heroImage || ""} onUrlChange={(url) => setHero({ ...hero, heroImage: url })} acceptVideo />
          </div>
        </div>

        {/* Comparison */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><ImageIcon className="w-4 h-4 text-brand-500" /> Comparison Slider — See The Difference</h3>
          <p className="text-xs text-gray-400 mb-4">Upload side-by-side before/after images for the interactive comparison slider. After uploading, click "Save All Changes".</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ImageUploader label="Before (Untreated)" value={hero.comparisonBefore || ""} onUrlChange={(url) => setHero({ ...hero, comparisonBefore: url })} />
            <ImageUploader label="After (Nano Shield)" value={hero.comparisonAfter || ""} onUrlChange={(url) => setHero({ ...hero, comparisonAfter: url })} />
          </div>
        </div>

        {/* Nano Coating */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Nano Coating Config</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">English</p>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">Label</label><input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.labelEn} onChange={(e) => setNano({ ...nano, labelEn: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">Description</label><input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.descriptionEn} onChange={(e) => setNano({ ...nano, descriptionEn: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">Badge Text</label><input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.badgeTextEn} onChange={(e) => setNano({ ...nano, badgeTextEn: e.target.value })} /></div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">العربية</p>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">التسمية</label><input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.labelAr} onChange={(e) => setNano({ ...nano, labelAr: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">الوصف</label><input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.descriptionAr} onChange={(e) => setNano({ ...nano, descriptionAr: e.target.value })} /></div>
              <div><label className="block text-xs font-medium text-gray-500 mb-1">نص الشارة</label><input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.badgeTextAr} onChange={(e) => setNano({ ...nano, badgeTextAr: e.target.value })} /></div>
            </div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Surcharge %</label><input type="number" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={nano.surchargePercent} onChange={(e) => setNano({ ...nano, surchargePercent: Number(e.target.value) })} /></div>
          </div>
        </div>

        {/* Contact */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Phone className="w-4 h-4 text-brand-500" /> Contact Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><label className="block text-xs font-medium text-gray-500 mb-1">WhatsApp Number</label><input type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.whatsappNumber} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Phone</label><input type="text" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Email</label><input type="email" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} /></div>
          </div>
        </div>

        {/* Social */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Globe className="w-4 h-4 text-brand-500" /> Social Media</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Facebook</label><input type="url" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.facebook || ""} onChange={(e) => setSettings({ ...settings, facebook: e.target.value })} /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Instagram</label><input type="url" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.instagram || ""} onChange={(e) => setSettings({ ...settings, instagram: e.target.value })} /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Twitter / X</label><input type="url" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={settings.twitter || ""} onChange={(e) => setSettings({ ...settings, twitter: e.target.value })} /></div>
          </div>
        </div>

        {/* Service Areas */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Service Areas</h3>
          <div className="flex flex-wrap gap-2">
            {(settings.serviceAreas || []).map((area, i) => (
              <span key={i} className="inline-flex items-center gap-1 bg-brand-50 text-brand-700 text-sm font-medium px-3 py-1.5 rounded-lg border border-brand-200">
                {area} <button className="text-brand-400 hover:text-brand-600 ml-1" onClick={() => { const u = settings.serviceAreas.filter((_, idx) => idx !== i); setSettings({ ...settings, serviceAreas: u }); }}>&times;</button>
              </span>
            ))}
            <button className="text-sm text-brand-500 font-medium hover:text-brand-600 px-2 py-1" onClick={() => { const area = prompt("Enter new service area:"); if (area) setSettings({ ...settings, serviceAreas: [...settings.serviceAreas, area] }); }}>+ Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}