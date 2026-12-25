import type { RouterAdapter, RouteTarget } from "@buildkitgg/router-core"
import type {
  AnyRouter,
  RegisteredRouter,
  NavigateOptions,
  ValidateNavigateOptions,
  MatchRouteOptions
} from "@tanstack/react-router"

export { useRouteTabs, useRoutePanel } from "@buildkitgg/react-routing"

export type { RouteTarget, RouteTab, RouteTabsOptions, RoutePanelOptions } from "@buildkitgg/router-core"

/** Create once per router, or once per SSR request. */
export function createRouterAdapter<TRouter extends AnyRouter = RegisteredRouter>(router: TRouter) {
  const serverSnapshot = router.state.location.href

  // Where the last completed navigation led. state.location changes before a navigation completes, so a page that renders
  // in between would already hold the new address, and completing the navigation wouldn't render it again.
  const getLocation = () => router.state.resolvedLocation ?? router.state.location

  const adapter: RouterAdapter = {
    subscribe: (listener) => router.subscribe("onResolved", listener),
    getSnapshot: () => getLocation().href,
    getServerSnapshot: () => serverSnapshot
  }

  function route<const TOptions>(
    options: ValidateNavigateOptions<TRouter, TOptions>,
    match?: MatchRouteOptions
  ): RouteTarget
  function route(options: NavigateOptions, match: MatchRouteOptions = {}): RouteTarget {
    return {
      get href() {
        return router.buildLocation(options).href
      },
      // A search reducer has to start from the location that matchRoute compares its result with.
      isActive: () =>
        router.matchRoute({ ...options, _fromLocation: getLocation() }, { ...match, pending: false }) !== false,
      navigate: () => router.navigate(options)
    }
  }

  return { ...adapter, route }
}
