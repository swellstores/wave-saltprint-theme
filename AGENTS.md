# Working on Saltprint

Saltprint is a gallery Wave theme for artists, photographers, print shops and makers.

## Building

The theme's source is `theme/` (its own sections, blocks, templates and settings) and the root files the app takes (`swell.json`, `DESCRIPTION.md`, `LICENSE`, `assets/`). `app/` is the installable theme app, built from them on Swell's shared theme core, `@swell/wave-theme-core`, at the version `package.json` pins:

```
npm install
swell theme check   # the theme's own files against the core's rules
swell theme build   # writes app/
```

`app/` isn't kept in git: Swell builds it again for every release, from the pinned core version. To move to a newer core, change that version (Dependabot opens a pull request for each core release), build to check the theme, and add release notes for what it gains. Never edit `app/` by hand.

## Releases

This repository is the source of Saltprint on the Swell Theme Store. Swell releases it from master: merging to master is the release.

### Contributing to this repository

- Don't run `swell app version` or `swell app release` against Swell's copy of the theme. Swell releases it after every merge to master.
- Write release notes in `RELEASE_NOTES.md` at the root of this repo, in the same pull request as the change. Say what changed for merchants, in plain words. Add your lines to what's already there; don't replace another change's notes.
- The first line is the version's short description. The whole file becomes the release notes on the theme's Swell Theme Store page. For example:

  ```
  A cart drawer that shows the total while it updates.

  - **Cart drawer.** Items appear in the cart at once, and only the total and Checkout show they're loading.
  ```

- Swell makes a new version only when `RELEASE_NOTES.md` has notes, then empties the file. A change merchants don't see (comments, tests, internal docs) leaves it empty and makes no new version.
- Swell owns the version number. Don't change `version` in swell.json.

### Running your own copy

If you forked this theme to run it on your own store, you release it yourself:

- Push and release from `app/` with `swell app push`, `swell app version` and `swell app release`, and manage `version` in swell.json.
- `RELEASE_NOTES.md` is only for Swell's releases. Use `swell app version -m` for your own notes.

## Commits and pull requests

- Update to the latest master before you start, so your change goes on top without a merge.
- Name each commit and pull request for what it changes, e.g. "Cart drawer: show the total while it updates".
- No bookkeeping commits ("Merge the release commit", "app rebuilt", "bump version"). If a merge can't be avoided, its message names the change it brings in.
