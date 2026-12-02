import { useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Camera, LogOut } from "lucide-react";
import { Topbar } from "../components/Topbar";
import { Page, Avatar } from "../components/ui";
import { usePersona } from "../persona";
import { NOTIF_OPTIONS, DEFAULT_PREFS, savedPrefs } from "../linestaff/profile";
import { setProfilePhoto, useProfilePhoto } from "../profilePhoto";

/**
 * Personal settings, opened from the profile at the bottom of the sidebar — the web version of the mobile "More" screen:
 * the same read-only profile (name, role, email), a profile photo, and the same three notification toggles.
 */
export default function MySettings() {
  const { persona, me } = usePersona();
  const navigate = useNavigate();
  // the Mid Manager shares its choices with the Mid Manager phone prototype
  const prefsKey = persona === "mid" ? "manager" : persona;
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() => savedPrefs[prefsKey] ?? DEFAULT_PREFS);
  const fileInput = useRef<HTMLInputElement>(null);
  const photo = useProfilePhoto(persona);
  const setPhoto = (url?: string) => setProfilePhoto(persona, url);
  const pickPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // let the same file be picked again after a remove
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.readAsDataURL(file);
  };
  const flip = (k: string) =>
    setPrefs((p) => {
      const next = { ...p, [k]: !p[k] };
      savedPrefs[prefsKey] = next;
      return next;
    });

  return (
    <>
      <Topbar title="My Settings" />
      <Page>
        <div className="max-w-[640px]">
          <div className="flex items-center gap-4">
            <button
              onClick={() => fileInput.current?.click()}
              aria-label={photo ? "Change profile photo" : "Add profile photo"}
              className="group relative h-16 w-16 shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              {photo ? (
                <img src={photo} alt="" className="h-16 w-16 rounded-full object-cover" />
              ) : (
                <Avatar name={me.name} size={64} tone="bg-brand text-white" />
              )}
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="h-5 w-5 text-white" />
              </span>
            </button>
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={pickPhoto} />
            <div className="min-w-0">
              <div className="truncate font-display text-[18px] font-bold text-ink">{me.name}</div>
              <div className="mt-0.5 text-[13px] font-semibold text-ink-secondary">{me.role}</div>
              <div className="mt-0.5 truncate text-[13px] text-ink-tertiary">{me.email}</div>
              <div className="mt-2 flex items-center gap-4 text-[13px] font-semibold">
                <button onClick={() => fileInput.current?.click()} className="text-brand hover:text-brand-hover">
                  {photo ? "Change photo" : "Add photo"}
                </button>
                {photo && (
                  <button onClick={() => setPhoto(undefined)} className="text-ink-secondary hover:text-ink">
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8">
              <div className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                <Bell className="h-4 w-4 text-brand" /> Notification settings
              </div>
              <div className="mt-2 divide-y divide-line border-b border-line">
                {NOTIF_OPTIONS.map((o) => {
                  const on = !!prefs[o.key];
                  return (
                    <button key={o.key} onClick={() => flip(o.key)} aria-pressed={on} className="flex w-full items-center gap-4 py-4 text-left">
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block text-[14px] font-medium text-ink">{o.label}</span>
                        <span className="mt-0.5 block text-[12px] text-ink-tertiary">{o.sub}</span>
                      </span>
                      <span className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${on ? "bg-brand" : "bg-gray-300"}`}>
                        <span className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
                      </span>
                    </button>
                  );
                })}
              </div>
          </div>

          <button onClick={() => navigate("/login")} className="mt-2 flex items-center gap-3 py-4 text-left">
            <LogOut className="h-4 w-4 text-red-600" />
            <span className="text-[14px] font-medium text-red-600">Sign out</span>
          </button>
        </div>
      </Page>
    </>
  );
}
