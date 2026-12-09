import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * Hierarchy: Line Staff → Supervisor → Mid Manager (department head) → High Management / GM.
 * A Mid Manager is scoped to the department(s) they are explicitly assigned to;
 * hotel-wide oversight belongs to the General Manager.
 */
export type PersonaKey = "gm" | "mid" | "superadmin" | "hoteladmin" | "altprototype";

export type Persona = {
  key: PersonaKey;
  name: string;
  initials: string;
  role: string;
  /** sign-in email, shown read-only on My Settings and the mobile More screen */
  email: string;
  blurb: string;
  home: string;
  /** departments this person is assigned to (canonical task-department names); empty = whole hotel */
  depts: string[];
};

export const PERSONAS: Record<PersonaKey, Persona> = {
  gm: {
    key: "gm",
    name: "Sophia Carter",
    initials: "SC",
    role: "General Manager",
    email: "sophia.carter@alfonhotel.com",
    blurb: "Hotel-wide — setup, teams, access and reports",
    home: "/home",
    depts: [],
  },
  mid: {
    key: "mid",
    name: "Daniel Reyes",
    initials: "DR",
    role: "Housekeeping Manager",
    email: "daniel.reyes@alfonhotel.com",
    blurb: "Mid Manager · one department",
    home: "/department",
    depts: ["Housekeeping"],
  },
  superadmin: {
    key: "superadmin",
    name: "Alex Rivera",
    initials: "AR",
    role: "Super Admin",
    email: "alex.rivera@alfon.ai",
    blurb: "Alfon — adds hotels, watches every hotel",
    home: "/admin/hotels",
    depts: [],
  },
  hoteladmin: {
    key: "hoteladmin",
    name: "Marcus Webb",
    initials: "MW",
    role: "Hotel Admin",
    email: "marcus.webb@alfonhotel.com",
    blurb: "Hotel-wide — finishing setup and onboarding",
    home: "/home",
    depts: [],
  },
  altprototype: {
    key: "altprototype",
    name: "Reference Build",
    initials: "RB",
    role: "Alt Prototype",
    email: "reference@alfon.ai",
    blurb: "A separate, no-bundler build of Alfon AI, kept for reference",
    home: "/alt-prototype",
    depts: [],
  },
};

/** every route that belongs to Super Admin's own app, not a single hotel's */
export const ADMIN_PREFIX = "/admin";

/** Routes a Mid Manager does not have (setup, configuration, hotel-wide directories, other personas). */
export const MID_BLOCKED = ["/onboarding", "/departments", "/settings", "/pre-arrival", "/team/roles", "/home", "/components", "/activity-logs"];

/** personas whose sidebar profile opens /my-settings (Super Admin's opens its own /admin/settings) */
export const HAS_MY_SETTINGS: PersonaKey[] = ["gm", "mid", "hoteladmin"];

/** where clicking your own profile at the bottom of the sidebar goes */
export const settingsPath = (p: PersonaKey) => (p === "superadmin" ? "/admin/settings" : HAS_MY_SETTINGS.includes(p) ? "/my-settings" : null);

/** Normalise the different spellings of a department used across the mock data. */
export const canonDept = (d: string) => (d === "F&B" || d === "Food and Beverage" ? "Food & Beverage" : d);

const KEY = "alfon.persona";

type Ctx = {
  persona: PersonaKey;
  setPersona: (p: PersonaKey) => void;
  me: Persona;
  /** true for any Mid Manager persona */
  manager: boolean;
  /** departments this person may see right now (respects the scope picker) — undefined-length means hotel-wide */
  scopeDepts: string[];
  /** "all" or one of me.depts */
  scope: string;
  setScope: (s: string) => void;
  /** is a department inside the current scope (always true for GM) */
  inScope: (dept: string) => boolean;
};

const PersonaCtx = createContext<Ctx>({
  persona: "gm",
  setPersona: () => {},
  me: PERSONAS.gm,
  manager: false,
  scopeDepts: [],
  scope: "all",
  setScope: () => {},
  inScope: () => true,
});

export function PersonaProvider({ children }: { children: ReactNode }) {
  const [persona, setPersonaState] = useState<PersonaKey>(() => {
    try {
      const v = localStorage.getItem(KEY);
      return v === "mid" || v === "superadmin" || v === "hoteladmin" || v === "altprototype" ? v : "gm";
    } catch {
      return "gm";
    }
  });
  const [scope, setScope] = useState("all");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, persona);
    } catch {
      /* storage unavailable */
    }
  }, [persona]);

  const value = useMemo<Ctx>(() => {
    const me = PERSONAS[persona];
    const manager = persona === "mid";
    const scopeDepts = !manager ? [] : scope !== "all" && me.depts.includes(scope) ? [scope] : me.depts;
    return {
      persona,
      setPersona: (p) => {
        setScope("all");
        setPersonaState(p);
      },
      me,
      manager,
      scopeDepts,
      scope,
      setScope,
      inScope: (dept) => !manager || scopeDepts.includes(canonDept(dept)),
    };
  }, [persona, scope]);

  return <PersonaCtx.Provider value={value}>{children}</PersonaCtx.Provider>;
}

export const usePersona = () => useContext(PersonaCtx);
