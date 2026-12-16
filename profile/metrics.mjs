// Calendar dates are UTC. Allow today to be unfinished.
export function summary(days) {
  let total = 0,
    run = 0,
    best = 0,
    last = -1
  days.forEach(([, count], i) => {
    total += count
    run = count ? run + 1 : 0
    if (run > best) {
      best = run
      last = i
    }
  })
  const end = days.length - 1 - (days.at(-1)?.[1] === 0 ? 1 : 0)
  let current = 0
  while (days[end - current]?.[1]) current++
  return { total, current, end, best, last }
}
// Largest-remainder rounding preserves a total of exactly 100 tiles.
export function percentages(bytes) {
  const entries = Object.entries(bytes)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
  const total = entries.reduce((s, a) => s + a[1], 0)
  if (!total) return []
  if (entries.length > 6)
    entries.push(['Other', entries.splice(5).reduce((s, a) => s + a[1], 0)])
  const rows = entries.map(([name, v]) => ({
    name,
    value: Math.floor((v * 100) / total),
    frac: (v * 100) % total,
  }))
  let left = 100 - rows.reduce((s, a) => s + a.value, 0)
  for (const row of [...rows].sort((a, b) => b.frac - a.frac).slice(0, left))
    row.value++
  return rows.filter((r) => r.value)
}
export function sample() {
  return {
    stats: { Commits: 746, PRs: 48, Issues: 26, Stars: 113, Repos: 32 },
    languages: {
      Python: 38,
      TypeScript: 25,
      JavaScript: 18,
      HTML: 9,
      CSS: 6,
      Shell: 4,
    },
    days: Array.from({ length: 365 }, (_, i) => [
      new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
      (i >= 193 && i < 220) || i > 358
        ? 3
        : i === 192 || i === 220 || i === 358 || Math.sin(i * 43.738) < -0.35
          ? 0
          : 1 + ((i * 17 + i * i) % 11),
    ]),
  }
}
