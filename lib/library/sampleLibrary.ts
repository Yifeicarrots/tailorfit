import type { ExperienceLibrary } from "@/lib/types";

// Fictional person (Maya Okafor) and made-up employers, for demos and browser
// checks. Never replace with a real resume.
export const sampleLibrary: ExperienceLibrary = [
  {
    id: "sample-library-assistant",
    type: "experience",
    title: "Program Assistant",
    organization: "Brightwater Community Library",
    startDate: "2024-06",
    endDate: null,
    bullets: [
      {
        id: "sample-lib-1",
        text: "Tracked attendance for weekend reading programs",
      },
      {
        id: "sample-lib-2",
        text: "Made a spreadsheet showing which programs were most popular",
      },
      {
        id: "sample-lib-3",
        text: "Helped 40 families sign up for library cards",
      },
    ],
  },
  {
    id: "sample-cafe-shift-lead",
    type: "experience",
    title: "Shift Lead",
    organization: "Copper Kettle Café",
    startDate: "2022-09",
    endDate: "2024-05",
    bullets: [
      {
        id: "sample-cafe-1",
        text: "Trained 6 new baristas on opening and closing duties",
      },
      {
        id: "sample-cafe-2",
        text: "Counted weekly inventory and placed supply orders",
      },
      {
        id: "sample-cafe-3",
        text: "Handled customer complaints during busy weekend shifts",
      },
    ],
  },
  {
    id: "sample-tutor",
    type: "experience",
    title: "Math Tutor",
    organization: "Harborview College Learning Center",
    startDate: "2023-01",
    endDate: "2023-12",
    bullets: [
      {
        id: "sample-tutor-1",
        text: "Tutored first-year students in statistics and algebra",
      },
      {
        id: "sample-tutor-2",
        text: "Wrote practice worksheets for exam review sessions",
      },
    ],
  },
  {
    id: "sample-bus-delays",
    type: "project",
    title: "Bus Delay Explorer (class project)",
    startDate: "2025-01",
    endDate: "2025-04",
    bullets: [
      {
        id: "sample-bus-1",
        text: "Cleaned a public bus arrival dataset in Python",
      },
      {
        id: "sample-bus-2",
        text: "Made charts of which routes were late most often",
      },
    ],
  },
  {
    id: "sample-recipe-site",
    type: "project",
    title: "Family Recipe Website",
    startDate: "2024-07",
    endDate: "2024-09",
    bullets: [
      {
        id: "sample-recipe-1",
        text: "Built a small website with HTML and CSS to share family recipes",
      },
      {
        id: "sample-recipe-2",
        text: "Added a search box that filters recipes by ingredient",
      },
    ],
  },
];
