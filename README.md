# Ahmad Bilto — Portfolio

[ahmadbilto.com](https://ahmadbilto.com) is a React, TypeScript and Vite site for Ahmad Bilto’s games, gameplay demo and Unity editor tools.

## Local preview

Use Node.js 24 to match the deployment workflow. Install dependencies with `npm ci` and start the site with `npm run dev`. Run `npm run build` followed by `npm run preview` to inspect the static site.

The desktop drift demo needs the large data file hosted in this repository’s GitHub release. To install it in a new checkout, run the following command once.

```sh
gh release download unity-webgl-v1 --repo Biltoa/biltoa.github.io --pattern WebGL.data.unityweb --dir public/unity/Build
```

The file is ignored by Git. The mobile demo is already included. The homepage only loads the player on request.

## Editing the site

- Edit profile information and project descriptions in `src/data/profile.ts` and `src/data/projects.ts`. The featured selection and its short introductions are in `src/pages/Portfolio.tsx`.
- The forest layers are composed in `src/components/Lookout.tsx`. Entrance timing, the bird sprite, responsive placement and reduced motion settings live in `src/styles/portfolio.css`. See [artwork sources](public/media/forest/SOURCES.md).
- `src/components/DriveScene.tsx` renders the Three.js car display as the demo approaches the viewport. On devices without WebGL 2 the gameplay screenshot remains visible. Scroll reveals use `data-reveal` and the observer in `src/App.tsx`.
- Project search descriptions use the `description` field in `src/data/projects.ts`. The build measures each thumbnail for social previews and generates `sitemap.xml` from the same project list.
- The GitHub Pages workflow builds on pushes to `main`. It retrieves the desktop demo data, generates an HTML entry for every project and copies `public/CNAME` into the deployment.
