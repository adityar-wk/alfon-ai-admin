import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Search, User, Lightbulb, Bell, BedDouble, UtensilsCrossed, Target, MessageCircle, AlarmClock, Thermometer, Wine, Newspaper, Calendar, Hourglass, History, Check, Pencil, Plus } from "lucide-react";
import { Topbar } from "../components/Topbar";
import { Card, Badge, Modal, Button, Field, Input, Select, RoomNo } from "../components/ui";
import { SIDE_PANEL, SIDE_ROW, sideRowTone, SideSearch, SideFilterButton } from "../components/SidePanel";
import { GUESTS, type Guest } from "../data/guests";
import { type ChatMsg } from "../components/GuestChat";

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

type ActionItem = { text: string; dept: string; who: string; status: "Completed" | "Pending" };
type Note = { author: string; time: string; text: string };

type Profile = {
  summary: string;
  anticipated: string;
  prefs: Prefs;
  actions: ActionItem[];
  notes: Note[];
  history: string[];
  previousStays: number;
};

const EMMA: Profile = {
  summary:
    "Emma is on her third stay at the property, travelling for a combination of business and anniversary. She prefers discreet, proactive service with minimal interruption. A private transfer is confirmed for tomorrow morning at 7:00 AM.",
  anticipated:
    "Offer an unpacking service on arrival. As the guest is staying for 7 nights, she is likely to have more luggage and may appreciate the gesture.",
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
  actions: [
    {
      text: "Third visit — check stay history and avoid repeating the same welcome amenity. Offer something new.",
      dept: "Room Service",
      who: "RS",
      status: "Completed",
    },
    {
      text: "Guest mentioned Mike from Front Desk was very helpful during her last stay. Inform Mike to be present for her arrival and meet and greet.",
      dept: "Front Desk",
      who: "MJ",
      status: "Completed",
    },
  ],
  notes: [
    {
      author: "John S. (Concierge)",
      time: "May 24 10:15 AM",
      text: "Guest requested private transfer for tomorrow 7AM. Booked and confirmed.",
    },
  ],
  history: ["Oct 2024 · Room 1402 · 4 nights", "Mar 2024 · Room 1608 · 6 nights", "Sep 2023 · Room 1201 · 3 nights"],
  previousStays: 3,
};


const RICH: Record<number, Profile> = {
  1: {
    summary:
      "Rohan is a loyalty member on his fifth stay, travelling for business with an extended leisure weekend. He values speed and personal recognition, and prefers to be greeted by name. Late evening turndown has been part of every previous stay.",
    anticipated:
      "Have the room ready before the 2:00 PM arrival and offer a fresh towel set on arrival. As a repeat guest he is likely to request a late check-out on his final morning.",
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
    actions: [
      { text: "Confirm early check-in before the 2:00 PM arrival and let the Front Desk lead know.", dept: "Front Desk", who: "SK", status: "Completed" },
      { text: "Restock extra towels and schedule late evening turndown for the duration of the stay.", dept: "Housekeeping", who: "MS", status: "Pending" },
    ],
    notes: [{ author: "Sarah K. (Front Desk)", time: "May 23 04:20 PM", text: "Guest asked for an early check-in and extra towels. Front Desk is checking availability." }],
    history: ["Feb 2025 · Room 1201 · 3 nights", "Nov 2024 · Room 905 · 5 nights", "Jun 2024 · Room 1205 · 4 nights"],
    previousStays: 4,
  },
  3: {
    summary:
      "Ananya is on her second stay, travelling for leisure with her family. She prefers a calm, unhurried service style and appreciates clear explanations of dining options. Vegetarian meals were requested during her last visit.",
    anticipated:
      "Confirm vegetarian and Jain meal options with the kitchen before her arrival. She is likely to appreciate a family-friendly local activity suggestion on day one.",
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
    actions: [
      { text: "Confirm Jain and vegetarian meal options for breakfast and room service.", dept: "Food & Beverage", who: "TH", status: "Completed" },
      { text: "Arrange a welcome amenity suitable for children on arrival.", dept: "Guest Services", who: "PN", status: "Pending" },
    ],
    notes: [{ author: "Priya N. (Guest Services)", time: "May 22 11:05 AM", text: "Guest confirmed dietary requirements over WhatsApp. Kitchen has been informed." }],
    history: ["Dec 2024 · Room 812 · 5 nights", "Aug 2023 · Room 905 · 3 nights"],
    previousStays: 2,
  },
  4: {
    summary:
      "Michael is a returning guest travelling for business. He keeps a tight schedule and prefers early, efficient service with minimal interruption. Previous stays show a strong preference for early breakfast and a quiet room away from the elevator.",
    anticipated:
      "He has a 9 AM meeting tomorrow — offer early breakfast delivery and confirm a wake-up call. A printer and stationery set in the room may be appreciated.",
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
    actions: [
      { text: "Schedule early breakfast delivery for tomorrow before his 9 AM meeting.", dept: "Room Service", who: "AP", status: "Pending" },
      { text: "Confirm saved preferences with the Front Desk lead before arrival.", dept: "Front Desk", who: "SK", status: "Completed" },
    ],
    notes: [{ author: "John S. (Concierge)", time: "May 23 09:40 AM", text: "Guest mentioned a 9 AM meeting tomorrow. Suggested early breakfast; awaiting his confirmation." }],
    history: ["Mar 2025 · Room 1103 · 4 nights", "Oct 2024 · Room 1103 · 6 nights", "Apr 2024 · Room 1002 · 3 nights"],
    previousStays: 3,
  },
  5: {
    summary:
      "Sarah is a first-time leisure guest from Singapore, staying for a short city break. She books through the mobile app and prefers quick answers over WhatsApp. No special occasions were mentioned.",
    anticipated:
      "As a first-time guest she may want orientation to the property and nearby dining. Offer a concise welcome message with Wi-Fi details and breakfast hours.",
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
    actions: [
      { text: "Share gluten-free menu options with the guest before check-in.", dept: "Food & Beverage", who: "TH", status: "Completed" },
      { text: "Send a welcome message with Wi-Fi details, breakfast hours and local recommendations.", dept: "Guest Services", who: "PN", status: "Completed" },
    ],
    notes: [{ author: "Sarah K. (Front Desk)", time: "May 23 04:20 PM", text: "Confirmed deluxe king for 2 nights. Guest requested a high floor and gluten-free breakfast." }],
    history: ["First stay"],
    previousStays: 0,
  },
  6: {
    summary:
      "David is a business traveller on his second stay, attending a multi-day conference nearby. He prefers a functional room with a good desk and reliable connectivity, and rarely uses hotel dining.",
    anticipated:
      "Offer a late check-out on the final day and confirm the express laundry option. A quiet workspace or meeting room booking may be useful.",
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
    actions: [
      { text: "Offer express laundry and confirm the guest's pressing requirements for the week.", dept: "Laundry", who: "CM", status: "Completed" },
      { text: "Check availability of a late check-out on the departure day.", dept: "Front Desk", who: "SK", status: "Pending" },
    ],
    notes: [{ author: "Maria S. (Housekeeping)", time: "May 22 03:15 PM", text: "Guest asked for twin beds pushed apart and an extra desk lamp." }],
    history: ["Nov 2024 · Room 1008 · 4 nights"],
    previousStays: 1,
  },
  7: {
    summary:
      "Pooja is arriving for a leisure stay and has not yet been contacted. Her booking includes breakfast, and no special requests are on file. Messaging consent is missing on the reservation.",
    anticipated:
      "Since no preferences are captured yet, capture them at check-in. Offer a room upgrade if available, as this is her first stay with the hotel.",
    prefs: {
      room: ["Not yet captured"],
      dietary: ["Not yet captured"],
      purpose: ["Leisure"],
      language: ["English", "Hindi"],
      wake: ["Not yet captured"],
      temp: ["Not yet captured"],
      minibar: ["Not yet captured"],
      newspaper: ["Not yet captured"],
    },
    actions: [
      { text: "Request messaging consent through the booking channel before any pre-arrival message is sent.", dept: "Front Desk", who: "SK", status: "Pending" },
      { text: "Capture room and dining preferences at check-in.", dept: "Guest Services", who: "PN", status: "Pending" },
    ],
    notes: [{ author: "Sarah K. (Front Desk)", time: "May 23 05:10 PM", text: "Reservation confirmed via OTA. No contact details beyond email on file." }],
    history: ["First stay"],
    previousStays: 0,
  },
  8: {
    summary:
      "Robert is arriving for a short business stay. He has not been contacted yet because messaging consent is missing on the reservation. Corporate rate booked through his employer's travel desk.",
    anticipated:
      "Prepare a quick check-in and confirm the invoice details with the company. Offer early breakfast and a quiet room for evening calls.",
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
    actions: [
      { text: "Confirm corporate invoice details with the company's travel desk.", dept: "Front Desk", who: "SK", status: "Pending" },
      { text: "Request messaging consent through the booking channel before any pre-arrival message is sent.", dept: "Front Desk", who: "SK", status: "Pending" },
    ],
    notes: [{ author: "Sarah K. (Front Desk)", time: "May 23 05:30 PM", text: "Corporate rate applied. Invoice to be sent to the company after departure." }],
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
  const first = g.name.split(" ")[0];
  const business = g.type === "Business";
  return {
    summary: `${first} is a ${g.type.toLowerCase()} guest from ${g.country}, staying ${g.nights} nights in Room ${g.room} (${g.roomType}). ${
      ""
    }Prefers clear, timely communication over WhatsApp.`,
    anticipated: business
      ? "Offer early breakfast delivery and a late check-out option. Check for meeting-room or printing needs."
      : "Suggest local experiences and dining reservations. Offer turndown service and a welcome amenity.",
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
    actions: [
      {
        text: `Welcome ${first} on arrival and confirm room preferences before check-in.`,
        dept: "Front Desk",
        who: "SK",
        status: g.status === "In House" ? "Completed" : "Pending",
      },
    ],
    notes: [
      {
        author: "Sarah K. (Front Desk)",
        time: "May 23 04:20 PM",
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
};
const countryCode = (country: string) => COUNTRY_CODE[country] ?? country.slice(0, 2).toUpperCase();

function CountryCode({ country }: { country: string }) {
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
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-subtle font-display text-[12px] font-semibold text-ink">{g.initials}</span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate font-display text-[14px] font-semibold text-ink">{g.name}</span>
                <span className="block truncate text-[12px] text-ink-secondary">{g.room} · {STATUS_LABEL[g.status]}</span>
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
  if (g.status === "Arriving") return [];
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

/** card used for the AI-generated Guest Profile / Anticipated Needs insights */
function InsightCard({
  icon: Icon, label, color, children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-card border border-line bg-white p-6 shadow-card">
      <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold" style={{ color }}>
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <p className="text-[14px] leading-relaxed text-ink">{children}</p>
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
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState("");
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editingPrefs, setEditingPrefs] = useState(false);
  const [prefTextOverride, setPrefTextOverride] = useState<Record<number, Partial<Record<keyof Prefs, string>>>>({});
  const [, refresh] = useState(0);

  useEffect(() => {
    setDraft("");
    setEditingPrefs(false);
  }, [id]);

  if (!guest) return <Navigate to={`/guests/${GUESTS[0].id}`} replace />;

  const p = buildProfile(guest);
  const prefText = (key: keyof Prefs) => prefTextOverride[guest.id]?.[key] ?? p.prefs[key].join(", ");
  const setPrefText = (key: keyof Prefs, v: string) =>
    setPrefTextOverride((o) => ({ ...o, [guest.id]: { ...o[guest.id], [key]: v } }));
  const notes = [...(extraNotes[guest.id] ?? []), ...p.notes];
  const actions = p.actions.map((a, i) => ({ ...a, key: `${guest.id}:${i}` }));

  const addNote = () => {
    if (!draft.trim()) return;
    setExtraNotes((n) => ({ ...n, [guest.id]: [{ author: "You", time: "Just now", text: draft.trim() }, ...(n[guest.id] ?? [])] }));
    setDraft("");
  };

  return (
    <>
      <Topbar title="Guests" />
      <div className="flex min-h-0 flex-1 gap-5 bg-page p-6">
        <GuestList activeId={guest.id} />

        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          <div className="space-y-4">
            <Card className="p-6">
              <div className="flex flex-wrap items-start gap-5">
                <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-subtle font-display text-[28px] font-bold text-ink">{guest.initials}</span>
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
                    <CountryCode country={guest.country} /> {guest.country} <span>·</span> <RoomNo room={guest.room} /> <span>·</span> {guest.roomType}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-[14px]">
                    <span className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-ink-tertiary" /> <span className="text-ink-tertiary">Check-in</span> <span className="font-medium text-ink">{guest.from}, 2025</span></span>
                    <span className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-ink-tertiary" /> <span className="text-ink-tertiary">Check-out</span> <span className="font-medium text-ink">{guest.to}, 2025</span></span>
                    <span className="flex items-center gap-2"><Hourglass className="h-3.5 w-3.5 text-ink-tertiary" /> <span className="text-ink-tertiary">Length of Stay</span> <span className="font-medium text-ink">{guest.nights} nights</span></span>
                    <span className="flex items-center gap-2"><History className="h-3.5 w-3.5 text-ink-tertiary" /> <span className="text-ink-tertiary">Previous Stays</span> <span className="font-medium text-ink">{p.previousStays}</span></span>
                  </div>
                </div>
              </div>
            </Card>

            {/* left: guest profile, anticipated needs, preferences and stay history stacked; right: actions and notes stacked */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
              <div className="flex min-w-0 flex-col gap-4 lg:col-span-3">
                <InsightCard icon={User} label="GUEST PROFILE" color="#2E86AB">{p.summary}</InsightCard>
                <InsightCard icon={Lightbulb} label="ANTICIPATED NEEDS" color="#B45309">{p.anticipated}</InsightCard>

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
                <div className="rounded-card border border-line bg-white px-5 py-4 shadow-card">
                  <div className="mb-3 flex items-center gap-1.5">
                    <Bell className="h-3 w-3 text-brand" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-brand">Actions</span>
                  </div>
                  <div>
                    {actions.map((a, i) => {
                      const isDone = a.status === "Completed" || done[a.key];
                      return (
                        <div key={a.key} className={`flex items-start gap-3 py-2.5 ${i > 0 ? "border-t border-[#F3F4F6]" : ""}`}>
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[10px] font-bold text-brand">{i + 1}</span>
                          <p className="min-w-0 flex-1 text-sm leading-relaxed text-[#374151]">{a.text}</p>
                          <div className="flex shrink-0 items-center gap-2 pt-0.5">
                            <span className="whitespace-nowrap rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[10px] font-medium text-[#6B7280]">{a.dept}</span>
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-tint text-[9px] font-bold text-brand">{a.who}</span>
                            <button
                              onClick={() => !isDone && setDone((d) => ({ ...d, [a.key]: true }))}
                              className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold"
                              style={isDone ? { background: "#DCFCE7", color: "#16A34A" } : { background: "#FEF3C7", color: "#D97706" }}
                            >
                              {isDone ? "Completed" : "Pending"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {!actions.length && <p className="py-3 text-sm text-[#6B7280]">No open actions for this guest.</p>}
                  </div>
                </div>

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
              </div>
            </div>
          </div>
        </div>
      </div>
      {editOpen && (
        <EditGuestModal
          guest={guest}
          onClose={() => setEditOpen(false)}
          onSave={(patch) => { Object.assign(guest, patch); setEditOpen(false); refresh((n) => n + 1); }}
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
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const valid = f.name.trim() && f.room.trim();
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
        <div className="col-span-2"><Field label="Full name" required><Input value={f.name} onChange={set("name")} /></Field></div>
        <Field label="Phone or email"><Input value={f.contact} onChange={set("contact")} /></Field>
        <Field label="Country">
          <Input list="guest-countries" value={f.country} onChange={set("country")} />
          <datalist id="guest-countries">{Array.from(new Set(GUESTS.map((g) => g.country))).map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Guest type">
          <Select value={f.type} onChange={set("type")}><option>Leisure</option><option>Business</option></Select>
        </Field>
        <Field label="Room" required><Input value={f.room} onChange={set("room")} /></Field>
        <Field label="Room type"><Input value={f.roomType} onChange={set("roomType")} /></Field>
        <Field label="Nights"><Input inputMode="numeric" value={f.nights} onChange={set("nights")} /></Field>
        <Field label="Check-in"><Input value={f.from} onChange={set("from")} placeholder="May 14" /></Field>
        <Field label="Check-out"><Input value={f.to} onChange={set("to")} placeholder="May 18" /></Field>
      </div>
    </Modal>
  );
}
