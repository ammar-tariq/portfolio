// Only replace fields that still have the exact old value. This allows the
// editor to update one field without having other legacy fields hide that edit.
export const legacyFlagship = {
  tagline: "24/7 boat towing memberships.",
  description:
    "Marine assistance for Florida and Texas boaters — memberships, on-water towing, and emergency access. MERN stack plus React Native: member app, React admin, and a web signup for new customers.",
  role: "Full-stack engineer · MERN and React Native",
  technologies: ["React Native", "React", "Node.js", "Express", "MongoDB"],
  seoLabel: "Marine membership and emergency dispatch app",
  seoDescription:
    "MERN plus React Native: member app, React admin, coverage maps, and web signup for 24/7 marine towing and assistance memberships.",
  challenge:
    "A disabled vessel doesn’t wait on a call center. Members need coverage they can prove on the phone, a captain they can reach, and a way to join before they’re already in the water — without three disconnected systems.",
  solution:
    "Built the product across three surfaces on one MERN backend: React Native for members (home, memberships, services, location, emergency), a React admin for operations, and a web flow for new customers to sign in and become members.",
  architecture: [
    "MongoDB, Express, React, Node.js as the shared platform",
    "React Native member app — iOS and Android store delivery",
    "React admin for memberships, users, and service operations",
    "Web signup/signin for new customers",
    "Membership tiers: saltwater, freshwater/lake, and commercial",
    "Coverage map, vessel photos, authorized users, and emergency contacts",
  ],
  engineering: [
    "One domain across app, admin, and web — memberships and service requests, not three copies of the user model.",
    "Emergency paths as product: call now, 911, Coast Guard, and on-water dispatch — not buried in a FAQ.",
    "Store delivery on Google Play and the App Store under Pixel Genesys.",
  ],
  outcome:
    "Live as Flagship Towing on the App Store (5.0) and Google Play — 24/7 towing, jumps, fuel, ungroundings, and propeller help for recreational and commercial members.",
  highlights: ["MERN + React Native", "Admin + member web", "On-water emergency"],
};

export const flagshipCopy: typeof legacyFlagship = {
  tagline: "Boaters can check coverage, see their membership and find help on the water.",
  description:
    "A boater joins on the web, opens the app to see their membership and coverage, and can call for assistance from the water. Staff manage those same accounts from a web dashboard.",
  role: "Full-stack engineer · mobile, web and API integration",
  technologies: ["React Native", "React", "Node.js", "MongoDB"],
  seoLabel: "Flagship Towing member app and staff dashboard",
  seoDescription:
    "A marine membership app for iPhone and Android, with web signup, coverage maps and a staff dashboard connected to the same membership record.",
  challenge:
    "Boaters need proof of coverage and a way to reach a captain quickly. Staff need the same membership information when the call comes in.",
  solution:
    "I worked on the React Native member app, web signup and React dashboard, connecting each to shared membership data.",
  architecture: [
    "React Native member app for iOS and Android",
    "Web signup and account access",
    "React dashboard for staff",
    "Shared Node.js API and MongoDB membership records",
  ],
  engineering: [
    "I connected the membership views in the app and dashboard to the same backend used for web signup.",
    "Members can reach assistance from the home screen without navigating through account settings.",
  ],
  outcome:
    "The app was released on the App Store and Google Play with access to membership details and marine assistance services.",
  highlights: ["React Native", "Staff dashboard", "Web signup"],
};
