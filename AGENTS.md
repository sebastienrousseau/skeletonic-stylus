<!-- markdownlint-configure-file {"MD043": {"headings": ["# Skeletonic Stylus", "*"]}} -->

# Skeletonic Stylus

- Keep the npm package, Stylus source and generated component reference in
  this repository. Edit the project website and its translations in
  `sebastienrousseau/skeletonic.github.io`.
- Use the package manager in `package.json` and the SSG version in
  `mise.toml`. See `DEVELOPMENT.md` for the local build and validation commands.
- Update the component manifest and rendered example when changing a
  component's public markup.
- Release tags use the next patch number, with `v0.1.0` following `v0.0.999`.
  Sign the annotated tag with the message `skeletonic-stylus v<VERSION>`.
  Keep the manifest, changelog and release tag on the same version.
