# Maintenance and updates

Start from master and read the relevant change, not an old screenshot or
a generated package list. Recheck facts with the named player, SDK and
DevKit refs. Update the walkthrough where a user hits the new behavior;
update the repeated reference entry only if needed. Keep package
versions in a single current baseline page rather than cloning them
into every guide.

For a new SDK pin, confirm the installer uses it and check mdev flags
against that pinned binary. For new runtime APIs, distinguish source
implementation from release availability. For a renderer change, keep
a fixture and record an observed screenshot/focus test. If an example
changes, run [docs tests](../tests/README.md) and rebuild the preview.
