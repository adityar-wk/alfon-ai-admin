import { Children, isValidElement, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

type Opt = { value: string; label: string; disabled: boolean };

/** reads the same <option> children the plain Select takes, so it can replace Select one page at a time */
function readOptions(children: ReactNode): Opt[] {
  const out: Opt[] = [];
  Children.forEach(children, (c) => {
    if (!isValidElement(c) || c.type !== "option") return;
    const p = c.props as { value?: string | number; children?: ReactNode; disabled?: boolean };
    const label = Children.toArray(p.children).join("");
    out.push({ value: p.value !== undefined ? String(p.value) : label, label, disabled: !!p.disabled });
  });
  return out;
}

/**
 * Themed dropdown. Same props as Select: value, onChange(e) with e.target.value, <option> children.
 * Trigger matches Input (40px, 10px radius). The list matches the other pop-ups in the app:
 * white card, soft border, rounded-xl, brand tint on the chosen row.
 */
export function Dropdown({
  value,
  onChange,
  children,
  disabled = false,
  className = "",
  placeholder,
  "aria-label": ariaLabel,
}: {
  value?: string;
  onChange?: (e: { target: { value: string } }) => void;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  "aria-label"?: string;
}) {
  const options = useMemo(() => readOptions(children), [children]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const current = options.find((o) => o.value === value);
  const shown = current && current.value !== "" ? current.label : placeholder ?? current?.label ?? "";
  const isPlaceholder = !current || current.value === "";

  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  const openList = () => {
    if (disabled) return;
    setOpen(true);
    const at = options.findIndex((o) => o.value === value);
    setActive(at >= 0 ? at : options.findIndex((o) => !o.disabled));
  };
  const pick = (o: Opt) => {
    if (o.disabled) return;
    close();
    if (o.value !== value) onChange?.({ target: { value: o.value } });
  };

  // close on an outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) close();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // keep the active row in view
  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const move = (dir: 1 | -1) => {
    if (!options.some((o) => !o.disabled)) return;
    let i = active;
    do {
      i = (i + dir + options.length) % options.length;
    } while (options[i].disabled);
    setActive(i);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(options.findIndex((o) => !o.disabled));
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = options.length - 1; i >= 0; i--) if (!options[i].disabled) return setActive(i);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (active >= 0) pick(options[active]);
    } else if (e.key === "Tab") {
      close();
    } else if (e.key.length === 1) {
      // type a letter to jump to the next option that starts with it
      const k = e.key.toLowerCase();
      const n = options.length;
      for (let step = 1; step <= n; step++) {
        const i = (Math.max(active, 0) + step) % n;
        if (!options[i].disabled && options[i].label.toLowerCase().startsWith(k)) return setActive(i);
      }
    }
  };

  return (
    <div ref={wrap} className={`relative w-full ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onKey}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={ariaLabel}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-control border bg-white px-3 text-left text-[13px] outline-none transition-colors disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-tertiary ${
          open ? "border-brand" : "border-line hover:border-[#E0E0E0] focus-visible:border-brand"
        } ${isPlaceholder ? "text-ink-tertiary" : "text-ink"}`}
      >
        <span className="truncate">{shown}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-200 ${open ? "rotate-180 text-brand" : ""}`} />
      </button>
      {open && (
        <div
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-64 min-w-[10rem] overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-lg"
        >
          {options.map((o, i) => {
            const selected = o.value === value;
            return (
              <button
                key={`${o.value}-${i}`}
                type="button"
                role="option"
                data-i={i}
                aria-selected={selected}
                disabled={o.disabled}
                onClick={() => pick(o)}
                onMouseEnter={() => !o.disabled && setActive(i)}
                className={`flex w-full items-center justify-between gap-3 rounded-control px-2.5 py-2 text-left text-[13px] transition-colors disabled:cursor-not-allowed disabled:text-ink-tertiary ${
                  selected ? "bg-brand-tint font-medium text-brand" : "text-ink"
                } ${active === i && !selected ? "bg-subtle" : ""}`}
              >
                <span className="truncate">{o.label}</span>
                {selected && <Check className="h-4 w-4 shrink-0 text-brand" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
