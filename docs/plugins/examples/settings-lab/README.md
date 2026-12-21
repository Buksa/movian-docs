# Offline settings lab

This example demonstrates a global C settings group and a catalog that
reads the setting when the route opens. It is deliberately offline.

Download [plugin.json](plugin.json) and [main.js](main.js) side by side, or
enter `docs/plugins/examples/settings-lab` in a checkout. With a built C
runtime and [DevKit](../../../guides/devkit.md):

```sh
mdev check js --core "$CORE"
mdev run --name settings-lab --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" -p .
mdev open --name settings-lab docssettingslab:start
```

With a fresh profile, look for **Standard** only. In the player's app
settings, open **Offline Settings Lab** and turn on **Show bonus item**.
Reopen `docssettingslab:start`: **Standard** and **Bonus** should now
appear. Open **Bonus**, then return. Check a player restart with the
same named profile separately: callback/state tests are not a proof of
persistence. Stop with `mdev stop --name settings-lab`.

The setting callback stores a boolean. The route reads it on reopen; the
example does not try to mutate an already-displayed page. Keep IDs stable
when upgrading. See the [settings reference](../../api/settings-api.md)
for the constructor and callback behavior.

**Verification:** offline C analyzer and fake host test. The test exercises
off, on and off again plus detail routing. Physical UI and profile
persistence still require a live trial on the chosen build.


Leave the start screen before reopening it: `mdev open` rejects the current address. Capture `mdev shot --name settings-lab --out bonus.png` before stopping.
