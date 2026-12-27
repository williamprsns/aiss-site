// The private preview is one page, so its links switch views instead of loading pages.
export const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";

// The sandbox and AISS Team run on their Replit and studio addresses until aiss.studio is connected.
export const SANDBOX = "https://aiss-sandbox.replit.app/";
export const TEAM_DEMO = (page: string) => `https://team.aiss.studio/demo?to=${encodeURIComponent(page)}`;

export const LINKS = {
  home: PREVIEW ? "#home" : "/",
  work: PREVIEW ? "#work" : "/work/",
  contact: PREVIEW ? "#contact" : "/contact/",
  privacy: PREVIEW ? "#privacy" : "https://privacy.aiss.studio/",
};

// UK companies must show these on their website, but only once they exist. AISS Limited was applied for on 24 Dec 2026.
// When Companies House accepts it, put the number here and set PRIVACY_DATE: the footer and the privacy policy switch over by themselves.
export const COMPANY = {
  name: "AISS Limited",
  number: PREVIEW ? "[number to follow]" : "",
  office: "The Courtyard, Shoreham Road, Upper Beeding, Steyning, West Sussex, BN44 3TN",
};
export const PRIVACY_EMAIL = "studio@williamparsons.me";
export const PRIVACY_DATE = "27 December 2026";
