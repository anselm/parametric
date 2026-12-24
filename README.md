# parametric

Studies in drawing living things from parameters. Each study is one procedural rig for one kind
of life form, written in Three.js, in which real species are points in a single parameter space
and a species overrides only what makes it distinct.

Live: https://parametric-ab1.pages.dev

| Study | What it is | Earlier home |
| --- | --- | --- |
| [`fish/`](fish/) | a skeletal swim rig for fish and whales | [parametric-fishes](https://github.com/anselm/parametric-fishes), fishes.exe.xyz |
| [`flowers/`](flowers/) | petals, whorls and blooms | [parametric-flowers](https://github.com/anselm/parametric-flowers), flowers.exe.xyz |
| [`fruit/`](fruit/) | spikes, scales, ribs and seeds, with cut views | [parametric-fruit](https://github.com/anselm/parametric-fruit), fruit.exe.xyz |
| [`insects/`](insects/) | a parts-and-skeleton rig for insects (work in progress) | [parametric-insects](https://github.com/anselm/parametric-insects), insect.exe.xyz |
| [`nudibranchs/`](nudibranchs/) | one rig spanning fifteen sea slugs | [parametric-nudibranchs](https://github.com/anselm/parametric-nudibranchs) |
| [`siphonophores/`](siphonophores/) | a colony rig across the three suborders | [parametric-siphonophores](https://github.com/anselm/parametric-siphonophores), siphon.exe.xyz |

The studies were built in July 2026 as six separate repositories and brought together here on
24 December 2026 with their histories. The earlier repositories and sites are left as they
were, because older writing links to them; new work happens here.

## Running one

```
cd nudibranchs
npm install
npm start        # a local server; the address is printed
npm run build    # a self-contained dist/
```

`node bin/build-site.mjs` builds all of them into `out/` with an index page, which is what a
push to `main` publishes. Notes on how each was made are in each study's `devlog/` and
`README.md`, and the notes that span them are in [`devlog/`](devlog/).
