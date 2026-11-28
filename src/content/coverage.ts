/**
 * Educational coverage examples for the homepage explorer. They describe
 * common coverage types in general terms. They're not policies, quotes or
 * recommendations, and the page says so.
 */
export type CoverageExample = {
  id: string;
  name: string;
  tagline: string;
  summary: string;
  includes: string[];
  excludes: string[];
  goodFit: string;
};

const CRASH_YOU_CAUSE = "Injuries and damage you cause to others";

export const COVERAGE_EXAMPLES: CoverageExample[] = [
  {
    id: "liability",
    name: "Liability only",
    tagline: "Covers others",
    summary: "Pays for injuries and damage you cause to other people. Most states require at least this.",
    includes: [CRASH_YOU_CAUSE],
    excludes: ["Repairs to your own car", "Theft, weather or animal damage"],
    goodFit: "An older car you could replace yourself.",
  },
  {
    id: "collision",
    name: "Liability + collision",
    tagline: "Adds your car in a crash",
    summary: "Adds repairs to your own car after a collision, whoever's at fault, minus your deductible.",
    includes: [CRASH_YOU_CAUSE, "Repairs to your car after a crash"],
    excludes: ["Theft, weather or animal damage"],
    goodFit: "A car you'd want repaired after an accident.",
  },
  {
    id: "full",
    name: "Liability + collision + comprehensive",
    tagline: "Often called “full coverage”",
    summary: "Adds damage that isn't from a crash: theft, vandalism, hail, flooding, fire and hitting an animal.",
    includes: [CRASH_YOU_CAUSE, "Repairs to your car after a crash", "Theft, weather or animal damage"],
    excludes: [],
    goodFit: "A newer or financed car. Lenders often require it.",
  },
];
