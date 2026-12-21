# Failure is not an empty result

For an initial request failure call `p.error('Catalog unavailable');` and return. For an empty valid result finish loading normally. Test the failure screen separately: DevKit rejects an `openerror` as a successful open.

[Continue: page api](page-api.md)
