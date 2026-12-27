# Then & Now
[![Deploy to XMIT](https://github.com/adamdjbrett/thenandnow-new/actions/workflows/xmit-deploy.yml/badge.svg)](https://github.com/adamdjbrett/thenandnow-new/actions/workflows/xmit-deploy.yml)

Source of [thenandnow.us](https://thenandnow.us/), built with [Eleventy](https://www.11ty.dev/) and Liquid. Needs Node 24.

```bash
npm ci
npm run dev    # http://localhost:8080
npm run build  # writes _site/ and the Pagefind index
npm test       # after a build: checks every known URL, internal link and feed
```

- `_data/site.yml`: title, contact, author and sister sites
- `_data/project.yml`: facts about the project, its creator and sponsor; keep identical in all four sites
- `src/_posts/`, `src/_pages/`: content
- `src/_files/`: feeds, sitemap, metadata and text files; each is published under its own name
- `src/_layouts/`, `src/_includes/`, `src/_sass/`: templates and styles
- `src/static/`: images, videos and other files copied unchanged to the site root
- `scripts/urls.txt`: URLs that must never disappear
