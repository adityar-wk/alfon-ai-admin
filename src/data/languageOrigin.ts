/**
 * Language & Guest Origin Report: two tables, Communication Language and Guest Nationality.
 *
 * Communication Language
 *   Language   the language the guest wrote in (ALFON detects the language of every inbound message)
 *   Guests     different guests who sent at least one message in that language in the period
 *   Share      the language's Guests as a share of all guests who chatted
 *   Messages   messages guests sent in that language in the period
 *
 * Guest Nationality
 *   Nationality   the guest's nationality or country
 *   Guests        guests of that nationality in the period
 *   Share         the nationality's Guests as a share of all guests in the period
 *   Top Language  the language most of those guests chatted in
 *   Top Request   the service those guests asked for most (the service name, not the task title)
 *
 * Sample figures. Service names are taken from the departments' service lists.
 */
export const LANGUAGE_COLS = ["Language", "Guests", "Share", "Messages"];
export const LANGUAGE_WIDTHS = [1.6, 1, 1, 1.2];

export const NATIONALITY_COLS = ["Nationality", "Guests", "Share", "Top Language", "Top Request"];
export const NATIONALITY_WIDTHS = [1.7, 0.9, 0.9, 1.3, 2.2];

// [language, guests, messages]
const LANGUAGES: [string, number, number][] = [
  ["English", 212, 4980],
  ["Arabic", 96, 2310],
  ["French", 52, 1150],
  ["Spanish", 44, 890],
  ["Turkish", 38, 760],
  ["Mandarin", 26, 510],
  ["Other languages", 12, 190],
];

// [nationality, guests, top language, top request (service name)]
const NATIONALITIES: [string, number, string, string][] = [
  ["United Kingdom", 120, "English", "Late Check-out Request"],
  ["United States", 96, "English", "Restaurant Reservation"],
  ["UAE", 84, "Arabic", "Airport Transfer"],
  ["France", 60, "French", "Spa Booking"],
  ["India", 60, "English", "Extra Towels"],
  ["Saudi Arabia", 48, "Arabic", "In-Room Dining Order"],
  ["Germany", 36, "English", "Transport Booking"],
  ["Türkiye", 30, "Turkish", "Luggage Assistance"],
  ["China", 24, "Mandarin", "Restaurant Reservation"],
  ["Spain", 18, "Spanish", "Spa Booking"],
  ["Other (7 countries)", 24, "English", "Extra Towels"],
];

const count = (n: number) => n.toLocaleString("en-US");
const pct = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;

export const languageRows = (): string[][] => {
  const total = LANGUAGES.reduce((n, l) => n + l[1], 0);
  return LANGUAGES.map(([lang, guests, msgs]) => [lang, count(guests), pct(guests, total), count(msgs)]);
};

export const nationalityRows = (): string[][] => {
  const total = NATIONALITIES.reduce((n, l) => n + l[1], 0);
  return NATIONALITIES.map(([nat, guests, lang, req]) => [nat, count(guests), pct(guests, total), lang, req]);
};
