/** Edit this list before your first draw. Pins are optional but recommended. */
export const participants = [
  { name: "Martina Anwar" }, { name: "Martina Mikhail" },
  { name: "Marise Romany" }, { name: "Mariam Osama" },
  { name: "Mirna Osama" }, { name: "Demiana Ayman" },
  { name: "Madona Ashraf" }, { name: "Nancy Maged" },
] as const;
export type ParticipantName = (typeof participants)[number]["name"];
export const participantNames = participants.map((person) => person.name);
export function findParticipant(name: string) { return participants.find((person) => person.name === name); }
