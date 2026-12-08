# Token Hover Art — Foundry v14 (Daikaze)

## v0.5.5 — Stable Foundry V14 updater

Use the V14 `main/module.json` manifest, not `releases/latest/download/module.json`, because this repository also publishes Foundry V13 releases. The V14 ZIP is pinned to `v0.5.5`.

## v0.5.3 — Native Foundry V14 gallery

- Migrates the actor/gallery editor from deprecated Application V1 DocumentSheet to native Foundry V14 ApplicationV2.
- Uses native titlebar, double-click minimization, edge resizing, theme-driven controls, compact galleries, and responsive layout.
- Keeps gallery permissions, actor flags, image/folder sources, default secret, drag controls, Token HUD palette and individual PC/NPC hover-art sizes unchanged.
- Gallery updates on Actor flag changes; safely retains scroll position and prevents duplicate windows.
- Does not change the normal floating hover display into a Foundry window; it remains anchored to hover behavior and the token HUD.



This is a Foundry VTT v14 adaptation of the original [Token Hover Art by b1o](https://github.com/b1o/foundryvtt-token-hover-art). The original MIT license and existing flags are preserved.

## v0.5.2 — per-NPC hover art size

- NPC art now also keeps its own size when you hold **Ctrl** and drag a corner.
- Each NPC token is sized independently (two goblins using the same NPC Actor can have different art sizes).
- Existing PC character settings are preserved; all tokens representing the same PC use that character's saved size.
- Sizes remain client-specific like v0.5.1; no new permissions, token flags or player-visible changes.
- A never-resized NPC uses the standard world maximum height.

## v0.5.1 — independent size for each character

- Hold **Ctrl** and drag a corner handle of the hover art to resize **only that character**.
- Other characters keep their own saved sizes, or the default world maximum height if not resized.
- Different tokens of the same **PC character Actor** share the same size, including tokens in different scenes. **NPC tokens have separate sizes.**
- As before, the saved sizes are **per viewer** (client-side), not forced on all players.
- Ctrl-dragging the image body still moves its position as before.
- The old global custom size is no longer imposed on every image.

## v0.5.0 fixes

- A floating token HUD gallery is attached to the viewport instead of the canvas-scaled HUD.
- The gallery always stays a readable size even when the canvas is zoomed.
- Larger 100 px previews preserve the whole character image rather than cropping it.
- It chooses the available side of the token HUD and stays inside the viewport.
- Outside click and Escape close the gallery. The bottom-right grip resizes it.
- No broad CSS selectors: other Foundry windows and other modules are unaffected.

## Install

Download the module archive from the [Releases page](https://github.com/Daikaze/Token-Hover-Art/releases), or install using:

```
https://raw.githubusercontent.com/Daikaze/Token-Hover-Art/main/module.json
```

## Copyright

Based on b1o's work, modified by Daikaze. MIT license: [LICENSE](LICENSE).

---

## Original upstream documentation

# Token Hover Art (Foundry VTT v11)

Give each actor a gallery of hover art. Select one image for each token. When a user hovers the token, the full image shows in a screen corner at once. When the pointer leaves the token, the image hides after a short delay. Each user can drag the image to an own position.

## Disclaimer

I made this module first for personal use. It has the features that I find useful for my own group.

- The module is heavily vibe-coded. I do not give regular maintenance. I make updates only when I need them myself.
- The module targets Foundry VTT v11. I do not guarantee that it works in later versions, especially v13 and later.
- I do not guarantee that I accept or review a pull request. You are free to fork the module and change it, under
  the terms of the [license](#license).
- Use the module at your own risk. I take no responsibility for problems that come from the use of this module.

## Install

In the Foundry setup screen, open **Add-on Modules → Install Module**, paste this manifest URL, and click **Install**:

```
https://github.com/b1o/foundryvtt-token-hover-art/releases/latest/download/module.json
```

Then enable **Token Hover Art** in your world under **Game Settings → Manage Modules**.

## Use

1. Open an actor sheet and click **Hover Art** in the sheet header.
2. Add images to the gallery in one of two ways. In both rows, type a path or click the browse button to put a path into the field, then click **Add** (or press Enter):
   - **Add image:** one image.
   - **Add folder:** a folder and a file name filter. All matching images in that folder join the gallery.
3. Optional: click the star to make an image the default for new tokens of this actor.
4. Right-click a token. Click the **images** icon in the left column of the Token HUD. Then select an image, or select the "no hover art" tile. Drag the grip in the bottom-left corner of the palette to resize it; each user keeps their own size.
5. GMs can click the eye icon in the palette to make the hover art secret. Only GMs and owners see secret hover art.
6. To move or resize the hover art: hover a token so the image shows, then hold **Ctrl**. The image gets a dashed outline, corner handles, and stays open. Drag the image to move it, or drag a corner handle to resize it. A resize keeps the aspect ratio of each image, and the opposite corner stays in place. The position and each individual size apply only to your view. To go back to the corner and the maximum height, turn off **Use my dragged position and size** in the module settings.

## Folder filters

The filter uses the core wildcard browse, the same mechanism as "Randomize Wildcard Images" on tokens. The server lists the folder and matches each file name with a glob pattern (minimatch).

| Filter | Matches |
|---|---|
| `*.png` | All PNG files (the default) |
| `{*.png,*.webp}` | PNG and WebP files |
| `hero-*.webp` | WebP files whose name starts with `hero-` |
| `*` | All image and video files |

- The filter applies to file names only. Subfolders are not included.
- The match is case-sensitive: `*.png` does not match `PORTRAIT.PNG`.
- Only image and video files are included, whatever the filter.
- Change the default filter in the module settings. Change the filter of one folder in its row in the gallery.

A folder scan needs the core permission **Use File Browser**. So the scan result is stored on the actor, and players read the stored list. The gallery scans its folders again each time a user with that permission opens it. To scan at once, click the scan icon next to **Folders**.

## Data

| Data | Stored in | Shared by |
|---|---|---|
| Manual images | `flags.token-hover-art.images` on the world Actor | All tokens of the actor |
| Folders | `flags.token-hover-art.folders` on the world Actor: `{source, bucket, folder, filter, files}` | All tokens of the actor |
| Selected art | `flags.token-hover-art.selected` on the TokenDocument | One token |
| Secret state | `flags.token-hover-art.secret` on the TokenDocument | One token |
| Defaults | The same two flags on `Actor#prototypeToken` | New tokens |

The gallery is the manual images plus the files of all folders, without duplicates. An unlinked token has a synthetic Actor. The module always writes to the base Actor, so all tokens of the actor share one gallery.

## Permissions

- The Token HUD shows only to GMs and to owners of the actor (core rule). So only they can select hover art.
- The gallery window opens only for GMs and, if **Allow owners to manage galleries** is on, for owners. When it is off, owners can still select hover art from the gallery, but they cannot change the gallery. The setting controls the user interface; it is not a server rule, so a user with console access could still write the gallery data.
- To browse files or to add folders, a user needs the core permission **Use File Browser** (default: Trusted Player). To upload files, a user needs **Upload New Files** (default: Assistant GM). Set these in **Configure Permissions**.

## Compatibility

The module supports Foundry VTT v11 and later. `scripts/compat.mjs` holds every core API that moved between versions. Each lookup tries the new namespaced location first and falls back to the v11/v12 global, so v13 logs no deprecation warnings for these APIs.

| Version | Status |
|---|---|
| v11 (11.314) | Tested |
| v12 | Not tested yet. All used APIs exist in the installed v12 source. |
| v13 | Not tested yet. The API locations come from the v13 API documentation. Not confirmed there: the Token HUD markup (`.col.left`) and the text field markup of the settings window (used for the color pickers; without them, the color settings are plain text fields). |

Known future change: the gallery window uses Application V1, because ApplicationV2 does not exist in v11. Application V1 is deprecated since v13. When a later core version removes it, the gallery window must move to ApplicationV2.

## Release a new version

1. In `module.json`, set `version` (for example `0.4.0`), and set `download` to the same tag: `.../releases/download/v0.4.0/module.zip`.
2. Commit and push the change.
3. On GitHub, publish a release with the tag `v0.4.0`.

The release workflow then checks that the tag matches `module.json`, builds `module.zip`, and attaches `module.json` and `module.zip` to the release. The V14 manifest URL points to `main/module.json` rather than the latest release, preventing V13/V14 release collisions. Versioned downloads still come from matching GitHub release tags.

## Settings

| Setting | Scope | Default |
|---|---|---|
| Display position (screen corner) | World | Top right |
| Maximum height (% of screen) | World | 40 |
| Background color | World | `#00000099` (black, 60% opacity) |
| Show border | World | On |
| Border width (px) | World | 1 |
| Border color | World | `#333333ff` |
| Allow owners to manage galleries | World (reloads all clients) | On |
| Hide delay (ms) | World | 250 |
| Default folder filter | World | `*.png` |
| Show token name | World | Off |
| Show hover art | Client | On |
| Use my dragged position and size | Client (turned on by a Ctrl-drag) | Off |
| Dragged position | Client (hidden, set with Ctrl-drag) | None |
| Legacy global dragged size | Client (hidden; no longer applied) | None |
| Character sizes (image height, % of screen) | Client (hidden, one value per Actor) | None |
| Palette size | Client (hidden, set with the resize grip) | 228 × 290 px |

The color settings accept `#rrggbb` or `#rrggbbaa`; the last two digits are the opacity. In the settings window, each color has a color picker and an opacity slider next to the text field. An invalid value falls back to the default.

## License

[MIT](LICENSE). You are free to use, change, and share the module. Keep the copyright notice in all copies, so that
the author gets credit.

## v0.5.6 — Gallery folders
Owners (when Allow owners to manage galleries is enabled) and GMs can create, rename and delete up to 100 virtual folders per actor. Select a folder to filter the gallery; each image has a destination selector. Images added manually while a folder is selected are assigned to it. Imported folder-source images can also be organized without changing their physical source. Deleting a virtual folder returns images to Unfiled, leaving files, prototype defaults and selected token art unchanged. The token HUD has a folder filter. Existing images start Unfiled. Physical FilePicker folder sources and permissions are unchanged. Folder mutations are serialized within each client; concurrent edits by different owners may conflict. Runtime testing in Foundry v14 is still required.

## v0.5.7 — Clickable folder tabs
Gallery and token HUD folder selection use a horizontally scrollable row of native buttons. The HUD uses explicit light text on its fixed dark background and replaces only the image grid when a folder is clicked, without reopening the HUD. Per-image destination selectors remain in the manager. Saved folders, ownership, active hover art and source paths are unchanged. Runtime visual testing in Foundry v14 remains required.

## v0.5.8 — Player access repair
On the first GM login after this update, owner gallery access is enabled once, including worlds that had disabled it. The GM can still turn it off later; the migration will not override that decision again. Players must have actual Foundry Owner permission on the base Actor, not simply access to view it. Native folder management needs no File Browser permission. Added a direct sheet-header shortcut for owner-accessible V1/V2 sheets, and a base Actor fallback for synthetic tokens. All writes still require permission; no Actor ownership or Foundry file permissions are modified. Existing art and folders remain unchanged.
