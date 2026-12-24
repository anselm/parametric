# Parametric topics to explore — 2026-07-11

Context: `fish/`, `flowers/`, and `fruit/` are done and deployed to exe.dev. The
formula that worked: **one procedural rig, no imported meshes, spanning many real
species as points in a single parameter space — accurate where it's cheap to be,
beautiful, real-time, and shareable (genome-in-URL).** This entry picks the next one.

This session also moved the workflow to the Ubuntu box (32 cores, 30 GB RAM, a real
GPU at `/dev/dri`) so sessions can run long without a laptop open. Verified the
render-and-verify loop works headlessly here: Playwright's Chromium renders WebGL2 and
screenshots to PNG (blue-canvas smoke test passed), `gh` is authed, deploy scripts are
in each repo. So the autonomous iterate → screenshot → commit → push → deploy loop is
intact on this machine.

## The candidates

Scored on three axes: **Parametric** (does the subject *want* to be a parameter space,
or are we forcing it?), **Beauty** (ceiling of visual payoff), **Achievable** (can we get
something real in a session, not a multi-week rig?).

### 1. Radiolaria & diatoms — Haeckel's microplankton ★ recommended
*Silica-skeletoned single-celled plankton. Haeckel's* Kunstformen der Natur *plates
1/11/21/31 are these.*
- **Parametric: exceptional.** These forms *are* geometry. A radiolarian is a
  point-symmetry group (icosahedral / tetrahedral / dihedral / spiral) × concentric
  lattice shells (1–3) × radial spines × a pore tessellation on each shell. Diatoms are
  a boundary symmetry (centric radial vs pennate bilateral) × frustule outline × areolae
  (pore) lattice × raphe. This is the *purest* "one parameter space → hundreds of real
  species" of the whole list — closer to the fish thesis than the fish were.
- **Beauty: high.** Glassy translucent silica: thin-film iridescence, subsurface glow,
  a dark-water/backlit key light. Rendering glass is *easier* than soft flesh — no
  deformation, and refraction/fresnel do the heavy lifting.
- **Achievable: high.** The hard part is a good geometry generator (symmetry group →
  vertices on a shell → geodesic pore lattice → spines), which is tractable and mostly
  math we can verify headlessly. Less shader risk than translucent soft bodies.
- Satisfies **two** of the user's bullets at once (plankton **and** Haeckel).

### 2. Nudibranchs
*Sea slugs — the color champions of the ocean.*
- **Parametric: good.** Body (dorid disc vs aeolid tapered) × cerata/gill arrangement ×
  rhinophore shape × the huge color/pattern space. The fish project's chromatophore-layer
  and reaction-diffusion pattern code would partly carry over — real reuse.
- **Beauty: highest on the list.** The visceral crowd-pleaser.
- **Achievable: medium.** Soft deformable bodies, dozens of cerata as separate
  projections, branchial plumes, and a genuinely "glistening wet" BRDF are all harder to
  nail quickly than glass. Higher payoff, higher risk.

### 3. Fungi & mushrooms
- **Parametric: good.** Cap form (convex/campanulate/infundibuliform) × hymenophore
  type (gills / pores / teeth / folds / gasteroid) × stem × veil/ring/volva × surface.
- **Beauty: high** up close, and **static** — no locomotion to animate, so the whole
  budget goes to form + material. The *safe, high-completion* pick.
- **Achievable: high.** Surfaces of revolution + a gill/pore generator. Growth animation
  is an easy bonus.

### 4. Siphonophores & colonial organisms
- **Parametric: good and conceptually gorgeous** — a colony *is* a repeated chain of
  specialized zooid modules (nectophores, bracts, gastrozooids, tentilla). Very "point
  in a space of body plans."
- **Beauty: very high** (blackwater, transparent, bioluminescent).
- **Achievable: low–medium.** Transparency sorting + colonial assembly + pulsing
  jet-propulsion swim is the hardest to make *look right* fast. High ceiling, high risk.

### 5. Dinoflagellates
- **Beauty: high** (bioluminescence + subsurface scattering is a lighting showcase).
- **Parametric: narrower.** Less morphological span than the others — better as a
  *rendering* demo than a *variety* demo. Could be a lighting module inside another pick.

### 6. Arthropods / crabs / hard-shelled invertebrates
- **Parametric: high**, but **Achievable: low** for a session. Needs a physics engine,
  IK legs, and gait strategies — that's the fish's locomotion problem again but harder.
  A multi-session project. **Defer**, but it's the natural "big one" later.

## Recommendation

**Radiolaria & diatoms (Haeckel's microplankton).** It's the sharpest fit for the word
*parametric* — the organisms are literally symmetry groups and lattices, so the
parameter space isn't imposed, it's discovered. Glass renders beautifully and cheaply,
the geometry is verifiable headlessly (symmetry + Euler characteristic + no-NaN checks),
and it quietly covers two of the listed interests. Highest ratio of
beauty-and-rigor to session-risk.

Runner-up if we want maximum visceral wow and don't mind more risk: **nudibranchs**
(and the fish chromatophore/RD code gives us a head start). **Fungi** is the safe pick
if we want a guaranteed polished finish.

## DECISION: Siphonophores ✅ (picked 2026-07-11)

Went with the highest-ceiling option. The parametric decomposition is genuinely elegant:
a siphonophore is **an ordered chain along a central stem**, built from repeated
specialized zooid modules:
- **pneumatophore** (apical gas float) — present in cystonects/physonects, absent in calycophores
- **nectosome** — a column of **nectophores** (medusa-like swimming bells) that pulse in a
  metachronal wave for jet propulsion
- **siphosome** — a repeated series of **cormidia** (feeding segments), each a set of
  {gastrozooid + tentacle/tentilla ± bioluminescent lure, palpons, bracts, gonophores}

So the parameter space is: float(present/shape/size) × nectosome(bell count/shape/arrangement/
pulse-phase-gradient) × siphosome(cormidium count/spacing/composition) × global(stem length &
slack, transparency/tint, bioluminescence, blackwater darkness). Real species are points in it:
*Physalia* (man o' war, float-only cystonect), *Nanomia bijuga* (the swimming workhorse),
*Physophora* (hula-skirt), *Forskalia* (bushy), *Marrus* (orange deep-sea), *Praya*/*Diphyes*/
*Hippopodius* (calycophores), *Apolemia* (the giant coiling stringy one), *Erenna*/*Resomia*
(red bioluminescent lures).

**Rendering insight:** blackwater ⇒ render gelatinous parts additive/emissive on black ⇒
order-independent transparency almost for free; bioluminescent lures as bright emissive points.

## Working plan once a topic is picked
1. Deep research pass → a `species/` table of real specimens with sourced parameters
   (same rigor as fish: cite the morphology).
2. Core `params.js` = the parameter space; `presets.js` = real species as points in it.
3. Procedural geometry generator (no imported meshes), verified by a headless smoke test.
4. Material/shading pass; scene + lighting.
5. Headless screenshot gallery to self-verify; iterate on look.
6. Genome-in-URL sharing; README + ROADMAP; deploy to exe.dev; autodeploy timer.

## Machine / workflow notes (this box)
- Headless render loop: Playwright Chromium at
  `~/.cache/ms-playwright/chromium-1228/chrome-linux64/chrome`, driven over CDP exactly
  like `fish/scripts/browsercheck.mjs` (swap the macOS Chrome path for this one).
- `gh` authed as `anselm`; git identity set. New repos go under `orbitalfoundation`.
- exe.dev deploy needs a `deploy/.api-token` (git-ignored) — not present yet on this box;
  grab it before the deploy step.

---

# Expanded catalogue — what to render next (2026-07-11, after siphonophores shipped)

Siphonophores landed as the best of the set (live at siphon.exe.xyz). Blackwater +
additive gel + bloom + moving colour was the winning combination. Brainstorming the
next ones. The pattern behind every success: the subject *is* a parameter space
(forms vary continuously), it's procedurally buildable from math, it spans wide real
variety, and it has one rendering hook that makes it sing.

## Top tier (strongest picks, with why)
- **Comb jellies (ctenophores)** — moving-rainbow jewels; rows of beating cilia
  diffract light into travelling spectral bands. We already built the shimmer + bloom
  tech for exactly this; it makes moving colour the whole point. The natural level-up.
- **Nudibranchs** ⭐ CHOSEN — ocean colour champions; soft body encrusted with waving
  cerata, branching gills, rhinophores. Chromatophore / reaction-diffusion work from
  the fish project ports in. New rig, new palette, pure visceral wow.
- **Shells — Raup's coiling model** — the most elegant parametric object in nature:
  3–4 numbers (expansion rate, coiling, translation) generate essentially every shell
  (snail → nautilus → ammonite → clam → cone). Cone-shell patterns are literally
  reaction-diffusion → the fish pattern engine draws them free.
- **Butterflies & moths** — maximum variety-per-effort: wing shape = a few curves,
  patterns = reaction-diffusion (eyespots/bands, same math as fish), colour =
  structural iridescence (a new thin-film rendering frontier). Thousands of species
  from one rig, gorgeous in a sunlit way.
- **Radiolaria & diatoms** — glassy Haeckel microplankton; point-symmetry groups +
  concentric lattice shells + geodesic pore tessellations + radial spines. Glass is
  cheap to render; the purest "one space → hundreds of real forms" on the list.

## By flavour (browsable)
- *More marine:* true jellyfish/medusae (sibling of the siphonophore rig), corals
  (branching growth + actinic fluorescence), sea anemones, crinoids/feather stars,
  foraminifera (log-spiral chambers), sea urchin tests.
- *Structural colour:* peacock/bird feathers, jewel beetles (iridescent elytra +
  horns), fish scales up close.
- *Microscopic sculpture:* pollen grains (alien SEM sculpture), virus capsids
  (icosahedral T-number geometry), neurons (dendritic L-systems).
- *Pure math made flesh:* snowflakes (Nakaya diagram = 2-param space), phyllotaxis
  succulents/aloes (Fibonacci), gyroids / minimal surfaces, Chladni/cymatic patterns.
- *Botanical:* unfurling ferns/fiddleheads, carnivorous plants, seed heads/pappus,
  orchids.
- *Bigger/harder but spectacular:* cephalopod chromatophore skin (flashing colour
  waves — a rendering tour de force), aurora curtains, spiral galaxies.

## DECISION: Nudibranchs ✅ (picked 2026-07-11)
One of the user's favourite things to see while scuba diving. Going deep on morphology
research next (same rigor as siphonophores), then building. Key sub-questions for the
parameter space: body plan families (dorid vs aeolid vs others), the dorsal appendages
(cerata arrangement/branching, branchial plume/gill, rhinophore shapes, oral tentacles),
the foot/mantle silhouette + undulation, and the colour/pattern space (this is the
whole point — needs a rich chromatophore + pattern layer, likely reusing the fish RD
engine). Rendering hook: the *glistening wet* surface + brilliant saturated colour +
translucency of the cerata (often with the digestive gland / cnidosac visible inside).
