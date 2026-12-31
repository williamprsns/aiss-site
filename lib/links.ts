// The private preview is one page, so its links switch views instead of loading pages.
export const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";

// Each address is set up in cloudflare/worker.js.
export const SANDBOX = "https://sandbox.aiss.studio/";
export const LINKEDIN = "https://www.linkedin.com/company/aiss-studio";
export const TEAM_DEMO = (page: string) => `https://team.aiss.studio/demo?to=${encodeURIComponent(page)}`;

export const LINKS = {
  home: PREVIEW ? "#home" : "/",
  work: PREVIEW ? "#work" : "/work/",
  contact: PREVIEW ? "#contact" : "/contact/",
  call: PREVIEW ? "#contact" : "/contact/#call",
  privacy: PREVIEW ? "#privacy" : "https://privacy.aiss.studio/",
};

// UK companies must show these on their website. AISS Limited was registered on 31 Dec 2026.
// The footer and the privacy policy read from here. If any of it changes, update PRIVACY_DATE too.
export const COMPANY = {
  name: "AISS Limited",
  number: "17659915",
  office: "The Courtyard, Shoreham Road, Upper Beeding, Steyning, West Sussex, BN44 3TN",
};
export const PRIVACY_EMAIL = "studio@williamparsons.me";
export const PRIVACY_DATE = "31 December 2026";
