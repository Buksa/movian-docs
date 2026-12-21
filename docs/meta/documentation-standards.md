# Documentation standards

A good guide has a target, a small runnable example, expected results and
an explanation of what it does **not** prove. Use neutral labels such as
source checked, syntax checked, observed on build X; don't label a claim
verified because it appeared in the prior docs.

- Keep procedural links within the handbook. Cite primary external
  source at the end of a section for verification, not as the only
  instruction.
- Mark the required runtime and API level. Use ES5 in shared examples.
- Use exact terms: manifest, route, service, property, view and
  runtime. Separate host mdev from the C or Go player.
- Use dummy provider data and sanitized examples. Do not document secrets,
  disable policy checks as a normal path or publish private fixture logs.
- Keep IDs and page URLs stable. If renaming a heading, retain anchors
  where practical and run strict build.
- Use [review baselines](source-references.md) for sources and
  [verification](../tests/README.md) for gates.
