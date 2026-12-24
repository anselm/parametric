#!/usr/bin/env node
// Build every study into one static site: out/<study>/ from each folder's own `npm run build`,
// and out/index.html listing them. A study is any top-level folder with a package.json that has
// a build script, so a new one needs no change here. Run: node bin/build-site.mjs [out]
// The workflow in .github/workflows/publish.yml runs this and uploads out/ to Cloudflare Pages.
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'out'))
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

const studies = []
for (const name of fs.readdirSync(ROOT).sort()) {
  const dir = path.join(ROOT, name)
  const pkgFile = path.join(dir, 'package.json')
  if (name.startsWith('.') || !fs.existsSync(pkgFile)) continue
  const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'))
  if (!pkg.scripts?.build) continue
  console.log(`== ${name}`)
  if (!fs.existsSync(path.join(dir, 'node_modules'))) execSync('npm ci --no-audit --no-fund', { cwd: dir, stdio: 'inherit' })
  execSync('npm run build', { cwd: dir, stdio: 'inherit' })
  fs.cpSync(path.join(dir, 'dist'), path.join(OUT, name), { recursive: true })
  // The page's own title says what it is; a picture comes from the study's rendered examples.
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1]?.trim() || name
  const ex = path.join(dir, 'examples')
  const pics = fs.existsSync(ex) ? fs.readdirSync(ex).filter((f) => f.endsWith('.png')).sort() : []
  const cover = ['contact-sheet.png', 'contact.png', 'hero.png'].find((f) => pics.includes(f)) || pics[0]
  if (cover) fs.copyFileSync(path.join(ex, cover), path.join(OUT, name, 'cover.png'))
  studies.push({ name, title, description: pkg.description || '', cover: Boolean(cover) })
}

const cards = studies.map((s) => `
    <a class="card" href="./${esc(s.name)}/">
      ${s.cover ? `<img src="./${esc(s.name)}/cover.png" alt="Renders from the ${esc(s.name)} study" loading="lazy" />` : ''}
      <h2>${esc(s.title)}</h2>
      ${s.description ? `<p>${esc(s.description)}</p>` : ''}
    </a>`).join('')

fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>parametric</title>
<style>
  :root { color-scheme: light dark; --fg: #15202b; --bg: #f6f7f8; --line: #0002; --mute: #5b6770; }
  @media (prefers-color-scheme: dark) { :root { --fg: #e6ecef; --bg: #0c1116; --line: #fff2; --mute: #93a1ab; } }
  body { margin: 0; padding: 2.5rem 1rem 4rem; background: var(--bg); color: var(--fg); font: 16px/1.5 system-ui, sans-serif; }
  main { max-width: 68rem; margin: 0 auto; }
  h1 { font-size: 1.6rem; font-weight: 600; margin: 0 0 .3rem; }
  .lede { color: var(--mute); max-width: 44rem; margin: 0 0 2rem; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(19rem, 1fr)); gap: 1.25rem; }
  .card { display: block; color: inherit; text-decoration: none; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
  .card:hover { border-color: var(--fg); }
  .card img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; background: #000; }
  .card h2 { font-size: 1rem; font-weight: 600; margin: .8rem .9rem .2rem; }
  .card p { font-size: .9rem; color: var(--mute); margin: 0 .9rem .9rem; }
  .src { margin-top: 2.5rem; font-size: .9rem; color: var(--mute); }
  .src a { color: inherit; }
</style>
</head>
<body>
<main>
  <h1>parametric</h1>
  <p class="lede">Studies in drawing living things from parameters: one procedural rig for each kind, with real species as points in its parameter space.</p>
  <div class="grid">${cards}
  </div>
  <p class="src">Source: <a href="https://github.com/anselm/parametric">github.com/anselm/parametric</a></p>
</main>
</body>
</html>
`)
console.log(`built ${studies.length} studies into ${OUT}: ${studies.map((s) => s.name).join(', ')}`)
