import { createRootRoute, createRoute, createRouter, createMemoryHistory, RouterProvider } from "@tanstack/react-router"
import { act, cleanup, render, renderHook, screen } from "@testing-library/react"
import { afterEach, expect, it } from "vite-plus/test"
import { createRouterAdapter, useRoutePanel, useRouteTabs } from "./index.js"

afterEach(cleanup)

function setup() {
  const root = createRootRoute()
  const people = createRoute({ getParentRoute: () => root, path: "/people" })
  const detail = createRoute({ getParentRoute: () => root, path: "/people/$id" })
  const other = createRoute({ getParentRoute: () => root, path: "/other" })

  return createRouter({
    routeTree: root.addChildren([people, detail, other]),
    history: createMemoryHistory({ initialEntries: ["/people/42"] })
  })
}

it("uses native typed routes, params, direct-link dismissal and external navigation", async () => {
  const router = setup()
  await router.load()
  const adapter = createRouterAdapter(router)
  const people = adapter.route({ to: "/people" })
  const detail = adapter.route({ to: "/people/$id", params: { id: "42" } })

  const { result, unmount } = renderHook(() => ({
    panel: useRoutePanel(adapter, { route: detail, closeTo: people }),
    tabs: useRouteTabs(adapter, { tabs: [{ id: "people", route: adapter.route({ to: "/people" }, { fuzzy: true }) }] })
  }))

  expect(detail.href).toBe("/people/42")
  expect(adapter.getServerSnapshot()).toBe("/people/42")
  expect(result.current.panel.isOpen).toBe(true)
  expect(result.current.tabs.activeTab).toBe("people")
  await act(() => result.current.panel.close())
  expect(result.current.panel.isOpen).toBe(false)
  await act(() => result.current.panel.open())
  expect(result.current.panel.isOpen).toBe(true)
  await act(() => router.navigate({ to: "/other" }))
  expect(result.current.tabs.activeTab).toBeUndefined()
  unmount()
})

it("validates destinations and required params against the supplied router type", () => {
  const adapter = createRouterAdapter(setup())

  // @ts-expect-error Unknown route must be rejected.
  adapter.route({ to: "/missing" })
  // @ts-expect-error Required route params must be supplied.
  adapter.route({ to: "/people/$id" })
  // @ts-expect-error Param names must match the route.
  adapter.route({ to: "/people/$id", params: { wrong: "42" } })
  expect(adapter.route({ to: "/people" }).href).toBe("/people")
})

type BookingsSearch = { tab?: "past" | "cancelled" | undefined; person?: string | undefined }

it("follows tabs that share a path and differ in their search", async () => {
  const root = createRootRoute()

  const bookings = createRoute({
    getParentRoute: () => root,
    path: "/bookings",
    validateSearch: ({ tab, person }): BookingsSearch => ({
      tab: tab === "past" || tab === "cancelled" ? tab : undefined,
      person: person === "ada" ? person : undefined
    }),
    component: Bookings
  })

  const router = createRouter({
    routeTree: root.addChildren([bookings]),
    history: createMemoryHistory({ initialEntries: ["/bookings"] })
  })

  const adapter = createRouterAdapter(router)

  function tab(id: "past" | "cancelled" | undefined) {
    return adapter.route({ to: "/bookings", search: (previous: BookingsSearch) => ({ ...previous, tab: id }) })
  }

  let hasLostTab = false

  // The page reads the search itself, so it renders once with the new address before the navigation completes.
  function Bookings() {
    const { person = "everyone" } = bookings.useSearch()

    const { activeTab, select } = useRouteTabs(adapter, {
      tabs: [
        { id: "past", route: tab("past") },
        { id: "cancelled", route: tab("cancelled") },
        { id: "upcoming", route: tab(undefined) }
      ]
    })

    hasLostTab ||= activeTab === undefined

    return (
      <>
        <p>
          {activeTab} for {person}
        </p>
        <button onClick={() => void select("past")}>past</button>
        <button onClick={() => void select("cancelled")}>cancelled</button>
        <button onClick={() => void select("upcoming")}>upcoming</button>
      </>
    )
  }

  render(<RouterProvider router={router} />)
  expect(await screen.findByText("upcoming for everyone")).toBeTruthy()

  for (const name of ["past", "cancelled", "upcoming", "past"]) {
    await act(async () => screen.getByRole("button", { name }).click())
    expect(await screen.findByText(`${name} for everyone`)).toBeTruthy()
  }

  await act(() => router.navigate({ to: "/bookings", search: { tab: "past", person: "ada" } }))
  expect(await screen.findByText("past for ada")).toBeTruthy()
  await act(async () => screen.getByRole("button", { name: "upcoming" }).click())
  expect(await screen.findByText("upcoming for ada")).toBeTruthy()
  await act(async () => router.history.back())
  expect(await screen.findByText("past for ada")).toBeTruthy()
  expect(hasLostTab).toBe(false)
})
