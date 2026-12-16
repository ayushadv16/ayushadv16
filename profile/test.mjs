import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { XMLValidator } from 'fast-xml-parser'
import { summary, percentages, sample } from './metrics.mjs'
import { collect } from './fetch.mjs'
test('calendar includes longest and unfinished streaks', () => {
  const stats = (counts) => summary(counts.map((v) => ['', v]))
  assert.deepEqual(stats([1, 1, 3, 0, 2, 0]), {
    total: 7,
    current: 1,
    end: 4,
    best: 3,
    last: 2,
  })
  assert.equal(stats([1, 0, 0]).current, 0)
  assert.equal(stats([1, 1]).current, 2)
  assert.equal(stats([0, 0]).best, 0)
})
test('rounding and language grouping', () => {
  for (const n of [1, 3, 6, 15, 120]) {
    const rows = percentages(
      Object.fromEntries(Array.from({ length: n }, (_, i) => [i, i + 1])),
    )
    assert.equal(
      rows.reduce((sum, r) => sum + r.value, 0),
      100,
    )
    assert.ok(rows.length <= 6)
  }
  assert.deepEqual(percentages({}), [])
})
test('GraphQL pagination includes all repos and languages', async () => {
  const pageInfo = { hasNextPage: false }
  const more = { hasNextPage: true, endCursor: 'next' }
  const edges = [{ size: 3, node: { name: 'Go' } }]
  const result = await collect(
    'test',
    async (q, v) => {
      if (v.start)
        return {
          user: {
            followers: { totalCount: 0 },
            contributionsCollection: {
              totalCommitContributions: 1,
              totalIssueContributions: 2,
              totalPullRequestContributions: 3,
              contributionCalendar: {
                weeks: [
                  {
                    contributionDays: sample().days.map(
                      ([date, contributionCount]) => ({
                        date,
                        contributionCount,
                      }),
                    ),
                  },
                ],
              },
            },
          },
        }
      if (v.cursor)
        return {
          node: {
            languages: {
              pageInfo,
              edges: [{ size: 4, node: { name: 'PHP' } }],
            },
          },
        }
      return {
        user: {
          repositories: {
            pageInfo: v.after ? pageInfo : more,
            nodes: [
              {
                id: 'repo',
                stargazerCount: 5,
                languages: { pageInfo: v.after ? pageInfo : more, edges },
              },
            ],
          },
        },
      }
    },
    new Date('2026-12-31T23:00Z'),
  )
  assert.deepEqual(result.languages, { Go: 6, PHP: 4 })
  assert.deepEqual(result.stats, {
    Commits: 1,
    PRs: 3,
    Issues: 2,
    Stars: 10,
    Repos: 2,
  })
})
test('self-contained XML, reduced motion, paired themes and accessible links', () => {
  const md = fs.readFileSync('README.md', 'utf8')
  const files = fs
    .readdirSync('profile/cards')
    .filter((f) => f.endsWith('.svg'))
  assert.equal(files.length, 32)
  for (const f of files) {
    const svg = fs.readFileSync('profile/cards/' + f, 'utf8')
    assert.equal(XMLValidator.validate(svg), true, f)
    assert.match(svg, /prefers-reduced-motion:no-preference/)
    assert.match(svg, /data:font\/woff2;base64,/)
    assert.doesNotMatch(svg, /<script|href=|@import/)
    assert.ok(md.includes(f))
  }
  assert.equal(md.match(/alt="[^"]+"/g).length, 16)
  assert.equal(md.match(/<a href=/g).length, 8)
})
