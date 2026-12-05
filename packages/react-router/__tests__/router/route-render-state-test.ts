import type { RouteObject } from "../../lib/router/utils";
import { getRouteRenderState } from "../../lib/router/utils";

describe("getRouteRenderState", () => {
  let route: RouteObject;

  beforeEach(() => {
    route = { id: "route", path: "/route", loader: jest.fn() };
  });

  it("renders directly when there is no loader or middleware", () => {
    let state = getRouteRenderState(
      { id: "static", path: "/static" },
      {},
      null,
      "hydration",
      false,
    );
    expect(state).toEqual({
      shouldLoad: false,
      canRender: true,
      renderFallback: false,
    });
  });

  it("waits on a lazy module before it can know whether it can render", () => {
    let state = getRouteRenderState(
      { id: "lazy", path: "/lazy", lazy: jest.fn() as any },
      {},
      null,
      "hydration",
      false,
    );
    expect(state).toEqual({
      shouldLoad: true,
      canRender: false,
      renderFallback: true,
    });
  });

  it("renders the content during hydration when data is available", () => {
    let state = getRouteRenderState(
      route,
      { route: "DATA" },
      null,
      "hydration",
      false,
    );
    expect(state).toEqual({
      shouldLoad: false,
      canRender: true,
      renderFallback: false,
    });
  });

  it("keeps rendering existing data while a hydrating clientLoader re-runs", () => {
    let hydratingLoader = Object.assign(jest.fn(), { hydrate: true });
    let state = getRouteRenderState(
      { id: "route", path: "/route", loader: hydratingLoader },
      { route: "SSR DATA" },
      null,
      "hydration",
      false,
    );
    expect(state).toEqual({
      shouldLoad: true,
      canRender: true,
      renderFallback: false,
    });
  });

  it("falls back during hydration while a loader runs without data", () => {
    let state = getRouteRenderState(route, {}, null, "hydration", false);
    expect(state).toEqual({
      shouldLoad: true,
      canRender: false,
      renderFallback: true,
    });
  });

  it("falls back on the server when a route has no browser-side data yet", () => {
    let state = getRouteRenderState(route, {}, null, "idle", true);
    expect(state).toEqual({
      shouldLoad: true,
      canRender: false,
      renderFallback: true,
    });
  });

  it("does not render a hydration fallback during a client navigation", () => {
    let state = getRouteRenderState(route, {}, null, "loading", false);
    expect(state).toEqual({
      shouldLoad: true,
      canRender: false,
      renderFallback: false,
    });
  });

  it("lets the error boundary render when the route already errored", () => {
    let state = getRouteRenderState(
      route,
      {},
      { route: new Error("boom") },
      "hydration",
      false,
    );
    expect(state).toEqual({
      shouldLoad: false,
      canRender: true,
      renderFallback: false,
    });
  });
});
