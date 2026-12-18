<!-- markdownlint-configure-file
{"MD043": {"headings": ["# Development", "## Releases", "*"]}}
-->

# Development

Use Node 22 or newer, pnpm as pinned in `package.json` and SSG as pinned in
`mise.toml`. The CI matrix exercises Node 22 and 24.

```sh
mise install
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm test
mise exec -- pnpm build
pnpm run verify
```

- `pnpm run build:package` builds the CSS, CLI, SBOM and npm tarball.
- `mise exec -- pnpm run build:reference` checks the component reference.
- `mise exec -- pnpm build` runs both builds.
- `pnpm run verify` checks package structure, size and dependencies.

The package publishes through `.github/workflows/npm-publish.yml` using npm
trusted publishing. The project website builds and deploys from
[skeletonic.github.io](https://github.com/sebastienrousseau/skeletonic.github.io).
The component reference builds from the library's component manifest and
publishes to [docs.skeletonic.com](https://docs.skeletonic.com/) through
`.github/workflows/deploy-cloudflare.yml`, on Cloudflare Workers static assets
(`wrangler.jsonc`).

## Releases

The maintainers sign annotated tags with the message
`skeletonic-stylus v<VERSION>`. Start from the last release and increment the
patch component by one. After `v0.0.999`, the next tag is `v0.1.0`.

Set the next version in `package.json` and add two to four highlights under its
entry in `CHANGELOG.md`. Run the release workflow manually for a dry run before
pushing the tag. CI checks the signature, version and sequence, publishes the
npm tarball and verifies the GitHub release and SBOM before publication.

The historical GitHub release series is `v0.0.1` through `v0.0.15`.
The associated npm archives still carry their original package versions.
[Historical tag mapping](docs/RELEASE-HISTORY.md)
