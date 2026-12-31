export interface Profile {
  handle: string;
  name: string;
  title: string;
  headline: string;
  summary: string;
  email: string;
  resume: string;
  links: { label: string; url: string }[];
  nameplate: { facts: [string, string][]; results: [string, string][] };
}

export function yearsSince(start: string, now: Date): number {
  const from = new Date(start);
  const years = now.getUTCFullYear() - from.getUTCFullYear();
  const anniversary = new Date(from);
  anniversary.setUTCFullYear(now.getUTCFullYear());
  return now < anniversary ? years - 1 : years;
}

const years = yearsSince("2018-12-10", new Date());

export const profile: Profile = {
  handle: "dnitros.dev",
  name: "Digvijay Singh",
  title: "Digvijay Singh, DevOps Engineer",
  headline: "I used to build backend services. Now I run the platforms they run on.",
  summary: `DevOps engineer with ${years} years in software, now at Equal Experts. I work with Kubernetes, Terraform, Helm and CI/CD on GCP and AWS.`,
  email: "digvijay@dnitros.dev",
  resume: "https://resume.dnitros.dev",
  links: [
    { label: "GitHub", url: "https://github.com/dnitros" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/dnitros/" },
  ],
  nameplate: {
    facts: [
      ["Role", "DevOps Engineer"],
      ["At", "Equal Experts"],
      ["Based in", "New Delhi"],
      ["Experience", `${years} years`],
      ["Clouds", "GCP, AWS"],
    ],
    results: [
      ["Deploy time", "weeks to 3–5 min"],
      ["API response times", "cut by 80–85%"],
      ["Data validation time", "cut by 70%"],
    ],
  },
};
