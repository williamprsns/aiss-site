// The private preview is one page, so its links switch views instead of loading pages.
export const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";

// The sandbox and AISS Team run on their Replit and studio addresses until aiss.studio is connected.
export const SANDBOX = "https://aiss-sandbox.replit.app/";
export const TEAM_DEMO = (page: string) => `https://team.aiss.studio/demo?to=${encodeURIComponent(page)}`;

export const LINKS = {
  home: PREVIEW ? "#home" : "/",
  work: PREVIEW ? "#work" : "/work/",
  contact: PREVIEW ? "#contact" : "/contact/",
};

// UK companies must show these on their website. Filled in once Companies House confirms them.
export const COMPANY = { name: "", number: "", office: "" };
