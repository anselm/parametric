# One repository for the parametric studies

24 December 2026. Set up by the manager session on canada1 (Claude Fable 5.2,
https://claude.ai/code/session_015hEPJzvbXdXF8Co74KgFXc; its log is under
`~/.claude/projects/-home-anselm-projects/` on canada1). The manager did the mechanical part
and stops here. Anselm: "we should spin up a new claude context for this - because this manager
is largely supposed to focus on managing ... so once past this point the main thinking should
take place in the new thread". This entry is the hand-over to that thread.

## How it came about, in Anselm's words

He went looking for the nudibranch study and found its site off:

> i thought i had created a nudibranch.exe.xyz - i guess not? i had made a bunch of a
> parametric animal experiments such as fishes.exe.xyz and siphonophore.exe.xyz

It exists as `nudis.exe.xyz`, a VM that was already stopped at the first fleet inventory on
2 September 2026; nothing records why. Then:

> i wonder if it really makes sense to have a separate claude instance for each of these
> parametric geometry explorations? there were many - but they are all self similar - i only
> have separate claude threads because of the history and context window - but maybe there are
> newer ways to think about collections like this?

> you're suggesting this would run on canada1 - but it might make sense to instead run this in
> a claude code cloud instance? hmm that means a single github repo might be better?

And the decision:

> lets largely follow your plan - we'll bring in the other repos - but leave the originals
> alone (since older blog posts reference them) - and we'll leave the old vms up.
> actually rename that repo as parametric.
> you're suggesting shared skills, sub-agents researching animals, nudis back up without its
> own vm. these are good ideas.
> i also see opportunities to do some deeper thinking once we have one master repo - with
> newer llms we can do improved reasoning around how to artistically represent life forms
> parametrically.

A fact that bears on the first question: on 24 December there was no saved Claude session on
canada1 for any of the six study folders, and none had a `CLAUDE.md`. Everything that survived
of the July threads is what they wrote to disk: the READMEs, roadmaps, design specs and build
logs. So one room loses nothing that six rooms would have had.

## What the manager did

- Created `anselm/parametric` (public) and brought in the six repositories with
  `git subtree add`, full history, as `fish/`, `flowers/`, `fruit/`, `insects/`,
  `nudibranchs/`, `siphonophores/`. The six originals were only read.
- Removed each study's `project.toml` (the harness manifest; one at the root now) and changed
  nothing else inside the studies.
- Copied in the hub folder's devlog, five entries of 11 July 2026 that were on canada1's disk
  and in no repository until now. Two of them duplicate entries in the studies' own devlogs.
- `bin/build-site.mjs` builds every study and writes an index page with each study's own
  contact sheet; `.github/workflows/publish.yml` runs it on a push and uploads to a new
  Cloudflare Pages project, `parametric`, at https://parametric-ab1.pages.dev. Each study's
  build already used relative addresses, so they run under `/fish/`, `/nudibranchs/` and so
  on with no change. That puts the nudibranchs back online without a VM.
- On canada1 the old hub folder with the six separate clones moved to
  `~/projects/2026/parametric-legacy`, and this repository is cloned at
  `~/projects/2026/parametric`.
- Not done: nothing on any exe.dev VM, no change to any original repository, no custom
  domain, no shared code, no skill.

## For the room: what to think about, none of it decided

1. **What the six rigs share.** Read them side by side and write it down as a comparison, not
   from the build logs' own summaries. The logs suggest a pattern (one rig; species as
   parameter sets that override only their distinctive values; a decomposition found by
   research before code; a recursive appendage primitive in the nudibranchs; additive
   transparency for gelatinous bodies; a render-and-look loop; a content-hashed build) but
   the fish, flowers and fruit came first on another machine and may not follow it.
2. **The method as a skill.** If the comparison holds, write the family's method as a skill
   in `.claude/skills/` here (the `.gitignore` has a note on keeping it), so the seventh
   life form starts from the method and not from a copy of the sixth folder.
3. **Research by sub-agents.** The siphonophore session fanned research out by suborder and
   it caught real errors (Apolemia's coil is a posture, not bell packing). Make that the
   normal way to open a new life form: agents gather morphology with sources, the room keeps
   the taste and decides the parameter space.
4. **The deeper question, Anselm's:** "improved reasoning around how to artistically represent
   life forms parametrically". What makes a rendered animal read as alive and as itself, as
   opposed to merely correct? The nudibranch log has two observations worth starting from:
   the pattern stack is what turned blobs into nudibranchs, and colour along the length of a
   ceras was "the single most alive detail". `20260711-beyond-single-hull-geometry.md` and
   the topic menu are the July thinking on where the geometry runs out.
5. **Smaller things seen on the way.** `insects/` is unfinished and its mosquito renders as
   spheres and rods. Each published study ships a 3 MB source map. The studies duplicate one
   build script six times. `marine.exe.xyz` is a second copy of the fish. The Pages address
   is a default one; a real domain is Anselm's to choose.
