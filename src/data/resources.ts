export type Resource = {
  slug: string;
  title: string;
  description: string;
  sections: { heading: string; body: string; points?: string[] }[];
  caseSlug: string;
  intent: "build" | "repair";
};

export const specialistServices: Resource[] = [
  {
    slug: "app-repair-and-takeover",
    title: "App repair and takeover",
    description:
      "Your developer has moved on, customers are reporting problems or a release is stuck. I can help you find the first thing to fix and plan the next update.",
    caseSlug: "soundseen",
    intent: "repair",
    sections: [
      {
        heading: "Start with the customer’s account",
        body: "Tell me the platform, the action that failed and what the customer saw. A short description and a public store link are enough to start a free review. Leave out account details, customer records and private screenshots.",
      },
      {
        heading: "Separate symptoms from causes",
        body: "A sign-in failure could come from a mobile release, an identity provider or an API change. The first paid step is to reproduce the problem with a test account, check the affected versions and agree on a way to verify the fix.",
        points: [
          "Access and build inventory for the agreed scope",
          "A reproduction path and prioritized repair list",
          "A release plan with test steps and a rollback option",
        ],
      },
      {
        heading: "Know what you’re paying for",
        body: "The estimate depends on whether the current version builds, how many services are involved and which devices need testing. A dependency upgrade, a new feature and an urgent fix have different risks. I’ll price those separately so you can decide what to release first.",
      },
      {
        heading: "Leave a working release process",
        body: "I’ll record how to build, test and submit the update, where to check for failures and which accounts your team controls. If you already have an engineer, we can walk through the release together.",
      },
    ],
  },
  {
    slug: "ai-built-app-launch",
    title: "Fix and launch your AI-built app",
    description:
      "Your app works in the preview but won’t deploy, or it breaks once real people use it. I take apps made with Lovable, Bolt, Replit, Cursor and similar tools and get them live.",
    caseSlug: "flagship-towing",
    intent: "repair",
    sections: [
      {
        heading: "Show me where it stops",
        body: "Send the preview link, the tool you used and the last thing you tried. If nothing is public yet, paste the error message or describe what you see. Leave out passwords, API keys and customer data.",
      },
      {
        heading: "Find out why it only works in the preview",
        body: "AI builders set up a lot for you, and some of it stays behind when the app moves. I read the code, run it in a clean environment and give you a list of what blocks the launch and what can wait.",
        points: [
          "Failed builds, missing settings and wrong environment variables",
          "Sign-in redirects, emails and payment confirmations that still point to the preview",
          "Keys visible in the browser, or a database that lets one user read another’s records",
          "Fixes that keep coming undone each time you prompt the tool again",
        ],
      },
      {
        heading: "Keep what works",
        body: "An AI-built app rarely needs to be thrown away. I keep the screens and features that do their job and repair the parts underneath. If one piece would cost more to fix than to rebuild, I’ll show you why and price both before you decide.",
      },
      {
        heading: "Launch on accounts you own",
        body: "Your app goes live on hosting, a database and a domain in your name. I test signup and the main task on the live version, and payments if you take them, then set up backups and error alerts. Mobile apps also go through App Store and Google Play review, where the final decision is Apple’s or Google’s.",
      },
      {
        heading: "Carry on building",
        body: "You can keep using your AI tool afterwards. I’ll leave the code in your repository with a separate test version and short notes on how to release, so a new prompt can’t break the app your customers are using.",
      },
    ],
  },
  {
    slug: "booking-and-membership-apps",
    title: "Booking and membership apps",
    description:
      "Give customers a way to book a service, see what their plan covers and manage changes. Give staff a dashboard that shows the same information.",
    caseSlug: "flagship-towing",
    intent: "build",
    sections: [
      {
        heading: "Map a single request",
        body: "Start with one service and one location. Who can request it? Does a staff member need to confirm it? What changes when the customer cancels? I use those answers to define the first customer screen and the first staff task.",
      },
      {
        heading: "Design for the exceptions",
        body: "The happy path is a confirmed booking. The harder cases are two requests for one slot, a renewal still processing or a change made by phone. We’ll decide what the customer sees in each case and what staff can correct.",
        points: [
          "Customer signup and access to their plan",
          "Availability, requests and clear confirmation states",
          "A dashboard with staff permissions and a history of changes",
        ],
      },
      {
        heading: "Connect your existing tools",
        body: "If your team already runs on a calendar, billing platform or CRM, we’ll check what it can share before adding another system. The number of integrations, payment rules and staff roles drive the quote.",
      },
      {
        heading: "Test a complete handoff",
        body: "Before release, ask someone on your team to change a test membership in the dashboard. Check that the customer can see the update on their phone and understand the next step.",
      },
    ],
  },
];

export const guides: Resource[] = [
  {
    slug: "app-handover-checklist",
    title: "App handover checklist",
    description:
      "Use this printable checklist when a developer leaves or a new team takes over. Record an owner, an evidence link and the next action for each item. Keep credentials out of the document.",
    caseSlug: "icatm",
    intent: "repair",
    sections: [
      {
        heading: "Code and build",
        body: "Ask a new teammate to build the current release using only the handover notes.",
        points: [
          "Company-controlled repositories for the app, API and staff dashboard",
          "Release tag and store version for each platform",
          "Runtime versions, install steps, build commands and a list of required environment variable names",
          "Working test accounts with sample data",
        ],
      },
      {
        heading: "Accounts and renewals",
        body: "Use account invitations. Keep recovery details in an approved company password manager.",
        points: [
          "App Store Connect and Google Play Console owners and team roles",
          "Domain, DNS, hosting, database and file storage accounts",
          "Signing and release process, notification credentials and renewal dates",
          "Billing owner, cost and cancellation terms for each paid service",
        ],
      },
      {
        heading: "Operations and recovery",
        body: "Use a representative customer task to check that the team can support a release.",
        points: [
          "Location of crash reports, server logs and alert settings",
          "Tested backup and restore procedure in a safe environment",
          "Written release checks, rollback steps and a named decision maker",
          "Known issues, affected devices and support contact for each dependency",
        ],
      },
      {
        heading: "Final walkthrough",
        body: "Keep a dated record of what the receiving team verified and what is still missing.",
        points: [
          "Walk through signup, the primary customer action and the staff response",
          "Rehearse a release from the new team’s environment",
          "Confirm company ownership before retiring former team access",
          "Assign each open issue an owner and follow-up date",
        ],
      },
    ],
  },
  {
    slug: "taking-over-an-app",
    title: "Taking over an app from another developer",
    description:
      "Before asking for a rewrite, check what your team can build, what customers depend on and who can publish the next release.",
    caseSlug: "soundseen",
    intent: "repair",
    sections: [
      {
        heading: "Find the version people actually use",
        body: "Pick an issue from a real support request. Record the platform and version number, then ask which source control tag produced that store build. An active repository can still be several changes ahead of the app on a customer’s phone.",
      },
      {
        heading: "Prove the build can be repeated",
        body: "Have a receiving engineer start in a clean environment. Note missing dependencies, undocumented configuration and anything that works only on the previous developer’s laptop. Produce a test build before changing dependencies.",
      },
      {
        heading: "Trace one important action",
        body: "Take a task such as finding a live show. Trace it from the search screen through the API to the data it reads. What happens if there are no results? What if the network drops after an edit? Write down the expected behavior before changing it.",
      },
      {
        heading: "Choose a small first release",
        body: "Pick a change with a clear before and after. If the app shows a blank screen after a failed search, add an error state and retry action. Test the recovery path, ship to a small test group and watch the original failure signal. A larger rebuild can then be judged against concrete evidence.",
      },
    ],
  },
  {
    slug: "marine-app-launch",
    title: "What a boat towing app needs before launch",
    description:
      "Review the journey from buying a membership on shore to checking coverage from a phone. Test the staff dashboard alongside the member app.",
    caseSlug: "flagship-towing",
    intent: "build",
    sections: [
      {
        heading: "Agree what a membership means",
        body: "Ask operations to walk through a new membership, a renewal and a vessel change. Write down when each change takes effect, who can make it and how a member can check it. Put the same status language on the signup page, staff dashboard and phone.",
      },
      {
        heading: "Design for an interrupted connection",
        body: "Imagine a member opening the app on a weak signal. A failed refresh should look different from an expired membership. If the app keeps a previous result, show when it was last checked and how to retry. Make the provider’s contact details easy to find.",
      },
      {
        heading: "Check the staff side of the request",
        body: "Use a test record. From the customer’s phone, open the membership and check the vessel. Change the record in the dashboard. Check how quickly the update appears and what the customer sees if they refresh during the change.",
      },
      {
        heading: "Rehearse the launch",
        body: "Ask one person to act as a member and another to handle the account. Use a test environment and simulated calls. Record any point where they have to leave the product to understand what the other person sees.",
        points: [
          "New signup and repeat sign-in",
          "Coverage lookup with delayed data",
          "Two devices displaying the same membership",
          "A staff correction followed by a member refresh",
        ],
      },
    ],
  },
];
