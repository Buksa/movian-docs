# Plugin review checklist

- **Portable by design:** API v2, ES5, native modules only where needed,
  and exact supported runtime versions in the README.
- **Stable URLs:** preserve plugin identity, bookmark routes and
  [episode identity](../guides/canonical_url_developer_guide.md).
- **Responsive:** setup page before I/O, clear loading on every terminal
  path and make late callbacks harmless after Back.
- **Predictable:** test first launch, empty/error results, long text,
  missing assets, settings restart, offline fixtures and exact ZIP.
- **Safe:** no keys in test fixtures; redact logs and use a disposable
  profile. Do not turn off TLS or global file protections.
- **Evidence:** distinguish a route opening, a render and a playable video.
  [Packaging and test checklist](../guides/plugin-workflow.md).
