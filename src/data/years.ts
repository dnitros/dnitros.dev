export const careerStart = "2018-12-10";

export function yearsSince(start: string, now: Date): number {
  const from = new Date(start);
  const years = now.getUTCFullYear() - from.getUTCFullYear();
  const anniversary = new Date(from);
  anniversary.setUTCFullYear(now.getUTCFullYear());
  return now < anniversary ? years - 1 : years;
}
