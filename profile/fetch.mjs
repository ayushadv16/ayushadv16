import { readFileSync, mkdirSync, writeFileSync, renameSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const config = JSON.parse(readFileSync(new URL('config.json', import.meta.url)))

export async function collect(login, query, now = new Date()) {
  const end = now.toISOString().slice(0, 10)
  const start = new Date(Date.parse(end) - 364 * 86400000).toISOString()
  const { user } = await query(
    `query($login:String!,$start:DateTime!,$end:DateTime!){
    user(login:$login){followers{totalCount}
      contributionsCollection(from:$start,to:$end){
        totalCommitContributions totalPullRequestContributions totalIssueContributions
        contributionCalendar{weeks{contributionDays{date contributionCount}}}
      }
    }
  }`,
    { login, start, end: now.toISOString() },
  )
  const c = user.contributionsCollection
  const days = c.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .filter((d) => d.date >= start.slice(0, 10) && d.date <= end)
    .map((d) => [d.date, d.contributionCount])
  if (days.length !== 365)
    throw Error('Incomplete calendar. Keeping previous cards.')
  const languages = new Map()
  let stars = 0,
    repos = 0,
    after = null
  const fields = 'pageInfo{hasNextPage endCursor} edges{size node{name}}'
  do {
    const result = await query(
      `query($login:String!,$after:String){
      user(login:$login){repositories(first:50,after:$after,ownerAffiliations:[OWNER],privacy:PUBLIC,isFork:false,orderBy:{field:NAME,direction:ASC}){
        pageInfo{hasNextPage endCursor}
        nodes{id stargazerCount languages(first:50){${fields}}}
      }}
    }`,
      { login, after },
    )
    const batch = result.user.repositories
    for (const repo of batch.nodes) {
      repos++
      stars += repo.stargazerCount
      let page = repo.languages
      for (;;) {
        for (const { size, node } of page.edges)
          languages.set(node.name, (languages.get(node.name) || 0) + size)
        if (!page.pageInfo.hasNextPage) break
        const next = await query(
          `query($id:ID!,$cursor:String!){
          node(id:$id){... on Repository{languages(first:50,after:$cursor){${fields}}}}
        }`,
          { id: repo.id, cursor: page.pageInfo.endCursor },
        )
        page = next.node.languages
      }
    }
    after = batch.pageInfo.hasNextPage ? batch.pageInfo.endCursor : null
  } while (after)
  return {
    login,
    followers: user.followers.totalCount,
    days,
    languages: Object.fromEntries(languages),
    stats: {
      Commits: c.totalCommitContributions,
      PRs: c.totalPullRequestContributions,
      Issues: c.totalIssueContributions,
      Stars: stars,
      Repos: repos,
    },
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const token = process.env.GITHUB_TOKEN
  if (!token)
    console.log(
      'No GITHUB_TOKEN. Skipping fetch and keeping any existing local data.',
    )
  else {
    const data = await collect(config.username, async (query, variables) => {
      const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(45000),
      })
      if (!response.ok) throw Error('GitHub HTTP ' + response.status)
      const result = await response.json()
      if (result.errors?.length)
        throw Error(result.errors.map((e) => e.message).join(', '))
      return result.data
    })
    const dir = new URL('data/', import.meta.url)
    mkdirSync(dir, { recursive: true })
    writeFileSync(new URL('github.tmp', dir), JSON.stringify(data))
    renameSync(new URL('github.tmp', dir), new URL('github.json', dir))
  }
}
