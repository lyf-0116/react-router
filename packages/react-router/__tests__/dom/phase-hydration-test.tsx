import "@testing-library/jest-dom";
import { render } from "@testing-library/react";
import * as React from "react";
import {
  Outlet,
  RouterProvider,
  createMemoryRouter,
  useLoaderData,
} from "../../index";
import getHtml from "../utils/getHtml";

describe("router phase during hydration", () => {
  it("starts idle and renders content directly when all hydration data is present", () => {
    let router = createMemoryRouter(
      [
        {
          id: "root",
          path: "/",
          loader: () => "ROOT",
          Component() {
            let data = useLoaderData() as string;
            return (
              <>
                <h1>{`Home - ${data}`}</h1>
                <Outlet />
              </>
            );
          },
          children: [
            {
              id: "index",
              index: true,
              loader: () => "INDEX",
              HydrateFallback: () => <p>Should not render</p>,
              Component() {
                let data = useLoaderData() as string;
                return <h2>{`Index - ${data}`}</h2>;
              },
            },
          ],
        },
      ],
      {
        initialEntries: ["/"],
        hydrationData: {
          loaderData: {
            root: "HYDRATED ROOT",
            index: "HYDRATED INDEX",
          },
        },
      },
    );

    let { container } = render(<RouterProvider router={router} />);

    // No loading navigation and no hydration phase on the first frame, so the
    // server HTML is reused rather than flashing a HydrateFallback.
    expect(router.state.navigation.state).toBe("idle");
    expect(router.state.phase).toBe("idle");
    expect(router.state.renderFallback).toBe(false);
    expect(getHtml(container)).toMatchInlineSnapshot(`
      "<div>
        <h1>
          Home - HYDRATED ROOT
        </h1>
        <h2>
          Index - HYDRATED INDEX
        </h2>
      </div>"
    `);
  });
});
