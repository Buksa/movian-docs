# Callbacks and ordering

The callback form of `movian/http.request` delivers the result to the callback. Keep dependent work there. Do not infer thread affinity from the order of two log messages.

[Continue: http api](../plugins/api/http-api.md)
