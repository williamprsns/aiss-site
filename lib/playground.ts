// Made-up data for the sandbox screens. The names match the ones in AISS Team's own demo.
export type Mail = { id: string; from: string; subject: string; body: string; client: string; at: string; draft: string; sent?: string; fresh?: boolean };
export type Login = { id: string; site: string; user: string; secret: string; seen: string[]; fresh?: boolean };
export type Bill = { id: string; client: string; amount: number; paid: boolean; fresh?: boolean };
export type Deal = { id: string; name: string; next: string; stage: number; fresh?: boolean };
export type Data = { mail: Mail[]; logins: Login[]; bills: Bill[]; deals: Deal[] };

export const TEAM = ["Priya", "Tom", "Sam"];
export const DEAL_STAGES = ["Lead", "Call", "Proposed", "Won"];

export const START: Data = {
  mail: [
    { id: "m1", from: "Rachel Green", subject: "Could we move Thursday?", body: "Hello, the front desk is short on Thursday. Would Friday at 10 suit you instead?", client: "Harbourside Dental", at: "16:07", draft: "Hi Rachel, Friday at 10 is perfect. I've moved it in both our calendars." },
    { id: "m2", from: "Dan Price", subject: "Two questions on the audit", body: "Morning. I've read it twice now. Which job should we fix first, and what does it save us?", client: "Kestrel Logistics", at: "13:20", draft: "Hi Dan, start with the delivery notes. They take your team the longest, and nobody will miss them." },
    { id: "m3", from: "Pat Doyle", subject: "Can you help a café?", body: "Hello, a friend gave me your name. I order the milk by hand every night, and I'd like my evenings back.", client: "New lead", at: "24 Dec", draft: "Hi Pat, yes we can. Shall we talk on Monday? We'll bring the coffee, you've clearly got the milk." },
  ],
  logins: [
    { id: "l1", site: "Domain registrar", user: "alex@demo.example", secret: "nice-try-4821", seen: [] },
    { id: "l2", site: "Accounts", user: "books@demo.example", secret: "Heron.Lamp.Tuesday.7", seen: ["Priya"] },
    { id: "l3", site: "Booking system", user: "desk@demo.example", secret: "Gravel.Otter.Piano.3", seen: ["Priya", "Tom"] },
  ],
  bills: [
    { id: "b1", client: "Harbourside Dental", amount: 4500, paid: false },
    { id: "b2", client: "Kestrel Logistics", amount: 3200, paid: false },
    { id: "b3", client: "Oakridge Estates", amount: 2750, paid: true },
  ],
  deals: [
    { id: "d1", name: "Seaview Café", next: "Send a hello", stage: 0 },
    { id: "d2", name: "Northgate Accountants", next: "Call on Thursday", stage: 1 },
    { id: "d3", name: "Willow & Finch", next: "Chase the proposal", stage: 2 },
    { id: "d4", name: "Oakridge Estates", next: "Monthly review", stage: 3 },
  ],
};

const FILING: [RegExp, string][] = [
  [/appoint|book|tooth|teeth|dent|patient|desk/i, "Harbourside Dental"],
  [/deliver|van|driver|parcel|pallet|route/i, "Kestrel Logistics"],
  [/rent|house|flat|viewing|tenant|landlord|keys/i, "Oakridge Estates"],
  [/sofa|curtain|paint|chair|interior|lamp/i, "Willow & Finch"],
];
export const fileTo = (text: string) => FILING.find(([r]) => r.test(text))?.[1] ?? "New lead";

const WORDS = ["Heron", "Lamp", "Tuesday", "Gravel", "Otter", "Piano", "Marble", "Kettle", "Willow", "Anchor", "Copper", "Thistle", "Biscuit", "Lantern"];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export const newSecret = () => `${pick(WORDS)}.${pick(WORDS)}.${pick(WORDS)}.${Math.floor(Math.random() * 90) + 10}`;
export const newId = () => Math.random().toString(36).slice(2);
export const pounds = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;
