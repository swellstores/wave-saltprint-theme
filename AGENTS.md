# Working on Saltprint

Saltprint is a gallery Wave theme for artists, photographers, print shops and makers.

## Building

The theme's source is `theme/` (its own sections, blocks, templates and settings) and the root files the app takes (`swell.json`, `DESCRIPTION.md`, `LICENSE`, `assets/`). `app/` is the installable theme app, built from them on Swell's shared theme core (`theme-core/` in the Wave repo) by Wave's `dev/build-theme.mjs`:

```
node dev/build-theme.mjs --theme <this repo> --out <this repo>/app            # from the Wave repo
node dev/build-theme.mjs --check --theme <this repo> --out <this repo>/app    # is app/ current?
```

Never edit `app/` by hand: change the source, rebuild, and commit both in the same change.

## Releases

Swell's deploy server releases this app from GitLab master. Pushing to master is the release.

- You can always run `swell app push` to try a change: it makes a development version on the store you push to (for Swell's own apps and themes, the `swell-apps` store), which doesn't affect versions or releases. Never run `swell app version` or `swell app release` for this app yourself: the deploy server makes and releases versions after every push to master.
- Write release notes in `RELEASE_NOTES.md` at the root of this repo, in the same merge as the change. Say what changed for merchants, in plain words. Add your lines to what's already there; don't replace another change's notes.
- The first line is the version's short description. The whole file becomes the release notes on the App Store or Theme Store page. For example:

  ```
  A cart drawer that shows the total while it updates.

  - **Cart drawer.** Items appear in the cart at once, and only the total and Checkout show they're loading.
  ```

- The deploy server makes a new version only when `RELEASE_NOTES.md` has notes. It uses them, then empties the file in that version's commit. A merge that changes nothing merchants see (comments, tests, internal docs) leaves the file empty and makes no new version.
- The deploy server owns the version number. Don't change `version` in swell.json.

## Commits and merge requests

- Update to the latest master before you start, so your change goes on top without a merge.
- Name each commit and merge request for what it changes, e.g. "Cart drawer: show the total while it updates".
- No bookkeeping commits ("Merge the deploy's patch release", "app rebuilt", "bump version"). If a merge can't be avoided, its message names the change it brings in.
