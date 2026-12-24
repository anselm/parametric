# parametric

Project-specific orientation only. House policy (devlog, git, UX, writing, deploy) comes from
the harness and is not repeated here. In a cloud session the harness is not present unless the
environment's setup script installs it (github.com/anselm/house-skills, `cloud-setup.sh`).

## What this is

One repository for Anselm's parametric life-form studies: fish, flowers, fruit, insects,
nudibranchs, siphonophores. Each is a Three.js rig in which real species are points in one
parameter space. They were six repositories and six threads until 24 December 2026; they are
one here so that one room can hold the family, compare the rigs, and think about what they
share. Read `devlog/20261224-one-repository.md` first: it has Anselm's words, what was done,
and what he wants thought about next.

## Working rules

- Commit on `main` and push `main` after committing; no branches, no pull requests. **A push
  is a publish**: the workflow builds every study and uploads to Cloudflare Pages
  (https://parametric-ab1.pages.dev). That was the manager's plan and Anselm said
  "lets largely follow your plan" (2026-12-24). A study that does not build breaks the
  publish for all of them, so run `node bin/build-site.mjs` before pushing a change to a build.
- **Look at what you draw.** A rig that compiles can still render black or wrong. Each newer
  study has `scripts/render.mjs`, which drives a headless Chromium and screenshots every
  species; `scripts/smoke.mjs` builds every species without a browser. On canada1 the render
  uses the GPU (`--use-angle=vulkan`). In a cloud session there is no GPU: install a browser
  with `npx playwright install chromium` and render through SwiftShader
  (`--use-angle=swiftshader --enable-unsafe-swiftshader`); it is slower and bloom and
  transparency can differ from a real GPU, so say which renderer a screenshot came from.
- Durable thinking goes in dated `devlog/` entries at the root when it spans studies, and in
  the study's own `devlog/` when it does not. Never invent a species, a measurement or a
  source; the July research notes say where their numbers came from, keep that habit.
- The six original repositories (`anselm/parametric-*`) and their exe.dev VMs are **not to be
  changed** (Anselm: older blog posts reference them). Each study's `deploy/` folder here
  describes that old VM and is kept only as history: do not deploy from it.
- A new life form is a new top-level folder with a `package.json` that has a `build` script;
  the site build and the index page pick it up with no other change.
- The manager session on canada1 set this repository up and does not do the work in it.
  Thinking about the rigs belongs in this room.

## Where things are

- Repo: `anselm/parametric` (public). Clone on canada1 at `~/projects/2026/parametric`.
- Room: tmux `parametric` on canada1, opened 2026-12-24 (`bin/spawn parametric` in the harness). The
  repository is also fit for a Claude cloud environment; none exists yet.
- `bin/build-site.mjs`: builds every study into `out/<study>/` and writes `out/index.html`.
- `.github/workflows/publish.yml`: runs that on a push and uploads to the Pages project
  `parametric`. The Cloudflare token is the repository secret `CLOUDFLARE_API_TOKEN`.
- `devlog/`: the notes that span studies, including the July topic menu
  (`20260711-parametric-topics-to-explore.md`) and the note on geometry beyond a single hull.
- On canada1 only, not in git: `~/projects/2026/parametric-legacy/insects/scan/` holds the
  downloaded insect reference models (88 MB), which the insects `.gitignore` keeps out of
  the repository; only the credited CC-BY honeybee model is committed.

## Project-specific facts

- The studies do not share code yet. Each has its own `package.json`, lockfile and copy of the
  build script; fish, flowers and fruit use a fixed `app.js`, the later three a content-hashed
  name. Whether to share a core is an open question for this room, not a decision.
- `insects/` was committed mid-work on 2026-09-16 ("work in progress on rig, body and species
  params"); on 2026-12-24 its mosquito rendered as a few spheres and rods. Treat it as
  unfinished.
- `marine.exe.xyz` serves a second copy of the fish rig; its repository is not recorded.
