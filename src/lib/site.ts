/** Public site facts. Values come from env so nothing personal is hard-coded in the repo. */
export const SITE = {
  name: "Meridian",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "callsupport.meridian@gmail.com",
  disclaimer: "Not affiliated with INAIO, ACM India or ACM IKDD.",
};
