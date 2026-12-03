/* XIX BASE — site config. Edit these values; no other file needs to change.
   NOTE: contact details below are PLACEHOLDERS until the business owner supplies verified ones (PRD A1).
   Leave a value as "" and it will not render anywhere on the site. */
window.SITE = {
  name: "XIX BASE",
  tagline: "Software, security and design — built to last.",
  email: "hello@xixbase.com",          // PLACEHOLDER
  phone: "+234 000 000 0000",          // PLACEHOLDER
  address: "Lagos, Nigeria",           // PLACEHOLDER
  socials: { linkedin: "", x: "", instagram: "", github: "" }, // add approved URLs only
  ctaLabel: "Discuss a Project",
  privacyNoticeVersion: "2026-10",
  // Enquiry API. The Brevo key lives ONLY on the server (never in this file).
  apiBase: "/api/v1",
  // While the backend isn't built, the form simulates a successful submit so reviewers can test the UX.
  demoMode: false,
  budgetOptions: [
    ["not_sure", "Not sure yet"], ["lt_1m", "Under ₦1M"], ["1m_5m", "₦1M – ₦5M"],
    ["5m_20m", "₦5M – ₦20M"], ["gt_20m", "₦20M+"], ["no_say", "Prefer not to say"]
  ],
  timelineOptions: [
    ["asap", "ASAP"], ["2_4_weeks", "2–4 weeks"], ["1_3_months", "1–3 months"],
    ["3_plus_months", "3+ months"], ["exploring", "Just exploring"]
  ]
};
