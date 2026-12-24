import { useEffect, useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { Button } from "./ui";

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_MAX_MB = 20;

/** the round guest picture used on the Guests and Guest Chats pages: the photo when there is one, the initials when there is not */
export function GuestAvatar({ g, className = "", tinted = false }: { g: { initials: string; tint?: string; photo?: string; name?: string }; className?: string; tinted?: boolean }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-display font-semibold ${tinted && !g.photo ? g.tint ?? "" : ""} ${className}`}>
      {g.photo ? <img src={g.photo} alt={g.name ?? ""} className="h-full w-full object-cover" draggable={false} /> : g.initials}
    </span>
  );
}

const VIEW = 280; // crop window, px
const OUT = 512; // saved photo, px

/** Step 2 of the photo flow: move and zoom the picture inside a round window, then save the square. */
function CropModal({ file, onCancel, onDone }: { file: File; onCancel: () => void; onDone: (dataUrl: string) => void }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    let stale = false; // a cleaned-up run must not report a late load or error
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => { if (!stale) setImg(el); };
    el.onerror = () => { if (!stale) setFailed(true); };
    el.src = url;
    return () => { stale = true; URL.revokeObjectURL(url); };
  }, [file]);

  const base = img ? VIEW / Math.min(img.naturalWidth, img.naturalHeight) : 1; // the shorter side just fills the window
  const scale = base * zoom;
  const clamp = (x: number, y: number, s: number) =>
    img
      ? {
          x: Math.min(0, Math.max(VIEW - img.naturalWidth * s, x)),
          y: Math.min(0, Math.max(VIEW - img.naturalHeight * s, y)),
        }
      : { x, y };

  // centre the picture when it first loads
  useEffect(() => {
    if (!img) return;
    const s = VIEW / Math.min(img.naturalWidth, img.naturalHeight);
    setPos(clamp((VIEW - img.naturalWidth * s) / 2, (VIEW - img.naturalHeight * s) / 2, s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [img]);

  const changeZoom = (z: number) => {
    if (!img) return;
    const s2 = base * z;
    const cx = (VIEW / 2 - pos.x) / scale; // keep the middle of the window where it is
    const cy = (VIEW / 2 - pos.y) / scale;
    setZoom(z);
    setPos(clamp(VIEW / 2 - cx * s2, VIEW / 2 - cy * s2, s2));
  };

  const save = () => {
    if (!img) return;
    const c = document.createElement("canvas");
    c.width = OUT;
    c.height = OUT;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, OUT, OUT);
    ctx.drawImage(img, -pos.x / scale, -pos.y / scale, VIEW / scale, VIEW / scale, 0, 0, OUT, OUT);
    onDone(c.toDataURL("image/jpeg", 0.88));
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button aria-label="Close" onClick={onCancel} className="absolute inset-0 bg-ink/50" />
      <div className="relative w-full max-w-sm rounded-card bg-white p-5 shadow-xl">
        <h3 className="text-[15px] font-semibold text-ink">Crop photo</h3>
        <p className="mb-4 mt-1 text-[13px] text-ink-secondary">Drag to move the photo. Use the slider to zoom.</p>
        {failed ? (
          <p className="rounded-lg bg-red-50 px-3 py-6 text-center text-[13px] text-red-600">This file could not be opened as a photo. Try another one.</p>
        ) : (
          <>
            <div
              className="relative mx-auto touch-none select-none overflow-hidden rounded-lg bg-subtle"
              style={{ width: VIEW, height: VIEW, cursor: drag.current ? "grabbing" : "grab" }}
              onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, ox: pos.x, oy: pos.y }; }}
              onPointerMove={(e) => { const d = drag.current; if (d) setPos(clamp(d.ox + e.clientX - d.px, d.oy + e.clientY - d.py, scale)); }}
              onPointerUp={() => { drag.current = null; }}
              onPointerCancel={() => { drag.current = null; }}
            >
              {img && (
                <img
                  src={img.src}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute max-w-none"
                  style={{ left: pos.x, top: pos.y, width: img.naturalWidth * scale, height: img.naturalHeight * scale }}
                />
              )}
              {/* round window: what sits inside the circle is what the avatar shows */}
              <span className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: "0 0 0 400px rgba(17,17,17,0.45)" }} />
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => changeZoom(Number(e.target.value))}
              aria-label="Zoom"
              disabled={!img}
              className="mt-4 w-full accent-brand"
            />
          </>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button disabled={!img || failed} onClick={save} className="disabled:opacity-40">Save photo</Button>
        </div>
      </div>
    </div>
  );
}

/** "Profile Photo" row of the Edit guest form: preview, Change Photo, Remove. The picture is kept only when the form is saved. */
export function ProfilePhotoField({ value, initials, onChange }: { value?: string; initials: string; onChange: (v: string | undefined) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = ""; // so the same file can be chosen again
    if (!f) return;
    if (!PHOTO_TYPES.includes(f.type)) return setError("Use a JPEG, PNG or WebP photo.");
    if (f.size > PHOTO_MAX_MB * 1024 * 1024) return setError(`This photo is bigger than ${PHOTO_MAX_MB} MB. Choose a smaller one.`);
    setError("");
    setFile(f);
  };

  return (
    <div className="flex items-center gap-4">
      <GuestAvatar g={{ initials, photo: value }} className="h-16 w-16 bg-subtle text-[20px] text-ink-secondary" />
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-semibold text-ink">Profile Photo</div>
        <p className={`mt-0.5 text-[12px] ${error ? "text-red-600" : "text-ink-tertiary"}`}>{error || `JPEG, PNG or WebP, up to ${PHOTO_MAX_MB} MB. You can crop it next.`}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={() => input.current?.click()} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-medium text-ink hover:bg-subtle">
            <Camera className="h-3.5 w-3.5 text-ink-tertiary" /> {value ? "Change Photo" : "Add Photo"}
          </button>
          {value && (
            <button type="button" onClick={() => { onChange(undefined); setError(""); }} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-medium text-ink hover:bg-subtle">
              <Trash2 className="h-3.5 w-3.5 text-ink-tertiary" /> Remove
            </button>
          )}
        </div>
        <input ref={input} type="file" accept={PHOTO_TYPES.join(",")} onChange={pick} className="hidden" />
      </div>
      {file && <CropModal file={file} onCancel={() => setFile(null)} onDone={(url) => { onChange(url); setFile(null); }} />}
    </div>
  );
}
