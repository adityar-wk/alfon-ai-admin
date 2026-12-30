import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Search, User, Lightbulb, ClipboardList, BedDouble, UtensilsCrossed, Target, MessageCircle, AlarmClock, Thermometer, Wine, Newspaper, Calendar, Hourglass, History, Check, Pencil, Plus } from "lucide-react";
import { Topbar } from "../components/Topbar";
import { Card, Badge, Modal, Button, Field, Input, Select, RoomNo } from "../components/ui";
import { GuestAvatar, ProfilePhotoField } from "../components/GuestPhoto";
import { SIDE_PANEL, SIDE_ROW, sideRowTone, SideSearch, SideFilterButton } from "../components/SidePanel";
import { GUESTS, type Guest } from "../data/guests";
import { type ChatMsg } from "../components/GuestChat";
import { nativeChat } from "../data/nativeChats";
import { DateChip, MarkLine, NeedPill, TickPill } from "../components/GuestIntel";
import { STAY_YEAR, dateLabel, setActionDone, setNeedStatus, useActionItems, useNeeds } from "../data/guestIntel";
import { ActionItemsModal } from "../components/ActionItemsList";
import { AnticipatedNeedsModal } from "../components/AnticipatedNeedsList";
import { NewGuestModal, timeLabel } from "../components/NewGuestModal";
import { usePersona } from "../persona";
import { useSelectedDate } from "../dateContext";

type Prefs = {
  room: string[];
  dietary: string[];
  purpose: string[];
  language: string[];
  wake: string[];
  temp: string[];
  minibar: string[];
  newspaper: string[];
};

type Note = { author: string; time: string; text: string };

type Profile = {
  summary: string;
  prefs: Prefs;
  notes: Note[];
  history: string[];
  previousStays: number;
};

const EMMA: Profile = {
  summary:
    "Third stay at the property. Travelling for business and celebrating an anniversary.",
  prefs: {
    room: ["High floor", "Firm pillow", "Extra blanket", "Blackout curtains"],
    dietary: ["No shellfish", "No nuts. Breakfast preference: fresh fruit and pastries."],
    purpose: ["Business", "Anniversary. Service style: proactive and anticipatory."],
    language: ["English"],
    wake: ["7:00 AM"],
    temp: ["Cool room (20°C)"],
    minibar: ["Sparkling water", "Dark chocolate"],
    newspaper: ["Financial Times"],
  },
  notes: [
    {
      author: "John S. (Concierge)",
      time: "Dec 23 10:15 AM",
      text: "Guest requested private transfer for tomorrow 7AM. Booked and confirmed.",
    },
  ],
  history: ["Oct 2024 · Room 1402 · 4 nights", "Mar 2024 · Room 1608 · 6 nights", "Sep 2023 · Room 1201 · 3 nights"],
  previousStays: 3,
};


const RICH: Record<number, Profile> = {
  12: {
    summary: "Lives in Milan. Travelling as a family with a 3-month-old baby.",
    prefs: {
      room: ["Baby cot"],
      dietary: ["Vegetarian"],
      purpose: [],
      language: ["English"],
      wake: [],
      temp: [],
      minibar: [],
      newspaper: [],
    },
    notes: [],
    history: [],
    previousStays: 0,
  },
  1: {
    summary:
      "Travelling from India for business, with a leisure weekend added to the stay. Loyalty member on his fifth stay.",
    prefs: {
      room: ["High floor", "Extra towels", "Late turndown", "Firm pillow"],
      dietary: ["Vegetarian", "No onion or garlic. Breakfast preference: masala omelette alternative and fresh juice."],
      purpose: ["Business", "Loyalty stay. Service style: quick, discreet and personalised."],
      language: ["English", "Hindi"],
      wake: ["6:30 AM"],
      temp: ["Cool room (21°C)"],
      minibar: ["Sparkling water", "Roasted almonds"],
      newspaper: ["Economic Times"],
    },
    notes: [{ author: "Sarah K. (Front Desk)", time: "Dec 22 04:20 PM", text: "Guest asked for an early check-in and extra towels. Front Desk is checking availability." }],
    history: ["Feb 2025 · Room 1201 · 3 nights", "Nov 2024 · Room 905 · 5 nights", "Jun 2024 · Room 1205 · 4 nights"],
    previousStays: 4,
  },
  3: {
    summary:
      "Travelling from India for leisure with her family. Second stay at the property.",
    prefs: {
      room: ["Quiet room", "Extra pillows", "Blackout curtains", "Twin sofa bed"],
      dietary: ["Vegetarian", "Jain meals. Breakfast preference: poha, fresh fruit and masala chai."],
      purpose: ["Leisure", "Family holiday. Service style: warm and attentive."],
      language: ["English", "Hindi"],
      wake: ["8:00 AM"],
      temp: ["Warm room (24°C)"],
      minibar: ["Fresh juice", "Dry fruits"],
      newspaper: ["None"],
    },
    notes: [{ author: "Priya N. (Guest Services)", time: "Dec 21 11:05 AM", text: "Guest confirmed dietary requirements over WhatsApp. Kitchen has been informed." }],
    history: ["Dec 2024 · Room 812 · 5 nights", "Aug 2023 · Room 905 · 3 nights"],
    previousStays: 2,
  },
  4: {
    summary:
      "Returning guest travelling for business, with client meetings during the stay.",
    prefs: {
      room: ["Quiet room", "Away from elevator", "Extra pillow", "Work desk"],
      dietary: ["No dietary restrictions", "Breakfast preference: eggs benedict and black coffee, delivered before 7:30 AM."],
      purpose: ["Business", "Client meetings. Service style: efficient and proactive."],
      language: ["English"],
      wake: ["6:15 AM"],
      temp: ["Cool room (20°C)"],
      minibar: ["Still water", "Espresso pods"],
      newspaper: ["Wall Street Journal"],
    },
    notes: [{ author: "John S. (Concierge)", time: "Dec 22 09:40 AM", text: "Guest mentioned a 9 AM meeting tomorrow. Suggested early breakfast; awaiting his confirmation." }],
    history: ["Mar 2025 · Room 1103 · 4 nights", "Oct 2024 · Room 1103 · 6 nights", "Apr 2024 · Room 1002 · 3 nights"],
    previousStays: 3,
  },
  5: {
    summary:
      "First-time leisure guest from Singapore on a short city break.",
    prefs: {
      room: ["High floor", "City view", "Firm pillow"],
      dietary: ["Gluten-free", "No dairy. Breakfast preference: fresh fruit, eggs and gluten-free toast."],
      purpose: ["Leisure", "Short city break. Service style: friendly and low-key."],
      language: ["English", "Mandarin"],
      wake: ["No wake-up call"],
      temp: ["Cool room (22°C)"],
      minibar: ["Sparkling water", "Green tea"],
      newspaper: ["None"],
    },
    notes: [{ author: "Sarah K. (Front Desk)", time: "Dec 22 04:20 PM", text: "Confirmed deluxe king for 2 nights. Guest requested a high floor and gluten-free breakfast." }],
    history: ["First stay"],
    previousStays: 0,
  },
  6: {
    summary:
      "Business traveller from Australia attending a multi-day conference nearby. Second stay at the property.",
    prefs: {
      room: ["Work desk", "Twin beds", "Quiet room", "Extra hangers"],
      dietary: ["No shellfish", "Breakfast preference: continental with strong coffee."],
      purpose: ["Business", "Conference attendance. Service style: efficient and minimal."],
      language: ["English"],
      wake: ["6:45 AM"],
      temp: ["Cool room (21°C)"],
      minibar: ["Still water", "Energy drink"],
      newspaper: ["The Australian"],
    },
    notes: [{ author: "Maria S. (Housekeeping)", time: "Dec 21 03:15 PM", text: "Guest asked for twin beds pushed apart and an extra desk lamp." }],
    history: ["Nov 2024 · Room 1008 · 4 nights"],
    previousStays: 1,
  },
  7: {
    summary:
      "Arriving for a leisure stay.",
    prefs: {
      room: ["Extra pillows"],
      dietary: ["Not yet captured"],
      purpose: ["Leisure"],
      language: ["English", "Hindi"],
      wake: ["Not yet captured"],
      temp: ["Not yet captured"],
      minibar: ["Not yet captured"],
      newspaper: ["Not yet captured"],
    },
    notes: [{ author: "Sarah K. (Front Desk)", time: "Dec 22 05:10 PM", text: "Reservation confirmed via OTA. No contact details beyond email on file." }],
    history: ["First stay"],
    previousStays: 0,
  },
  8: {
    summary:
      "Arriving for a short business stay on a corporate rate booked through his employer's travel desk. Previous stay in September 2024.",
    prefs: {
      room: ["Quiet room", "Work desk"],
      dietary: ["No dietary restrictions"],
      purpose: ["Business", "Corporate booking. Service style: efficient and discreet."],
      language: ["English"],
      wake: ["Not yet captured"],
      temp: ["Not yet captured"],
      minibar: ["Not yet captured"],
      newspaper: ["Not yet captured"],
    },
    notes: [{ author: "Sarah K. (Front Desk)", time: "Dec 22 05:30 PM", text: "Corporate rate applied. Invoice to be sent to the company after departure." }],
    history: ["Sep 2024 · Room 704 · 2 nights"],
    previousStays: 1,
  },
};

const LANG: Record<string, string> = {
  India: "English, Hindi",
  "United Kingdom": "English",
  "United States": "English",
  Singapore: "English, Mandarin",
  Australia: "English",
};

function pick<T>(list: T[], seed: number, n: number): T[] {
  return Array.from({ length: n }, (_, i) => list[(seed + i * 2) % list.length]);
}

export function buildProfile(g: Guest): Profile {
  if (g.id === 2) return EMMA;
  if (RICH[g.id]) return RICH[g.id];
  const business = g.type === "Business";
  return {
    summary: `${g.type} guest${g.country ? ` from ${g.country}` : ""}, staying ${g.nights} nights.`,
    prefs: {
      room: pick(["High floor", "Quiet room", "Extra pillows", "Firm pillow", "Blackout curtains", "Near elevator"], g.id, 3),
      dietary: [g.id % 2 ? "No dietary restrictions" : "Vegetarian"],
      purpose: [g.type],
      language: [LANG[g.country] ?? "English"],
      wake: [g.id % 2 ? "6:30 AM" : "No wake-up call"],
      temp: [g.id % 2 ? "Cool room (21°C)" : "Warm room (24°C)"],
      minibar: pick(["Sparkling water", "Still water", "Dark chocolate", "Fresh juice"], g.id, 2),
      newspaper: [business ? "Financial Times" : "None"],
    },
    notes: [
      {
        author: "Sarah K. (Front Desk)",
        time: "Dec 22 04:20 PM",
        text: `Confirmed ${g.roomType.toLowerCase()} for ${g.nights} nights. Guest requested a quiet floor.`,
      },
    ],
    history: g.id % 2
      ? ["Feb 2025 · Room 1201 · 3 nights", "Nov 2024 · Room 905 · 5 nights"]
      : ["Jan 2025 · Room 704 · 2 nights"],
    previousStays: g.id % 2 ? 2 : 1,
  };
}




const STATUS_LABEL: Record<Guest["status"], string> = { "In House": "In-House", Arriving: "Pre-Arrival", "Checked Out": "Checked Out" };
const LIST_FILTERS = ["All", "In House", "Arriving", "Checked Out"] as const;

const COUNTRY_CODE: Record<string, string> = {
  India: "IN",
  "United Kingdom": "GB",
  "United States": "US",
  Singapore: "SG",
  Australia: "AU",
  Canada: "CA",
  Italy: "IT",
};
const countryCode = (country: string) => COUNTRY_CODE[country] ?? country.slice(0, 2).toUpperCase();

function CountryCode({ country }: { country: string }) {
  if (!country) return null;
  return (
    <span className="inline-flex h-[18px] shrink-0 items-center justify-center rounded bg-subtle px-1.5 text-[10px] font-semibold tracking-wide text-ink-secondary">
      {countryCode(country)}
    </span>
  );
}

function GuestList({ activeId }: { activeId: number }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState<(typeof LIST_FILTERS)[number]>("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const list = GUESTS.filter((g) => {
    const t = q.trim().toLowerCase();
    return (f === "All" || g.status === f) && (!t || [g.name, g.room, g.contact, g.country].some((v) => v.toLowerCase().includes(t)));
  });
  return (
    <aside className={`${SIDE_PANEL} w-72`}>
      <SideSearch value={q} onChange={setQ} placeholder="Search guests…">
        <SideFilterButton label="Filter guests" active={f !== "All"} open={filterOpen} count={1} onClick={() => setFilterOpen((o) => !o)} />
        {filterOpen && (
          <div className="absolute right-0 top-11 z-20 w-48 rounded-xl border border-line bg-white p-1.5 shadow-lg">
            <div className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-tertiary">Stay status</div>
            {LIST_FILTERS.map((x) => (
              <button key={x} onClick={() => { setF(x); setFilterOpen(false); }} className="flex w-full items-center justify-between rounded-control px-2.5 py-2 text-left text-[13px] text-ink hover:bg-subtle">
                {x === "All" ? "All" : STATUS_LABEL[x]}
                {f === x && <Check className="h-4 w-4 text-brand" />}
              </button>
            ))}
          </div>
        )}
      </SideSearch>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {list.map((g) => {
          const on = g.id === activeId;
          return (
            <Link
              key={g.id}
              to={`/guests/${g.id}`}
              className={`${SIDE_ROW} items-center gap-3 ${sideRowTone(on)}`}
            >
              <GuestAvatar g={g} className="h-9 w-9 bg-subtle text-[12px] text-ink" />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate font-display text-[14px] font-semibold text-ink">{g.name}</span>
                <span className="block truncate text-[12px] text-ink-secondary">{g.room && `${g.room} · `}{STATUS_LABEL[g.status]}</span>
              </span>
              <CountryCode country={g.country} />
            </Link>
          );
        })}
        {!list.length && <p className="px-3 py-6 text-center text-[13px] text-ink-tertiary">No guests found.</p>}
      </div>
    </aside>
  );
}

export function seedChat(g: Guest): ChatMsg[] {
  // the two pre-arrival messages behind Elena Rossi's Action Item and Anticipated Needs (Guest Intelligence Specification, section 08)
  if (g.id === 12)
    return [
      { from: "guest", text: "Hi! We're coming from Milan with our 3-month-old. Could we have a baby cot in the room?", time: "Dec 22, 6:40 PM" },
      { from: "ai", text: "Hello Ms. Rossi, thank you for letting us know. I have noted the baby cot request for your room and shared it with the Housekeeping team.", time: "Dec 22, 6:40 PM" },
      { from: "guest", text: "Our flight lands at 14:00. By the way, I'm vegetarian.", time: "Dec 23, 8:15 AM" },
      { from: "ai", text: "Thank you, Ms. Rossi. I have noted that you land at 14:00 and that you are vegetarian.", time: "Dec 23, 8:15 AM" },
    ];
  if (g.status === "Arriving") return [];
  const native = nativeChat(g.name);
  if (native) return native;
  if (g.id === 2)
    return [
      { from: "guest", text: "Good evening! Is the cafe open for breakfast before our 7:00 AM transfer?", time: "10:08 PM" },
      { from: "ai", text: "Good evening, Ms. Davis. The cafe opens at 6:30 AM. I can arrange a table at 6:30, or prepare a to-go breakfast box if you prefer something lighter.", time: "10:11 PM" },
      { from: "guest", text: "The to-go box actually sounds perfect, thank you!", time: "10:12 PM" },
      { from: "ai", text: "Wonderful. How many boxes would you need, and is there anything specific you would like included?", time: "10:12 PM" },
      { from: "guest", text: "For 3 please. Orange juice, black coffee and donuts.", time: "10:13 PM" },
      { from: "ai", text: "Noted — three breakfast boxes will be ready for your 7:00 AM departure.", time: "10:13 PM" },
      { from: "guest", text: "Also, the bathroom tap keeps dripping and it's keeping us up. Here's a photo.", time: "10:20 PM", attachment: { kind: "image", src: "/chat/leaking-tap.svg", name: "IMG_4821.jpg" } },
      { from: "ai", text: "Thank you for the photo, Ms. Davis, and sorry about the noise. I've logged it with Maintenance and an engineer will be at Room 1608 within 20 minutes.", time: "10:21 PM" },
      { from: "guest", text: "And here's our e-ticket for tomorrow so the driver has the flight details.", time: "10:24 PM", attachment: { kind: "file", name: "BA0107_E-Ticket_Davis.pdf", size: "248 KB" } },
      { from: "ai", text: "Received. BA 107 departs Heathrow at 10:15 AM. Your car is confirmed for 7:00 AM and I've shared the flight details with the driver.", time: "10:25 PM" },
    ];
  const first = g.name.split(" ")[0];
  const business = g.type === "Business";
  return [
    { from: "ai", text: `Good afternoon ${first}, welcome! Is there anything we can prepare for your stay in Room ${g.room}?`, time: "10:02 AM" },
    { from: "guest", text: business ? "Could I get an early breakfast tomorrow around 7?" : "Could you recommend a good dinner spot nearby?", time: "10:05 AM" },
    {
      from: "ai",
      text: business
        ? "Of course. I've noted an early breakfast for 7:00 AM and will confirm it with Room Service."
        : "Certainly! Our rooftop restaurant is very popular. Would you like me to book a table?",
      time: "10:05 AM",
    },
  ];
}

const PREF_CARDS: { key: keyof Prefs; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "room", label: "Room Preferences", icon: BedDouble },
  { key: "dietary", label: "Dietary Requirements", icon: UtensilsCrossed },
  { key: "purpose", label: "Purpose of Visit", icon: Target },
  { key: "language", label: "Communication Language", icon: MessageCircle },
  { key: "wake", label: "Wake Up Call Preference", icon: AlarmClock },
  { key: "temp", label: "Temperature Preference", icon: Thermometer },
  { key: "minibar", label: "Minibar Preference", icon: Wine },
  { key: "newspaper", label: "Newspaper Preference", icon: Newspaper },
];

const CARD = "rounded-card border border-line bg-white p-6 shadow-card";

/** Guest Profile: the written summary of who the guest is. Staff can edit it; their text is kept. */
function SummaryCard({ text, editing, onEdit, onChange }: { text: string; editing: boolean; onEdit: () => void; onChange: (v: string) => void }) {
  return (
    <div className={CARD}>
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[#2E86AB]"><User className="h-3.5 w-3.5" /> GUEST PROFILE</span>
        <button onClick={onEdit} className="text-[13px] font-medium text-brand hover:underline">{editing ? "Done" : "Edit"}</button>
      </div>
      {editing ? (
        <textarea
          rows={3}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-line bg-white p-2.5 text-[14px] leading-relaxed text-ink outline-none focus:border-brand"
        />
      ) : text ? (
        <p className="text-[14px] leading-relaxed text-ink">{text}</p>
      ) : (
        <p className="text-[14px] text-ink-tertiary">Nothing saved yet. The summary fills in as the guest shares who they are.</p>
      )}
    </div>
  );
}

/** a card with a coloured title, a "View list →" link and rows that follow the client's design */
function ListCard({ icon: Icon, label, color, onViewList, empty, children }: { icon: React.ComponentType<{ className?: string }>; label: string; color: string; onViewList: () => void; empty: string; children: React.ReactNode[] }) {
  return (
    <div className={CARD}>
      <div className="mb-3 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color }}><Icon className="h-3.5 w-3.5" /> {label}</span>
        <button type="button" onClick={onViewList} className="text-[13px] font-medium text-brand hover:underline">View list →</button>
      </div>
      {children.length ? <div className="divide-y divide-line">{children}</div> : <p className="text-[14px] text-ink-tertiary">{empty}</p>}
    </div>
  );
}

function PreferenceCard({
  label, icon: Icon, text, editing, onChange,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  text: string;
  editing: boolean;
  onChange: (v: string) => void;
}) {
  const tags = text.split(",").map((t) => t.trim()).filter(Boolean);
  return (
    <div className="rounded-xl bg-[#FAFAFA] p-4">
      <div className="mb-2 flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-ink-tertiary" />
        <span className="text-[12px] font-semibold uppercase tracking-wide text-ink-tertiary">{label}</span>
      </div>
      {editing ? (
        <textarea
          rows={2}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Add details for this preference, separated by commas…"
          className="w-full rounded-lg border border-line bg-white p-2.5 text-[14px] text-ink outline-none placeholder:text-ink-tertiary focus:border-brand"
        />
      ) : tags.length ? (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span key={tag} className="inline-flex rounded-full bg-subtle px-2.5 py-1 text-[14px] text-ink">{tag}</span>
          ))}
        </div>
      ) : (
        <span className="text-[14px] text-ink-tertiary">None yet</span>
      )}
    </div>
  );
}

export default function GuestProfile() {
  const { id } = useParams();
  const guest = GUESTS.find((g) => String(g.id) === id);
  const [extraNotes, setExtraNotes] = useState<Record<number, Note[]>>({});
  const [summaryOverride, setSummaryOverride] = useState<Record<number, string>>({});
  const [editingSummary, setEditingSummary] = useState(false);
  const [listOpen, setListOpen] = useState<"actions" | "needs" | null>(null);
  const { me } = usePersona();
  const { date: today } = useSelectedDate();
  const allActions = useActionItems();
  const allNeeds = useNeeds();
  const [draft, setDraft] = useState("");
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const navigate = useNavigate();
  const [editingPrefs, setEditingPrefs] = useState(false);
  const [prefTextOverride, setPrefTextOverride] = useState<Record<number, Partial<Record<keyof Prefs, string>>>>({});
  const [, refresh] = useState(0);

  useEffect(() => {
    setDraft("");
    setEditingPrefs(false);
    setEditingSummary(false);
  }, [id]);

  if (!guest) return <Navigate to={`/guests/${GUESTS[0].id}`} replace />;

  const p = buildProfile(guest);
  const prefText = (key: keyof Prefs) => prefTextOverride[guest.id]?.[key] ?? p.prefs[key].join(", ");
  const setPrefText = (key: keyof Prefs, v: string) =>
    setPrefTextOverride((o) => ({ ...o, [guest.id]: { ...o[guest.id], [key]: v } }));
  const notes = [...(extraNotes[guest.id] ?? []), ...p.notes];
  const actions = allActions.filter((a) => a.guestId === guest.id);
  const needs = allNeeds.filter((n) => n.guestId === guest.id);
  const summary = summaryOverride[guest.id] ?? p.summary;
  // other bookings on file for the same guest (same phone or email) that have not started yet
  const upcoming = GUESTS.filter((g) => g.id !== guest.id && g.status === "Arriving" && g.contact === guest.contact);

  const addNote = () => {
    if (!draft.trim()) return;
    setExtraNotes((n) => ({ ...n, [guest.id]: [{ author: "You", time: "Just now", text: draft.trim() }, ...(n[guest.id] ?? [])] }));
    setDraft("");
  };

  return (
    <>
      <Topbar title="Guests" onNewGuest={() => setNewOpen(true)} />
      <div className="flex min-h-0 flex-1 gap-5 bg-page p-6">
        <GuestList activeId={guest.id} />

        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          <div className="space-y-4">
            <Card className="p-6">
              <div className="flex flex-wrap items-start gap-5">
                <GuestAvatar g={guest} className="h-20 w-20 bg-subtle text-[28px] !font-bold text-ink" />
                <div className="min-w-[220px] flex-1">
                  <div className="mb-1 flex justify-end gap-2">
                    <button onClick={() => setEditOpen(true)} className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[14px] font-medium text-ink hover:bg-subtle">
                      <Pencil className="h-3.5 w-3.5 text-ink-tertiary" /> Edit Profile
                    </button>
                    <Link to={`/guest-chats?guest=${guest.id}`} className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[14px] font-medium text-ink hover:bg-subtle">
                      <MessageCircle className="h-3.5 w-3.5 text-ink-tertiary" /> Open Chat
                    </Link>
                  </div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-[24px] font-bold text-ink">{guest.name}</h1>
                    <Badge tone={guest.status === "In House" ? "success" : guest.status === "Arriving" ? "warning" : "neutral"}>{STATUS_LABEL[guest.status]}</Badge>
                  </div>
                  <div className="mb-4 flex flex-wrap items-center gap-x-2 text-[14px] text-ink-secondary">
                    {guest.country && <><CountryCode country={guest.country} /> {guest.country}</>}
                    {guest.room && <>{guest.country && <span>·</span>} <RoomNo room={guest.room} /></>}
                    {guest.roomType && <>{(guest.country || guest.room) && <span>·</span>} {guest.roomType}</>}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[14px]">
                    <span className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-ink-tertiary" /> <span className="text-ink-tertiary">Check-in</span> <span className="font-medium text-ink">{guest.from}, {guest.year ?? STAY_YEAR}{guest.checkInTime && ` · ${timeLabel(guest.checkInTime)}`}</span></span>
                    <span className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-ink-tertiary" /> <span className="text-ink-tertiary">Check-out</span> <span className="font-medium text-ink">{guest.to}, {guest.year ?? STAY_YEAR}{guest.checkOutTime && ` · ${timeLabel(guest.checkOutTime)}`}</span></span>
                    <span className="flex items-center gap-2"><Hourglass className="h-3.5 w-3.5 text-ink-tertiary" /> <span className="text-ink-tertiary">Length of Stay</span> <span className="font-medium text-ink">{guest.nights} nights</span></span>
                    <span className="flex items-center gap-2"><History className="h-3.5 w-3.5 text-ink-tertiary" /> <span className="text-ink-tertiary">Previous Stays</span> <span className="font-medium text-ink">{p.previousStays}</span></span>
                  </div>
                </div>
              </div>
            </Card>

            {/* left: guest profile, anticipated needs, preferences and stay history stacked; right: actions and notes stacked */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
              <div className="flex min-w-0 flex-col gap-4 lg:col-span-3">
                <SummaryCard
                  text={summary}
                  editing={editingSummary}
                  onEdit={() => setEditingSummary((e) => !e)}
                  onChange={(v) => setSummaryOverride((o) => ({ ...o, [guest.id]: v }))}
                />
                <ListCard icon={Lightbulb} label="ANTICIPATED NEEDS" color="#B45309" onViewList={() => setListOpen("needs")} empty="No anticipated needs yet.">
                  {needs.map((n) => (
                    <div key={n.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0 flex-1">
                        <p className={`text-[14px] leading-snug ${n.status === "Pending" ? "text-ink" : "text-ink-tertiary"}`}>{n.text}</p>
                        <MarkLine status={n.status} by={n.by} at={n.at} />
                      </div>
                      <div className="flex shrink-0 items-center gap-2 pt-0.5">
                        <DateChip label={dateLabel(guest, n.when)} />
                        <NeedPill status={n.status} onChange={(st) => setNeedStatus(n.id, st, me.name, today)} />
                      </div>
                    </div>
                  ))}
                </ListCard>

                <Card className="p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-[12px] font-semibold uppercase tracking-wide text-ink-tertiary">Preferences</span>
                    <button onClick={() => setEditingPrefs((e) => !e)} className="text-[14px] font-medium text-brand hover:underline">
                      {editingPrefs ? "Done" : "Edit"}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {PREF_CARDS.map(({ key, label, icon: Icon }) => (
                      <PreferenceCard
                        key={key}
                        label={label}
                        icon={Icon}
                        text={prefText(key)}
                        editing={editingPrefs}
                        onChange={(v) => setPrefText(key, v)}
                      />
                    ))}
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-ink-tertiary">Stay History</div>
                  {p.history.length ? (
                    <div className="space-y-1.5">
                      {p.history.map((h) => <div key={h} className="rounded-lg bg-subtle px-3 py-2 text-[14px] text-ink">{h}</div>)}
                    </div>
                  ) : (
                    <p className="text-[14px] text-ink-secondary">No previous stays on record. This is {guest.name.split(" ")[0]}'s first visit.</p>
                  )}
                </Card>
              </div>

              <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
                <ListCard icon={ClipboardList} label="ACTION ITEMS" color="#E8623A" onViewList={() => setListOpen("actions")} empty="No action items.">
                  {actions.map((a) => (
                    <div key={a.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0 flex-1">
                        <p className={`text-[14px] leading-snug ${a.status === "Pending" ? "text-ink" : "text-ink-tertiary"}`}>{a.text}</p>
                        <div className="mt-0.5 text-[11px] text-ink-tertiary">
                          {a.dept}
                          {a.status === "Done" && a.by && <span className="text-green-600"> · Done by {a.by} · {a.at}</span>}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 pt-0.5">
                        <DateChip label={dateLabel(guest, a.day)} />
                        <TickPill done={a.status === "Done"} onToggle={() => setActionDone(a.id, a.status !== "Done", me.name, today)} />
                      </div>
                    </div>
                  ))}
                </ListCard>

                <Card className="p-6">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#9CA3AF]">Notes</span>
                    <button type="button" onClick={() => noteRef.current?.focus()} className="flex items-center gap-1 text-sm font-medium text-brand">
                      <Plus className="h-[13px] w-[13px]" /> Add Note
                    </button>
                  </div>
                  {notes.length ? (
                    <div className="mb-3 space-y-2">
                      {notes.map((n, i) => (
                        <div key={i} className="rounded-lg bg-[#FAFAFA] px-3 py-2 text-sm">
                          <div className="mb-1 flex items-center gap-2">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-tint font-display text-[10px] font-semibold text-brand">{n.author[0]}</span>
                            <span className="text-xs text-[#9CA3AF]">{n.author} · {n.time}</span>
                          </div>
                          <div className="text-[#1A1A1A]">{n.text}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mb-3 text-sm text-[#6B7280]">No internal notes yet.</p>
                  )}
                  <textarea
                    ref={noteRef}
                    rows={2}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Add an internal note..."
                    className="mb-2 w-full rounded-[10px] border-none bg-[#F5F5F5] px-3 py-2 text-sm text-[#1A1A1A] outline-none placeholder:text-[#9CA3AF]"
                  />
                  <button
                    type="button"
                    disabled={!draft.trim()}
                    onClick={addNote}
                    className="rounded-lg bg-brand px-4 py-2 font-display text-sm font-semibold text-white disabled:opacity-40"
                  >
                    Add Note
                  </button>
                </Card>

                <Card className="p-6">
                  <div className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-ink-tertiary">Upcoming Stays</div>
                  {upcoming.length ? (
                    <div className="space-y-1.5">
                      {upcoming.map((u) => (
                        <Link key={u.id} to={`/guests/${u.id}`} className="block rounded-lg bg-subtle px-3 py-2 text-[14px] text-ink hover:bg-line/60">
                          {u.from} to {u.to}, {u.year ?? STAY_YEAR} · {u.nights} nights
                          <span className="block text-[12px] text-ink-secondary">{[u.room && `Room ${u.room}`, u.roomType, u.booking].filter(Boolean).join(" · ")}</span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[14px] text-ink-secondary">No other upcoming stays.</p>
                  )}
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
      {newOpen && (
        <NewGuestModal
          today={today}
          onClose={() => setNewOpen(false)}
          onAdd={(g) => { GUESTS.push(g); setNewOpen(false); navigate(`/guests/${g.id}`); }}
        />
      )}
      {listOpen === "actions" && <ActionItemsModal guestId={guest.id} onClose={() => setListOpen(null)} />}
      {listOpen === "needs" && <AnticipatedNeedsModal guestId={guest.id} onClose={() => setListOpen(null)} />}
      {editOpen && (
        <EditGuestModal
          guest={guest}
          onClose={() => setEditOpen(false)}
          onSave={(patch) => {
            // one person, one photo: every stay that shares this contact gets the same picture
            const sameGuest = GUESTS.filter((g) => g.contact === guest.contact);
            Object.assign(guest, patch);
            sameGuest.forEach((g) => { g.photo = patch.photo; });
            setEditOpen(false);
            refresh((n) => n + 1);
          }}
        />
      )}
    </>
  );
}

function EditGuestModal({ guest, onClose, onSave }: { guest: Guest; onClose: () => void; onSave: (patch: Partial<Guest>) => void }) {
  const [f, setF] = useState({
    name: guest.name, contact: guest.contact, country: guest.country, type: guest.type,
    room: guest.room, roomType: guest.roomType, from: guest.from, to: guest.to, nights: String(guest.nights),
  });
  const [photo, setPhoto] = useState<string | undefined>(guest.photo);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const valid = f.name.trim();
  const save = () => {
    const name = f.name.trim();
    onSave({
      name,
      initials: name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase(),
      contact: f.contact.trim(),
      country: f.country.trim(),
      type: f.type as Guest["type"],
      room: f.room.trim(),
      roomType: f.roomType.trim(),
      from: f.from.trim(),
      to: f.to.trim(),
      nights: Math.max(1, parseInt(f.nights, 10) || guest.nights),
      photo,
    });
  };
  return (
    <Modal
      title="Edit guest profile"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={!valid} onClick={save} className="disabled:opacity-40">Save changes</Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <ProfilePhotoField
            value={photo}
            initials={f.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
            onChange={setPhoto}
          />
        </div>
        <div className="col-span-2"><Field label="Full name" required><Input value={f.name} onChange={set("name")} /></Field></div>
        <Field label="Phone or email"><Input value={f.contact} onChange={set("contact")} /></Field>
        <Field label="Country">
          <Input list="guest-countries" value={f.country} onChange={set("country")} />
          <datalist id="guest-countries">{Array.from(new Set(GUESTS.map((g) => g.country))).map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Guest type">
          <Select value={f.type} onChange={set("type")}><option>Leisure</option><option>Business</option></Select>
        </Field>
        <Field label="Room"><Input value={f.room} onChange={set("room")} placeholder="Not assigned yet" /></Field>
        <Field label="Room type"><Input value={f.roomType} onChange={set("roomType")} /></Field>
        <Field label="Nights"><Input inputMode="numeric" value={f.nights} onChange={set("nights")} /></Field>
        <Field label="Check-in"><Input value={f.from} onChange={set("from")} placeholder="Dec 23" /></Field>
        <Field label="Check-out"><Input value={f.to} onChange={set("to")} placeholder="Dec 27" /></Field>
      </div>
    </Modal>
  );
}
