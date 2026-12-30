import { useSyncExternalStore, type MouseEvent } from "react";
import { Languages } from "lucide-react";
import type { Translation } from "../data/nativeChats";

/**
 * Which messages are showing their English translation. Saved in the browser, so a translated message
 * is still translated after leaving the chat or reloading, in the mobile and the web chat alike.
 */
const KEY = "alfon.translatedMessages";
const listeners = new Set<() => void>();
let shown: ReadonlySet<string> = (() => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return new Set<string>(Array.isArray(v) ? v : []);
  } catch {
    return new Set<string>();
  }
})();

const toggle = (id: string) => {
  const next = new Set(shown);
  if (!next.delete(id)) next.add(id);
  shown = next;
  try {
    localStorage.setItem(KEY, JSON.stringify([...next]));
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** The small Translate button under a message that is not in English, and the English text once it is tapped. */
export function MessageTranslation({ guest, text, translation, mine, className = "" }: { guest: string; text: string; translation: Translation; mine: boolean; className?: string }) {
  const id = `${guest}|${text}`;
  const on = useSyncExternalStore(subscribe, () => shown.has(id));
  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.parentElement;
    toggle(id);
    // the last message sits right above the composer: keep the opened translation in view
    requestAnimationFrame(() => box?.scrollIntoView({ block: "nearest" }));
  };
  return (
    <div className={`mt-1.5 ${on ? `border-line ${mine ? "border-r-2 pr-2.5 text-right" : "border-l-2 pl-2.5"}` : ""} ${className}`}>
      {on && (
        <>
          <div className={`flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-ink-tertiary ${mine ? "justify-end" : ""}`}>
            <Languages className="h-3 w-3" /> Translated from {translation.language}
          </div>
          <p className="mt-0.5 text-[13px] leading-[1.5] text-ink-secondary">{translation.english}</p>
        </>
      )}
      <button
        onClick={onClick}
        aria-expanded={on}
        className={`inline-flex items-center gap-1 py-1 text-[11px] font-semibold ${on ? "text-ink-tertiary hover:text-ink" : "text-brand hover:text-brand-hover"}`}
      >
        {on ? "Hide translation" : <><Languages className="h-3 w-3" /> Translate</>}
      </button>
    </div>
  );
}
