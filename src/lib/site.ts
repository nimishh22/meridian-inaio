/** Public site facts. Values come from env so nothing personal is hard-coded in the repo. */
export const SITE = {
  name: "Meridian",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  /** Legal name of the person or business operating the service (shown in Terms and Contact). */
  operator: process.env.NEXT_PUBLIC_OPERATOR_NAME || "Sachin Kale",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "callsupport.meridian@gmail.com",
  location: "Pune, Maharashtra, India",
  disclaimer: "Not affiliated with INAIO, ACM India or ACM IKDD.",
};
