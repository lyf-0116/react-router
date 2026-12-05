Unify the "can this route render" decision behind a single `getRouteRenderState` helper so the router, the React layer, and SSR agree on when a `HydrateFallback` is shown

- Add a `phase` (`"hydration" | "loading" | "idle"`) to router state that distinguishes the initial hydration (a `Pop` navigation that never becomes `loading`, so the first client frame stays hydration-compatible) from a genuinely idle router
- Route readiness now considers the router `phase` and whether rendering is static (SSR), preserving the `isStatic` fallback behavior where a route without browser-side data renders its fallback instead of an empty component
