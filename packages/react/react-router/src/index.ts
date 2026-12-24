import type { RouterAdapter, RouteTarget } from "@buildkitgg/router-core"
import {
  createPath,
  parsePath,
  matchPath,
  resolvePath,
  type createMemoryRouter,
  type To,
  type NavigateOptions,
  type Path,
  type PathPattern
} from "react-router"

export { useRouteTabs, useRoutePanel } from "@buildkitgg/react-routing"

export type { RouteTarget, RouteTab, RouteTabsOptions, RoutePanelOptions } from "@buildkitgg/router-core"

type DataRouter = Pick<
  ReturnType<typeof createMemoryRouter>,
  "state" | "subscribe" | "navigate" | "createHref" | "basename"
>

export type RouteOptions = {
  to: To
  navigate?: NavigateOptions
  /**
   * A pattern to compare the current path with. By default, the route is active on the destination's exact path, with at
   * least the destination's query.
   */
  match?: string | PathPattern
  preserveSearch?: boolean
}

/** Whether the current query has every value the wanted one names, whatever else it has. */
function hasQuery(current: Partial<Path>, wanted: Path): boolean {
  const query = new URLSearchParams(current.search)

  return [...new URLSearchParams(wanted.search)].every(([name, value]) => query.getAll(name).includes(value))
}

/** Create once per router. Requires a data router (createBrowserRouter/createMemoryRouter). */
export function createRouterAdapter(router: DataRouter) {
  const serverSnapshot = createPath(router.state.location)
  const basename = (router.basename ?? "/").replace(/\/$/, "")

  const adapter: RouterAdapter = {
    subscribe: (listener) => router.subscribe(() => listener()),
    getSnapshot: () => createPath(router.state.location),
    getServerSnapshot: () => serverSnapshot
  }

  function route(options: RouteOptions): RouteTarget {
    function destination() {
      const path = resolvePath(options.to, "/")

      return options.preserveSearch && !path.search ? { ...path, search: router.state.location.search } : path
    }

    return {
      get href() {
        return router.createHref({
          ...router.state.location,
          ...destination(),
          pathname: basename + destination().pathname
        })
      },
      isActive(location = createPath(router.state.location)) {
        const current = parsePath(location)
        const pathname = (current.pathname ?? "/").slice(basename.length) || "/"

        if (options.match !== undefined) {
          return matchPath(options.match, pathname) !== null
        }

        const wanted = resolvePath(options.to, "/")

        return matchPath({ path: wanted.pathname, end: true }, pathname) !== null && hasQuery(current, wanted)
      },
      navigate: () => router.navigate(destination(), options.navigate)
    }
  }

  return { ...adapter, route }
}
