Serialize same-key `fetcher.submit()` mutations instead of aborting the in-flight one, and expose `fetcher.fetchKey` as an idempotency key

- Re-submitting while a prior submission for the same fetcher key is still in flight no longer aborts it. Submissions are serialized per key so every submission reaches its `action`, and only the newest submission's result lands in `fetcher.data`/fetcher state - superseded submissions still trigger a revalidation so their mutations are reflected in loader data.
- Redirects from superseded submissions are not followed (they fall back to revalidation), and redirect navigations no longer block queued submissions for the same key.
- `useFetcher`/`useFetchers` now expose a monotonically increasing `fetchKey` on submission states, which can be used as an idempotency key when firing the same submission multiple times.
