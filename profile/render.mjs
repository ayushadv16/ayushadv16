import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import sharp from 'sharp'
import * as icons from 'simple-icons'
import subset from 'subset-font'
import { createHash } from 'node:crypto'
import { summary, percentages, sample } from './metrics.mjs'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const cfg = JSON.parse(fs.readFileSync('profile/config.json'))
const path = 'profile/data/github.json'
const live = fs.existsSync(path) && JSON.parse(fs.readFileSync(path))
const demo = live?.login !== cfg.username
const data = demo ? sample() : live
const info = summary(data.days)
const font = fs.readFileSync(
  'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff',
)
const { file, crop, background } = cfg.avatar
const photo = sharp('profile/' + file).rotate()
if (crop)
  photo.extract({
    left: crop[0],
    top: crop[1],
    width: crop[2],
    height: crop[3],
  })
const pixels = await photo
  .resize(40, 40)
  .flatten({ background: '#fff' })
  .greyscale()
  .raw()
  .toBuffer()
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const glyphs =
  '0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 1f04040404041f 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191513111111 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 11111115151b11 11110a040a1111 11110a04040404 1f01020408101f 0e11131519110e 040c040404040e 0e11010204081f 1e01010e01011e 02060a121f0202 1f10101e01011e 0e10101e11110e 1f010204080808 0e11110e11110e 0e11110f01010e'.split(
    ' ',
  )
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const loop = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const motion = (delay = 0, type = 'pop') =>
  ` class="anim ${type}" style="animation-delay:${(delay - 12).toFixed(2)}s"`
const css = `text{font:700 20px J,monospace} .anim{transform-box:fill-box;transform-origin:center}
@media(prefers-reduced-motion:no-preference){
.anim{animation:pop 12s infinite both}
.flip{animation-name:flip}.drop{animation-name:drop}.lit{animation-name:lit}.draw{animation-name:draw;transform-origin:top}.blink{animation-name:blink}
@keyframes pop{0%,83%,100%{opacity:0;transform:scale(.3)}3%{transform:scale(1.08)}5%,79%{transform:scale(1);opacity:1}}
@keyframes flip{0%,83%,100%{opacity:0;transform:scaleX(0)}5%,79%{opacity:1;transform:scaleX(1)}}
@keyframes drop{0%,83%,100%{opacity:0;transform:translateY(-24px)}4%,79%{opacity:1;transform:none}}
@keyframes draw{0%,83%,100%{transform:scaleY(0)}4%,79%{transform:scaleY(1)}}
@keyframes lit{0%,83%,100%{opacity:0}3%,79%{opacity:1}4%{filter:brightness(1.9)}10%,80%{filter:brightness(1)}}
@keyframes blink{0%,6%,100%{opacity:0}2%{opacity:1}}}`
const name = cfg.name.toUpperCase()
if (!/^[A-Z0-9 ]{1,8}$/.test(name))
  throw Error('Use 1 to 8 Latin letters or digits')
const cards = []
fs.mkdirSync('profile/cards', { recursive: true })
for (const mode of ['dark', 'light']) {
  const dark = mode === 'dark'
  const [bg, line, ink, sub, ...q] = (
    dark
      ? '140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E'
      : 'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10'
  )
    .split(' ')
    .map((x) => '#' + x)
  const accent = q[4]
  const rect = (x, y, w, h, c, r = 3, a = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"${a}/>`
  const sq = (x, y, w, c, a) => rect(x, y, w, w, c, Math.min(4, w * 0.17), a)
  const t = (x, y, s, z = 22, c = ink, anchor = 'start', a = '') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${z}px" fill="${c}"${a}>${esc(s)}</text>`
  const g = (s, d, type) => `<g${motion(d, type)}>${s}</g>`
  const logo = (label, x, y, size, c = ink) => {
    const icon = Object.values(icons).find(
      (i) => i.slug === label.toLowerCase().replace('.', 'dot'),
    )
    const lines = {
      AWS: 'M2 15Q12 23 22 15M18 14L22 15 21 19M5 12L8 4 11 12M6 10H10M12 5L14 12 16 7 18 12 20 5',
      LinkedIn:
        'M3 9V20H6V9ZM3 4H6V6H3ZM10 9V20H13V14Q13 9 17 13V20H20V13Q20 6 13 10V9Z',
      Email: 'M2 4H22V20H2ZM2 5L12 13 22 5',
      Portfolio: 'M2 7H22V21H2ZM8 7V3H16V7M2 12H22M11 12V14H13V12',
    }
    return (
      `<g transform="translate(${x} ${y}) scale(${size / 24})">` +
      (icon
        ? `<path fill="${c}" d="${icon.path}"/>`
        : `<path fill="none" stroke="${c}" stroke-width="1.7" stroke-linejoin="round" d="${lines[label] || 'M8 5L1 12 8 19M16 5L23 12 16 19'}"/>`) +
      '</g>'
    )
  }
  const title = (s, right = '', w = 1280) =>
    loop(4, (i) =>
      sq(
        36 + (i % 2) * 13,
        33 + Math.floor(i / 2) * 13,
        10,
        q[[4, 2, 3, 4][i]],
        motion(i * 0.12),
      ),
    ) +
    t(76, 55, s, 29) +
    t(w - 36, 53, right, 18, sub, 'end')
  const badge = demo ? 'Sample data' : ''
  async function save(id, w, h, alt, s, url) {
    const letters = [
      ...new Set(
        [...s.matchAll(/<text[^>]*>(.*?)<\/text>/g)]
          .map((m) => m[1])
          .join('')
          .replaceAll('&amp;', '&')
          .replaceAll('&gt;', '>')
          .replaceAll('&lt;', '<')
          .replaceAll('&quot;', '"'),
      ),
    ].join('')
    const embedded = (
      await subset(font, letters, { targetFormat: 'woff2' })
    ).toString('base64')
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>${esc(alt)}</title><style>@font-face{font-family:J;font-weight:700;src:url(data:font/woff2;base64,${embedded}) format('woff2')}${css}</style>${rect(1, 1, w - 2, h - 2, bg, 22, ` stroke="${line}" stroke-width="2"`)}${s}</svg>`
    fs.writeFileSync(`profile/cards/${id}-${mode}.svg`, svg)
    if (dark)
      cards.push({ id, alt, url, pct: w === 1280 ? 100 : w === 630 ? 49 : 23 })
  }
  const shades = (
    dark
      ? '620e16 951720 c8242e ee4243 ff7461 ffa283 ffdabc'
      : '59080c 86090f a91318 d02d32 ed6059 f79989 fac3b9'
  ).split(' ')
  let s = loop(1600, (i) => {
    const x = i % 40,
      y = Math.floor(i / 40)
    const edge = cfg.avatar.outline?.[y]
    const v =
      edge && y < 19 && (x <= edge[0] + 1 || x >= edge[1] - 1 || y < 4)
        ? Math.min(pixels[i], 75)
        : pixels[i]
    const k = Math.min(6, Math.max(0, Math.floor(((v - 35) * 7) / 188)))
    const outline = cfg.avatar.outline
    const outside = outline
      ? x < outline[y][0] || x > outline[y][1]
      : v >= background
    return sq(
      32 + x * 9,
      31 + y * 9,
      7.7,
      outside ? q[0] : '#' + shades[k],
      motion((x + y) * 0.016),
    )
  })
  s +=
    t(438, 64, cfg.fullName.toUpperCase(), 23, ink) +
    t(1234, 64, '@' + cfg.username, 21, sub, 'end')
  const n = name.length * 6 - 1,
    step = Math.min(27, Math.floor(804 / n))
  s += loop(n * 7, (i) => {
    const x = i % n,
      y = Math.floor(i / n),
      letter = glyphs[chars.indexOf(name[Math.floor(x / 6)])]
    const on =
      letter && parseInt(letter.slice(2 * y, 2 * y + 2), 16) & (16 >> x % 6)
    const px = 438 + x * step,
      py = 198 - 3.5 * step + y * step
    const r = (i * 7919 + i * i * 107) % 101
    return (
      sq(px, py, step - 3, q[r < 72 ? 0 : r < 95 ? 1 : 2]) +
      (on
        ? sq(
            px,
            py,
            step - 3,
            dark ? accent : q[3],
            motion(0.5 + (x / n) * 1.5, 'lit'),
          )
        : '')
    )
  })
  s +=
    g(t(438, 340, cfg.role, 32), 0.7) +
    g(t(438, 383, cfg.location, 23, sub), 0.95)
  await save(
    'header',
    1280,
    420,
    `${cfg.fullName} | ${cfg.role} | ${cfg.location}`,
    s,
  )
  s = title('git log --graph', 'ABOUT ME')
  cfg.about.forEach(([message, date], i) => {
    const y = 112 + i * 58,
      d = 0.18 + i * 0.33
    if (i) s += rect(49, y - 66, 4, 58, q[2], 0, motion(d - 0.22, 'draw'))
    s += g(
      sq(43, y - 16, 16, i ? q[3] : accent) +
        t(
          84,
          y,
          createHash('sha1').update(message).digest('hex').slice(0, 7),
          21,
          accent,
        ) +
        t(205, y, message, 23) +
        t(1240, y, date, 20, sub, 'end') +
        (i ? '' : t(1090, y, '(HEAD -> main)', 19, accent, 'end')),
      d,
    )
  })
  await save(
    'about',
    1280,
    102 + cfg.about.length * 58,
    cfg.about.map((a) => a[0]).join(' · '),
    s,
  )
  s = title('Tech stack', 'TOOLS & FRAMEWORKS')
  cfg.stack.forEach((tool, i) => {
    const x = 36 + (i % 8) * 153,
      y = 88 + Math.floor(i / 8) * 152
    s += g(
      rect(x, y, 137, 137, q[0], 14) +
        logo(tool, x + 44, y + 24, 49, i % 3 === 0 ? accent : ink) +
        t(
          x + 68.5,
          y + 111,
          tool,
          Math.min(19, 197 / tool.length),
          ink,
          'middle',
        ),
      0.1 + i * 0.098,
      'flip',
    )
  })
  await save(
    'stack',
    1280,
    108 + Math.ceil(cfg.stack.length / 8) * 152,
    cfg.stack.join(', '),
    s,
  )

  s = title('GitHub stats', badge, 630)
  const peak = Math.max(1, ...Object.values(data.stats))
  Object.entries(data.stats).forEach(([label, v], i) => {
    const x = 74 + i * 120,
      h = v
        ? Math.max(1, Math.round((11 * Math.log1p(v)) / Math.log1p(peak)))
        : 0
    s += loop(h, (j) =>
      rect(
        x - 34,
        300 - j * 17,
        68,
        13,
        q[2 + Math.floor((2 * (j + 1)) / h)],
        3,
        motion(0.1 + i * 0.12 + j * 0.1, 'drop'),
      ),
    )
    s +=
      g(
        t(x, 302 - h * 17, v.toLocaleString('en-US'), 24, ink, 'middle'),
        0.25 + i * 0.12 + h * 0.1,
      ) + t(x, 349, label, 20, sub, 'middle')
  })
  s += t(315, 390, '365 days  /  Stars & repos: all time', 17, sub, 'middle')
  await save(
    'stats',
    630,
    422,
    [badge, ...Object.entries(data.stats).map((a) => a.join(' '))].join(' '),
    s,
  )
  const colors = dark
    ? ['#ff595e', '#ffae8a', '#be2837', '#ffdee0', '#873751', '#a98f8b']
    : ['#c91520', '#fc8768', '#81132a', '#faa9b7', '#aa5476', '#82625e']
  const rows = percentages(data.languages)
  s = title('Languages', badge, 630)
  let k = 0
  rows.forEach(({ name, value }, i) => {
    s += loop(value, () => {
      const j = k++
      return sq(
        36 + (j % 10) * 28,
        106 + Math.floor(j / 10) * 28,
        24,
        colors[i],
        motion(0.1 + j * 0.016),
      )
    })
    const y = 246 + (i - (rows.length - 1) / 2) * 45
    s += g(
      sq(346, y - 14, 16, colors[i]) +
        t(375, y, name, Math.min(20, 253 / name.length)) +
        t(596, y, value + '%', 20, sub, 'end'),
      0.15 + i * 0.19,
    )
  })
  if (!k) s += t(315, 217, 'No language bytes reported', 22, sub, 'middle')
  await save(
    'languages',
    630,
    422,
    badge +
      ' Languages by bytes ' +
      rows.map((r) => r.name + ' ' + r.value + '%').join(', '),
    s,
  )
  const days = data.days,
    offset = new Date(days[0][0]).getUTCDay()
  const date = (i) =>
    new Date(days[i][0]).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    })
  const range = (i, n) => (n ? date(i - n + 1) + ' - ' + date(i) : 'No streak')
  s = title('Contribution streak', badge || days[0][0] + ' / ' + days.at(-1)[0])
  const max = Math.max(...days.map((a) => a[1]), 1)
  let monthX = -100
  days.forEach(([day, count], i) => {
    const x = 36 + Math.floor((offset + i) / 7) * 16,
      y = 129 + ((offset + i) % 7) * 16
    if (day.endsWith('-01') && x - monthX > 50 && x < 855) {
      s += t(x, 111, date(i).slice(0, 3), 17, sub)
      monthX = x
    }
    s += sq(
      x,
      y,
      13,
      q[Math.ceil(4 * Math.sqrt(count / max))],
      motion(i * 0.002),
    )
    if (i <= info.last && i > info.last - info.best)
      s += sq(
        x,
        y,
        13,
        dark ? '#ffe1ce' : '#5c0923',
        motion(0.9 + (1.05 * (i - info.last + info.best)) / info.best, 'lit'),
      )
  })
  s +=
    t(36, 282, days[0][0] + '  /  ' + days.at(-1)[0], 18, sub) +
    t(650, 282, 'Less', 17, sub) +
    loop(5, (i) => sq(704 + i * 19, 268, 15, q[i])) +
    t(807, 282, 'More', 17, sub)
  ;[
    ['Contributions', info.total, 'Last 365 days'],
    ['Current', info.current, range(info.end, info.current)],
    ['Longest', info.best, range(info.last, info.best)],
  ].forEach(([label, v, period], i) => {
    const y = 96 + i * 80
    s += g(
      t(932, y, label, 20, sub) +
        t(1240, y, v + (i ? ' d' : ''), 25, i === 2 ? accent : ink, 'end') +
        t(932, y + 27, period, 17, sub),
      0.2 + i * 0.42,
    )
  })
  await save(
    'streak',
    1280,
    326,
    `${badge} ${info.total} contributions, current ${info.current} days, longest ${info.best} days`,
    s,
  )
  await save(
    'projects',
    1280,
    88,
    'Selected projects',
    title('Selected projects', 'PUBLIC REPOSITORIES'),
  )
  for (const [i, p] of cfg.projects.entries()) {
    const lines = ['']
    for (const word of p.description.split(' ')) {
      if (lines.at(-1).length + word.length > 41) lines.push(word)
      else lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim()
    }
    s =
      g(
        logo('GitHub', 32, 32, 32, accent) +
          t(80, 58, p.name, Math.min(28, 795 / p.name.length)),
        0.12,
      ) +
      g(
        `<path d="M568 62l26-26m-23 0h23v23" stroke="${accent}" stroke-width="4" fill="none"/>`,
        0.38,
      )
    lines.forEach(
      (l, j) => (s += g(t(34, 111 + j * 31, l, 22, sub), 0.32 + j * 0.16)),
    )
    const y = 201 + Math.max(0, lines.length - 2) * 31
    s += g(
      `<circle cx="43" cy="${y - 7}" r="8" fill="${
        colors[
          Math.max(
            0,
            rows.findIndex((a) => a.name === p.language),
          )
        ]
      }"/>` + t(63, y, p.language, 19),
      0.65,
    )
    let x = 596
    for (const tag of [...p.tags].reverse()) {
      const w = 26 + tag.length * 11
      x -= w
      s += g(
        rect(x, y - 25, w, 36, q[0], 8) +
          t(x + w / 2, y, tag, 18, accent, 'middle'),
        0.85 + x * 0.001,
      )
      x -= 9
    }
    await save(
      'repo' + i,
      630,
      y + 40,
      p.name + ' · ' + p.description,
      s,
      p.url,
    )
  }
  for (const [i, [label, url]] of Object.entries(cfg.links).entries()) {
    if (!/^(https:\/\/|mailto:)/.test(url)) throw Error('Invalid social link')
    const x = 147 - (label.length * 14 + 51) / 2
    await save(
      'link' + i,
      294,
      88,
      label,
      g(logo(label, x, 27, 34, accent), 0.1 + i * 0.17, 'flip') +
        g(t(x + 50, 53, label, 24), 0.3 + i * 0.17),
      url,
    )
  }
  s =
    t(35, 60, '$', 24, accent) +
    t(68, 60, 'git push origin main', 24) +
    g(t(1240, 60, 'Everything up-to-date', 22, accent, 'end'), 1.86)
  s += loop(
    64,
    (i) =>
      sq(35 + i * 19, 89, 15, q[0]) +
      sq(
        35 + i * 19,
        89,
        15,
        q[3 + (i % 7 === 0 ? 1 : 0)],
        motion(0.15 + i * 0.025),
      ),
  )
  await save(
    'footer',
    1280,
    140,
    'git push origin main · Everything up-to-date',
    s,
  )
}
let readme = '',
  preview = ''
for (let i = 0; i < cards.length; ) {
  const width = cards[i].pct
  const group = cards.slice(i, i + Math.floor(100 / width))
  const wrap = (c, body) =>
    c.url ? `<a href="${esc(c.url)}">${body}</a>` : body
  readme +=
    '<p align="center">\n' +
    group
      .map((c) =>
        wrap(
          c,
          `<picture><source media="(prefers-color-scheme: dark)" srcset="./profile/cards/${c.id}-dark.svg"><img width="${width}%" alt="${esc(c.alt)}" src="./profile/cards/${c.id}-light.svg"></picture>`,
        ),
      )
      .join('\n') +
    '\n</p>\n\n'
  preview +=
    '<section>' +
    group
      .map((c) =>
        wrap(
          c,
          ['dark', 'light']
            .map((m) => {
              const svg = fs.readFileSync(`profile/cards/${c.id}-${m}.svg`)
              return `<img class="${m}" alt="${esc(c.alt)}" src="data:image/svg+xml;base64,${svg.toString('base64')}">`
            })
            .join(''),
        ),
      )
      .map((body) => `<div style="width:${width}%">${body}</div>`)
      .join('') +
    '</section>'
  i += group.length
}
fs.writeFileSync('README.md', readme)
fs.writeFileSync(
  'preview.html',
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(cfg.fullName)} · Profile preview</title>
<style>body{margin:0;font:15px system-ui;color:#eee;background:#0d1117}main,nav{max-width:896px;margin:auto;padding:16px}main{border:1px solid #7776;border-radius:10px;padding:clamp(6px,3vw,32px)}nav,section{display:flex;align-items:center;justify-content:center;gap:1%;margin-bottom:12px}nav{justify-content:space-between;margin-bottom:0}img{display:block;width:100%}.light,body:has(input:checked) .dark{display:none}body:has(input:checked){background:white;color:#24292f}body:has(input:checked) .light{display:block}label{cursor:pointer;padding:9px;border:1px solid #8888;border-radius:10px}input{accent-color:#e1141a}</style>
<nav><b>${esc(cfg.username)} / README.md</b><label><input type="checkbox"> Light mode</label></nav><main>${preview}</main></html>`,
)
console.log(
  'Rendered',
  cards.length * 2,
  'SVGs and preview.html',
  demo ? '(Sample data)' : '(GitHub)',
)
