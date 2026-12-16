# Ayush Patil · GitHub profile

Open preview.html in a browser and toggle Light mode. This file is self-contained. GitHub uses README.md and profile/cards instead.

## Publish

1. Clone https://github.com/ayushadv16/ayushadv16.git if you do not already have it locally. Pull any updates first. Back up your existing README outside the clone.
2. Copy this folder's contents into the root of the clone, including .github and .gitignore. Keep the clone's .git directory. Review the public email, project blurbs, photo and role in profile/config.json.
3. In the clone, run the following commands.

```sh
git add README.md SETUP.md FONT-LICENSE.txt .github/workflows/profile-cards.yml .gitignore profile package.json package-lock.json
git diff --cached --stat
git commit -m "Build animated profile cards"
git push origin main
```

Open the [Profile cards workflow](https://github.com/ayushadv16/ayushadv16/actions/workflows/profile-cards.yml). The first successful run replaces sample cards. The workflow also runs daily at 03:17 UTC (08:47 IST) and supports manual runs. Enable Actions if disabled. Branch protection or a policy restricting write access may prevent the bot from pushing.

## Local editing

Use Node 22 or newer. Pull before editing. Change text, links, dates, tools and projects in profile/config.json. Keep four projects and four links. To use Instagram, replace the Portfolio key with Instagram and its value with your public Instagram URL. Replace profile/avatar.jpg for a new portrait, remove the outline and crop keys for automatic center cropping, or provide a crop as [left, top, width, height] in pixels. The existing outline describes the left and right columns in each of 40 rows for this particular photo.

```sh
npm ci
npm run fetch
npm run render
npm test
npm run preview
```

Open http://127.0.0.1:4173/ while the last command runs. Restart it after rendering. Fetch skips without GITHUB_TOKEN. With no local cache, rendering produces labeled demo figures. For a live local preview set GITHUB_TOKEN in your shell with access only to public data. Never commit tokens or profile/data. You can also just push config changes and let Actions render.

## Reading the cards

Commits, pull requests and issues use GitHub contribution counts for 365 UTC dates through today. Streaks use the same window, allowing an unfinished today. Stars, repository count and language bytes cover owned public repositories excluding forks. The six largest language categories include an Other group when needed. Rounding allocates exactly 100 squares when any bytes exist. Followers are fetched but not displayed. Data visibility depends on the token. Bot updates are committed only when generated files change.

The about section uses illustrative SHA-1 hashes of the messages, not repository commit IDs. JetBrains Mono is embedded in subsets under the included SIL Open Font License. Brand marks come from Simple Icons or custom line drawings and belong to their respective owners.
