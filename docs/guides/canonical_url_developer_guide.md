# Stable playback identity

The user-facing route, the media URL used right now, and the persistent
identity of an episode serve different purposes. The media URL can
change when a provider signs it again. Keep the persistent identity
stable for the same content and distinct across episodes. Avoid embedding
credentials, temporary query signatures or a display title in the ID.

In the reviewed C `appendItem(..., 'video', ...)` path, a
`videoparams:` payload with a string `canonicalUrl` uses that string
for metadata binding. If absent, the wrapper attempts to bind to the
first source URL. Do not assume all resume handling elsewhere follows
the same rule; test on each runtime.

Test: play to a known point, Back, retrieve a different temporary source
for the same ID, and reopen. Then play a different episode and verify
it does not inherit that position. Use the same profile within each
comparison. [Playback checks](../media/streaming.md).
