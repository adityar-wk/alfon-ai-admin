import { dayLabel } from "../appToday";

export type Guest = {
  id: number;
  name: string;
  initials: string;
  contact: string;
  room: string;
  roomType: string;
  from: string;
  to: string;
  nights: number;
  country: string;
  status: "In House" | "Arriving" | "Checked Out";
  type: "Leisure" | "Business";
  last: string | null;
  msgs?: number;
  tint: string;
  /** booking number from the PMS; secondary guests share the booking of the guest who booked */
  booking?: string;
  title?: string;
  email?: string;
  gender?: string;
  /** profile photo as a data URL, set from Edit guest profile; the initials show when there is none */
  photo?: string;
  /** the records below hold "Dec 23"; guests added from the form carry their own year and times */
  year?: number;
  checkInTime?: string;
  checkOutTime?: string;
  secondary?: boolean;
};

export const GUESTS: Guest[] = [
  { id: 1, name: "Rohan Sharma", initials: "RS", contact: "+1 212 555 0187", room: "1205", roomType: "Deluxe King", from: dayLabel(0), to: dayLabel(4), nights: 4, country: "India", status: "In House", type: "Leisure", last: "Today, 10:15 AM", msgs: 2, tint: "bg-subtle text-ink-secondary" },
  { id: 2, name: "Emma Davis", initials: "ED", contact: "emma.d@email.com", room: "1608", roomType: "Deluxe Suite", from: dayLabel(0), to: dayLabel(7), nights: 7, country: "United Kingdom", status: "In House", type: "Business", last: "Today, 09:42 AM", msgs: 1, tint: "bg-subtle text-ink-secondary" },
  { id: 3, name: "Ananya Kapoor", initials: "AK", contact: "+1 212 555 0144", room: "908", roomType: "Executive King", from: dayLabel(0), to: dayLabel(4), nights: 4, country: "India", status: "In House", type: "Leisure", last: "Today, 08:30 AM", msgs: 3, tint: "bg-subtle text-ink-secondary" },
  { id: 4, name: "Michael Johnson", initials: "MJ", contact: "mjohnson@email.com", room: "1103", roomType: "Suite", from: dayLabel(0), to: dayLabel(6), nights: 6, country: "United States", status: "In House", type: "Business", last: "Yesterday, 07:15 PM", msgs: 2, tint: "bg-subtle text-ink-secondary" },
  { id: 5, name: "Sarah Chen", initials: "SC", contact: "+1 212 555 0199", room: "704", roomType: "Deluxe King", from: dayLabel(0), to: dayLabel(2), nights: 2, country: "Singapore", status: "In House", type: "Leisure", last: "Yesterday, 06:20 PM", msgs: 1, tint: "bg-subtle text-ink-secondary" },
  { id: 6, name: "David Williams", initials: "DV", contact: "david.w@email.com", room: "1008", roomType: "Executive Twin", from: dayLabel(0), to: dayLabel(5), nights: 5, country: "Australia", status: "In House", type: "Business", last: "Yesterday, 04:10 PM", msgs: 1, tint: "bg-subtle text-ink-secondary" },
  { id: 7, name: "Pooja Patel", initials: "PP", contact: "+1 212 555 0176", room: "", roomType: "Superior King", from: dayLabel(0), to: dayLabel(2), nights: 2, country: "India", status: "Arriving", type: "Leisure", last: null, tint: "bg-subtle text-ink-secondary" },
  { id: 8, name: "Robert Brown", initials: "RB", contact: "robert.b@email.com", room: "", roomType: "Superior Twin", from: dayLabel(0), to: dayLabel(4), nights: 4, country: "United States", status: "Arriving", type: "Business", last: null, tint: "bg-subtle text-ink-secondary" },
  { id: 12, name: "Elena Rossi", initials: "ER", contact: "elena.rossi@email.com", room: "1405", roomType: "Deluxe Room", from: dayLabel(3), to: dayLabel(7), nights: 4, country: "Italy", status: "Arriving", type: "Leisure", last: null, tint: "bg-subtle text-ink-secondary" },
  { id: 9, name: "Olivia Brown", initials: "OB", contact: "olivia.b@email.com", room: "1203", roomType: "Executive Room", from: dayLabel(-7), to: dayLabel(-3), nights: 4, country: "Australia", status: "Checked Out", type: "Leisure", last: `${dayLabel(-3)}, 09:30 AM`, tint: "bg-subtle text-ink-secondary" },
  { id: 10, name: "Liam Anderson", initials: "LA", contact: "+1 212 555 0121", room: "2104", roomType: "Deluxe Suite", from: dayLabel(-8), to: dayLabel(-3), nights: 5, country: "United Kingdom", status: "Checked Out", type: "Business", last: `${dayLabel(-3)}, 08:40 AM`, tint: "bg-subtle text-ink-secondary" },
  { id: 11, name: "Ava Thompson", initials: "AT", contact: "ava.thompson@email.com", room: "2501", roomType: "Junior Suite", from: dayLabel(-6), to: dayLabel(-1), nights: 5, country: "Canada", status: "Checked Out", type: "Leisure", last: `${dayLabel(-1)}, 10:05 AM`, tint: "bg-subtle text-ink-secondary" },
];

// every guest on file has a booking number; the New Guest form uses it to find the booking for a secondary guest
GUESTS.forEach((g) => { g.booking ??= `W-${1000 + g.id}`; });
