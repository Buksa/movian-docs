# Package only what you tested

From the two-file `my-shelf` folder, use a **new** archive: `zip ../my-shelf.zip plugin.json main.js`. Inspect it with `unzip -l ../my-shelf.zip`. Expect exactly two files at the root, not a folder containing them. For other projects include all referenced views, modules and artwork. Never include profiles, logs or credentials.

Extract to an empty directory and repeat [the route checks](first-plugin.md) with that directory as `-p .` and a fresh name. This tests extracted files, **not** installation through a store. Keep the last working archive until you verify the update.

## Test the installed archive

A folder and an installed archive behave differently, so run the finished `.zip` once:

1. Start a **fresh** session without `-p`, so the folder copy cannot hide a mistake: `mdev run --name shelfzip --display :191 --wipe`.
2. Open the archive by its full path: `mdev open --name shelfzip file:///full/path/my-shelf.zip`. Movian installs it at once. `mdev` may report that the page is not recognizable, because installing shows no normal page.
3. Open `myshelf:start` in the same session and repeat [the route checks](first-plugin.md).
4. Run `mdev stop --name shelfzip`.

| Works from the folder | In the installed archive |
| --- | --- |
| Any file that is in the folder | Only files you put into the archive. A forgotten view or picture shows up here. |
| Writing into the plugin's own folder | Fails: "FS does not support writing". Save data under `Core.storagePath`; see the [storage reference](../plugins/api/storage-api.md). |

Watch upper and lower case too. On Linux, `Logo.png` and `logo.png` are different files in a folder, but the archive accepts both.

## Publish updates through your own feed {#own-feed}

A feed is one small JSON file on the web. People subscribe to it once, and Movian shows them your new versions. A public GitHub repository is enough. Replace `YOU` and the names below.

1. Raise `version` in `plugin.json`, for example from `1.0.0` to `1.1.0`, and build the archive as above. Always name it the same: `my-shelf.zip`.
2. Put this `repo.json` in the repository. Copy the values from `plugin.json`; the two versions must match.

    ```json
    {
      "version": 1,
      "title": "My plugins",
      "plugins": [
        {
          "id": "myshelf",
          "version": "1.1.0",
          "type": "ecmascript",
          "apiversion": 2,
          "title": "My shelf",
          "category": "video",
          "synopsis": "My first plugin",
          "downloadURL": "https://github.com/YOU/my-shelf/releases/latest/download/my-shelf.zip"
        }
      ]
    }
    ```

    The first `version` is the format of the feed. It is always `1`.

3. Create the GitHub release with the archive attached: `gh release create v1.1.0 my-shelf.zip`. Do this **before** you push the new `repo.json`; otherwise people are offered a version they cannot download yet.
4. Push `repo.json`. Its feed address is `https://raw.githubusercontent.com/YOU/my-shelf/main/repo.json` (`main` is the branch name).

To subscribe, a person opens the plugin settings in Movian, chooses **Subscribe to plugin repository feed** and enters that address. The plugin then appears in the list of available plugins with an **Install** button.

**Never put the version into `downloadURL`.** Movian recognizes a plugin by its `id` *and* its download address. With `.../v1.1.0/my-shelf-1.1.0.zip` the new version is a stranger: it is installed beside the old one, both run, and saved data stays with the old copy. The `latest/download` address above never changes. If you have already published an address with a version, changing it causes this once more: ask people to uninstall the old copy.

**Updates are not automatic.** Movian has a setting named "Automatically upgrade plugins", but in the checked version (`08cbfc5fd`) it does nothing. People open the plugin in the list and press **Upgrade**.
