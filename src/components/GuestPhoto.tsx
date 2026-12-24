import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Camera, Minus, Plus, Trash2, X } from "lucide-react";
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

const ZOOM_MAX = 4;
const MAX_W = 576; // crop window, px (a 16:10 box)
const OUT = 512; // saved photo, px

/** Step 2 of the photo flow: place the face inside the round window, zoom to fit, press Done. The square under the circle is saved. */
function CropModal({ file, onCancel, onDone }: { file: File; onCancel: () => void; onDone: (dataUrl: string) => void }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [W, setW] = useState(MAX_W);
  const wrap = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);

  const H = Math.round(W * 0.625);
  const D = Math.round(H * 0.73); // the circle

  useEffect(() => {
    let stale = false; // a cleaned-up run must not report a late load or error
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => { if (!stale) setImg(el); };
    el.onerror = () => { if (!stale) setFailed(true); };
    el.src = url;
    return () => { stale = true; URL.revokeObjectURL(url); };
  }, [file]);

  // on a narrow screen the window shrinks to fit
  useLayoutEffect(() => {
    const w = wrap.current?.clientWidth;
    if (w) setW(Math.min(MAX_W, w));
  }, []);

  const base = img ? D / Math.min(img.naturalWidth, img.naturalHeight) : 1; // fully zoomed out: the shorter side just fills the circle
  const scale = base * zoom;
  // the picture may sit anywhere as long as it still covers the circle
  const clamp = (x: number, y: number, s: number) =>
    img
      ? {
          x: Math.min(W / 2 - D / 2, Math.max(W / 2 + D / 2 - img.naturalWidth * s, x)),
          y: Math.min(H / 2 - D / 2, Math.max(H / 2 + D / 2 - img.naturalHeight * s, y)),
        }
      : { x, y };

  // centre the picture when it first loads
  useEffect(() => {
    if (!img) return;
    const s = D / Math.min(img.naturalWidth, img.naturalHeight);
    setZoom(1);
    setPos({ x: (W - img.naturalWidth * s) / 2, y: (H - img.naturalHeight * s) / 2 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [img, W]);

  const changeZoom = (z: number) => {
    if (!img) return;
    const zz = Math.min(ZOOM_MAX, Math.max(1, z));
    const s2 = base * zz;
    const cx = (W / 2 - pos.x) / scale; // keep the middle of the window where it is
    const cy = (H / 2 - pos.y) / scale;
    setZoom(zz);
    setPos(clamp(W / 2 - cx * s2, H / 2 - cy * s2, s2));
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
    ctx.drawImage(img, (W / 2 - D / 2 - pos.x) / scale, (H / 2 - D / 2 - pos.y) / scale, D / scale, D / scale, 0, 0, OUT, OUT);
    onDone(c.toDataURL("image/jpeg", 0.88));
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button aria-label="Close" onClick={onCancel} className="absolute inset-0 bg-ink/30 backdrop-blur-sm" />
      <div className="relative w-full max-w-[632px] rounded-2xl border border-line bg-white p-2 shadow-xl">
        <div className="px-5 pb-5 pt-4">
          <button onClick={onCancel} aria-label="Close" className="absolute right-5 top-5 rounded-md p-1 text-ink hover:bg-subtle">
            <X className="h-4 w-4" />
          </button>
          <h3 className="text-[18px] font-semibold text-ink">Crop Photo</h3>
          <p className="mb-5 mt-1.5 text-[14px] text-ink-secondary">Drag the photo to place the face in the circle, then zoom to fit.</p>
          {failed ? (
            <p className="rounded-lg bg-red-50 px-3 py-10 text-center text-[13px] text-red-600">This file could not be opened as a photo. Try another one.</p>
          ) : (
            <>
              <div
                ref={wrap}
                className="relative w-full touch-none select-none overflow-hidden rounded-md bg-[#111]"
                style={{ height: H, cursor: "grab" }}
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
                <span
                  className="pointer-events-none absolute rounded-full"
                  style={{ width: D, height: D, left: (W - D) / 2, top: (H - D) / 2, boxShadow: "0 0 0 999px rgba(0,0,0,0.5)" }}
                />
              </div>
              <div className="mt-4 flex items-center gap-3 text-ink-secondary">
                <button type="button" aria-label="Zoom out" disabled={!img} onClick={() => changeZoom(zoom - 0.25)} className="rounded p-1 hover:text-ink disabled:opacity-40">
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="range"
                  min={1}
                  max={ZOOM_MAX}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => changeZoom(Number(e.target.value))}
                  aria-label="Zoom"
                  disabled={!img}
                  className="h-1 flex-1 cursor-pointer accent-ink"
                />
                <button type="button" aria-label="Zoom in" disabled={!img} onClick={() => changeZoom(zoom + 0.25)} className="rounded p-1 hover:text-ink disabled:opacity-40">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
        <div className="flex justify-end gap-3 rounded-xl bg-subtle/70 px-5 py-4">
          <Button variant="outline" onClick={onCancel} className="bg-white">Cancel</Button>
          <Button tone="bg-ink" disabled={!img || failed} onClick={save} className="disabled:opacity-40">Done</Button>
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
