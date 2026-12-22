// Subjects and their topics, and the levels. Both are this tool's own grouping, not a source's.
// Only subjects that hold entries are shown.
export type Topic = { id: string; name: string };
export type Subject = { id: string; name: string; short: string; topics: Topic[] };

export const SUBJECTS: Subject[] = [
  {
    id: "mechanics", name: "Mechanics", short: "Mechanics",
    topics: [
      { id: "motion-along-a-line", name: "Motion along a line" },
      { id: "motion-in-a-plane", name: "Projectiles and circular motion" },
      { id: "forces-and-momentum", name: "Forces and momentum" },
      { id: "common-forces", name: "Friction, springs and drag" },
      { id: "work-and-energy", name: "Work and energy" },
      { id: "collisions", name: "Impulse and collisions" },
      { id: "rotation", name: "Rotation" },
      { id: "elasticity", name: "Stretching and squeezing solids" },
      { id: "fluids", name: "Fluids" },
      { id: "gravitation", name: "Gravitation" },
    ],
  },
  {
    id: "waves", name: "Oscillations and waves", short: "Waves",
    topics: [
      { id: "oscillations", name: "Oscillations" },
      { id: "waves", name: "Waves" },
      { id: "sound", name: "Sound" },
    ],
  },
  {
    id: "relativity", name: "Relativity", short: "Relativity",
    topics: [{ id: "special-relativity", name: "Special relativity" }],
  },
];

export const LEVELS: Record<number, { name: string; text: string }> = {
  1: { name: "Introductory", text: "Needs algebra only." },
  2: { name: "Intermediate", text: "Needs derivatives, vectors or a longer chain of ideas." },
  3: { name: "Advanced", text: "Needs more advanced mathematics." },
  4: { name: "Specialist", text: "Belongs to one specialist field." },
};
