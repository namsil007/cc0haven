# CC0Haven

Bilingual (Traditional Chinese & English) search index aggregating **2,075+ zero-login CC0 / Public Domain 3D models, plants & 8K PBR surfaces** from **14 generous open-asset sources**, paired with practical guides and an AI 3D generator comparison matrix.

## Key Links

- **Live Site (GitHub Pages)**: https://namsil007.github.io/cc0haven/
- **繁體中文版**: https://namsil007.github.io/cc0haven/zh/
- **About, Disclaimer & CC0 Creator Credits**: https://namsil007.github.io/cc0haven/about/
- **Report Issue / Creator Contact**: https://namsil007.github.io/cc0haven/report/
- **Free 8K CC0 PBR Textures & 3D Scans Guide**: https://namsil007.github.io/cc0haven/guides/free-8k-pbr-textures/
- **Game Jam CC0 3D Starter Pack Guide**: https://namsil007.github.io/cc0haven/guides/game-jam-cc0-starter-pack/
- **AI 3D Generator Matrix**: https://namsil007.github.io/cc0haven/ai-tools/
- **RSS Feed**: https://namsil007.github.io/cc0haven/feed.xml
- **Repository**: https://github.com/namsil007/cc0haven

## Aggregator Notice & CC0 Creator Gratitude

**CC0Haven is an independent search and curation index — we do not copy, pirate, re-host, or mirror any 3D files.** Every download button links directly to the original creator's official website so creators retain attribution, visibility, and community support.

We are **forever grateful** to Poly Haven, ambientCG, Three D Scans, BlenderBoom, Kenney, 3DModelsCC0, Quaternius, Texture Ninja, KayKit, Blender Studio, The Base Mesh, Smithsonian 3D, Share Textures, Poly Pizza, and every artist sharing work under CC0 / Public Domain. If you use an asset from any of these sources, please consider supporting the creator directly via their official site or Patreon.

If you are a creator or site owner and would like any listing updated or removed, please use the `/report/` form or open an issue at https://github.com/namsil007/cc0haven/issues.

## Cloudflare Pages Deployment

- **Node.js version**: `22` (pinned via `.node-version`)
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Optional environment variable**: `SITE_BASE_URL` (overrides `config/site.json` `baseUrl` for canonical, OpenGraph, `sitemap.xml`, and `feed.xml` URLs)
- Static security/caching rules (`dist/_headers`) and self-contained `dist/404.html` are generated automatically during build.

## Quick Commands

```bash
npm run sync   # Fetch latest CC0 assets from public APIs + merge curated game/Blender packs
npm run build  # Generate static SEO site (2,100+ HTML pages, guides, report form, feed.xml, sitemap.xml) into dist/
npm run dev    # Start local preview server on http://localhost:4173
```

See [LAUNCH_GUIDE.md](./LAUNCH_GUIDE.md) for affiliate link setup and weekly automation details.
