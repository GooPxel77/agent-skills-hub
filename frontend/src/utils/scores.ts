export function getScoreColor(score: number): string {
  if (score >= 90) return "text-[var(--ps-neon-green)]";
  if (score >= 70) return "text-[var(--ps-neon-purple)]";
  return "text-[var(--ps-text-muted)]";
}

export function getTier(score: number): string {
  if (score >= 80) return "S";
  if (score >= 65) return "A";
  if (score >= 50) return "B";
  if (score >= 35) return "C";
  return "D";
}
