# Beyond the single-hull mentality — the road to real geometry — 2026-07-11

A strategic note, logged during the nudibranch work. Captures a real architectural
ceiling we've hit and where geometry needs to go next.

## The single-hull era (fish, flowers, fruit, siphonophores, nudibranchs)

Every visualizer so far is, geometrically, **one deformable hull plus decorations**:

- **fish** — a swept tube skinned to a spine + fin membranes.
- **flowers / fruit** — surfaces of revolution / lofted petals.
- **siphonophores** — a *chain* of small module meshes (bells, bracts) along a stem,
  but each module is itself a simple swept/lathed hull.
- **nudibranchs** — a swept-mesh body + a field of appendages seated on its surface;
  we even prototyped SDF+marching-cubes and fell back to the swept hull.

This works because these subjects are **topologically simple**: a body you can sweep
along one axis, or a 1-D chain of such bodies. The whole animal is one continuous
surface (± some attached bits). That's the "single hull mentality," and it's carried
us a long way — but it's a ceiling.

## The wall: shells and arthropods break the single hull

Two whole classes of subject can't be one swept hull:

- **Shells — snail, paper nautilus / argonaut, chambered nautilus, ammonite.** A shell
  is a **logarithmically-coiled tube** (Raup's model: whorl expansion rate × coiling ×
  translation × aperture shape — 3–4 numbers generate essentially every shell). That's
  a hard external structure with its *own* geometry, **plus** a soft body (foot, mantle,
  tentacles, or the argonaut's web-sails) emerging from the aperture. Two distinct parts,
  two different geometry methods, assembled. A single swept hull cannot coil back over
  itself, and cannot be "hard shell + soft body" at once.

- **Arthropods — insects, crabs, spiders.** A **segmented body** (tagmata: head / thorax
  / abdomen) carrying **many articulated appendages** — six jointed legs, two or four
  wings, antennae, mouthparts — each a *separate part posed by a joint*, not a bump on
  one surface. Plus a hard exoskeleton with real sculpture (beetle horns, spines) and
  structural-colour iridescence. This is fundamentally a **skeleton/rig of parts**, and
  (as noted way back for the arthropod idea) it wants **physics + gaits** to move.

## What "real geometry" means: a PARTS + SKELETON system

The generalisation of everything we've built is:

> A creature is an **assembly of parametric parts**, each built by the *best method for
> that part*, **posed by a joint hierarchy (skeleton)**, and optionally driven by physics.

- **Part builders** (pick per part): swept mesh (tubes, tapered segments), surface of
  revolution (lathed forms), **SDF + marching cubes** (smooth organic blobs — a beetle's
  abdomen, a mantis head; the right tool for genuinely 3-D lumpy parts, *not* the flat
  crawlers), **Raup coiled-tube** (shells), **jointed segment chains** (legs, antennae,
  the coiled proboscis).
- **Skeleton**: a hierarchy of joints; parts are children posed by joint transforms.
  Legs get **IK**; the body flexes; wings hinge.
- **One reusable jointed-limb primitive** — the natural next step from the nudibranch's
  "one recursive appendage primitive." A leg, an antenna, a mouthpart, a coiled
  proboscis are all *the same jointed segmented chain* at different specs (segment
  count, joint angles, taper, terminal structure). Same philosophy, one dimension up in
  articulation.
- **The nudibranch is a degenerate case** of this: one body part + a field of simple
  appendages. The general system is *N posed parts*. So this isn't a rewrite of the old
  ones — it's the framework the old ones are a special case of.

## Concretely, for the subjects that force it

- **Snail / nautilus / argonaut** (the shell family): Raup coiling shell (the hero;
  structural nacre / iridescence for nautilus & argonaut) **+** a soft foot/mantle body
  emerging from the aperture (swept or SDF). Two parts, assembled. This is the *cheapest*
  way to break the single-hull barrier — the shell is pure math and gorgeous.
- **Insects** (researched next): head + thorax + abdomen segmented body, six IK legs,
  2–4 parametric wings (venation as a generated network), antennae, structural-colour
  chitin, a hexapod gait. This is the **forcing function** to build the parts + skeleton
  + jointed-limb + IK framework properly.

## Migration path

Don't retrofit the existing five. **Build the parts/skeleton framework fresh with the
first client that needs it** (insects, or shells as a gentler first step), then it's
reusable — and the swept-hull creatures can be re-expressed as one-part assemblies later
if we ever want a unified engine. Keep SDF+marching-cubes in the toolbox for smooth
organic *parts*; fix the polygoniser (real marching-cubes tables, not the tetrahedra
fallback) when a part actually needs it.

**TL;DR:** we've maxed out "one swept body + decorations." The next tier is
**assemblies of parametric parts posed by a skeleton** — shells (coiled tube + soft
body) and insects (segmented body + jointed limbs) are the two subjects that demand it,
and insects are the right forcing function to build the general rig.
