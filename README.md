# alurquiza.github.io

Personal portfolio of Alben Luis Urquiza Rojas: a home page with a career board, four case studies, and a printable CV page with a downloadable PDF. Built with [Astro](https://astro.build) as a static site and deployed to GitHub Pages. It ships no client-side JavaScript and loads no third-party resources.

The Alegreya Sans font is self-hosted under the SIL Open Font License; the licence text is published at `/fonts-license.txt`.

## Commands

Use Node 24 (`.nvmrc`).

```sh
nvm use 24
npm ci
npm run dev       # local development server
npm run verify    # type-check, build and run all tests
npm run cv:pdf    # regenerate public/Alben_Urquiza_CV.pdf from the /cv/ page (needs Google Chrome)
```

`npm run verify` includes a check that the PDF matches the current CV sources. If it fails, run `npm run cv:pdf` and commit the result.

## Private term list

The tests scan the repository and the built site against a private list of terms that must not appear. The list is not part of the repository. Provide it either as a git-ignored `.forbidden-terms` file in the project root (one term per line) or through the `FORBIDDEN_TERMS` environment variable. Without it the tests fail.

In CI the list comes from a repository secret named `FORBIDDEN_TERMS`.
