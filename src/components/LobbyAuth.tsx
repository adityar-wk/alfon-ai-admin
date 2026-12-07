import type { ReactNode } from "react";
import lobbyBg from "../assets/lobby-bg.jpg";
import { Logo } from "./Logo";

/** dark input on the black lower half of the lobby screen */
export const LOBBY_FIELD =
  "h-[52px] w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 text-[15px] text-white outline-none placeholder:text-white/40 focus:border-white/60";

/**
 * Mobile sign-in layout shared by the guest landing and the staff sign-in: the lobby photo at the top
 * fading into black, the white ALFON wordmark over it, and the form at the bottom.
 */
export function LobbyScreen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative h-full overflow-hidden bg-black text-white">
      <div className="absolute inset-x-0 top-0 h-[62%]">
        <img src={lobbyBg} alt="" className="h-full w-full object-cover" style={{ objectPosition: "50% 62%" }} />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, #000 100%)" }}
        />
      </div>

      <div className="relative flex h-full flex-col overflow-y-auto no-scrollbar px-6 pb-7 pt-[84px]">
        <Logo className="mx-auto h-[20px] w-auto shrink-0 brightness-0 invert" />
        <div className="min-h-[96px] flex-1" />
        <h1 className="text-center font-sans text-[21px] font-semibold">{title}</h1>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export function LobbyLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-[14px] font-semibold text-white/90">
      {children}
    </label>
  );
}

export function LobbyCheckbox({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-snug text-white/75">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`mt-px flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[5px] border peer-focus-visible:ring-2 peer-focus-visible:ring-white/60 ${
          checked ? "border-white bg-white" : "border-white/60"
        }`}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="h-3 w-3 text-black">
            <path d="M2.2 6.2 4.7 8.7 9.8 3.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span>{children}</span>
    </label>
  );
}

export function LobbyButton({ children, className = "", ...rest }: { children: ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={`flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-white text-[16px] font-semibold text-black transition-opacity hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

/** a white underlined link inside the dark form */
export function LobbyLink({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="font-medium text-white underline underline-offset-2">
      {children}
    </button>
  );
}
