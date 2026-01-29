import type { Course } from "./types";

export const mockCourses: Course[] = [
  {
    id: "cnc-onboarding",
    org: "Acme Manufacturing",
    title: "CNC Operator Onboarding",
    description:
      "Safety-first onboarding for new operators. Covers lockout/tagout, setup, offsets, and first-article inspection.",
    lessons: [
      {
        id: "loto-basics",
        title: "Lockout/Tagout: safety baseline",
        type: "procedure",
        durationMins: 12,
        tags: ["safety", "compliance"],
        description:
          "A standardized checklist before any maintenance or setup work.",
        checklist: [
          "Notify affected employees",
          "Shutdown machine using standard procedure",
          "Isolate energy sources (electrical, pneumatic, hydraulic)",
          "Apply lock(s) and tag(s); verify each lock is unique to the person",
          "Release stored energy; confirm zero-energy state",
          "Try-start verification (safe test) and confirm no movement",
        ],
      },
      {
        id: "lathe-setup-video",
        title: "Lathe setup: tool offsets (video)",
        type: "video",
        durationMins: 18,
        tags: ["lathe", "setup"],
        description:
          "Walkthrough of setting offsets, verifying tool list, and running a dry cycle.",
        videoUrl: "https://www.youtube.com/watch?v=ns4G0AkHBXY",
      },
      {
        id: "inspection-first-article",
        title: "Quality: first article inspection",
        type: "procedure",
        durationMins: 15,
        tags: ["quality", "inspection"],
        description:
          "How to verify the first part and log deviations before production starts.",
        checklist: [
          "Confirm drawing revision + tolerances",
          "Measure critical features with calibrated tools",
          "Record results in the inspection log",
          "Escalate out-of-tolerance findings",
          "Approve run only after sign-off",
        ],
      },
      {
        id: "vendor-scorm-demo",
        title: "Vendor module (SCORM demo)",
        type: "scorm",
        durationMins: 25,
        tags: ["vendor", "scorm"],
        description:
          "Demo SCORM playback via the SCORM XBlock workbench (local preview).",
        scormPreviewUrl: "http://127.0.0.1:8000/scenario/scorm.0/",
      },
    ],
  },
  {
    id: "plant-safety-core",
    org: "Acme Manufacturing",
    title: "Plant Safety Core",
    description:
      "Core safety curriculum for all new hires: PPE, hazards, incident reporting, and emergency response.",
    lessons: [
      {
        id: "ppe-basics",
        title: "PPE: selecting and inspecting gear",
        type: "video",
        durationMins: 9,
        tags: ["safety", "ppe"],
        description: "What to wear, when, and how to check it's still safe.",
        videoUrl: "https://www.youtube.com/watch?v=FbTQzEklqCw",
      },
      {
        id: "incident-reporting",
        title: "Incident reporting: what good looks like",
        type: "procedure",
        durationMins: 10,
        tags: ["safety", "process"],
        description:
          "A repeatable reporting pattern that gets to root cause and prevents repeats.",
        checklist: [
          "Ensure immediate safety (medical / stop work)",
          "Notify supervisor and safety lead",
          "Capture photos/video if allowed",
          "Document timeline and contributing factors",
          "Submit report and corrective actions",
        ],
      },
    ],
  },
];


