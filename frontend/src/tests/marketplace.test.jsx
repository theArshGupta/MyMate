import { afterEach, expect, test, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "../app-store";
import { api } from "../app-store/api";
import App from "../App";
import { money } from "../utils";
const sample = {
  _id: "demo",
  name: "Rahul Sharma",
  designation: "Engineer",
  company: "Razorpay",
  skills: ["Java", "React"],
  specializations: ["Backend development"],
  services: [
    {
      _id: "java",
      category: "Mock interview",
      skills: ["Java"],
      title: "Java mock interview",
      duration: 60,
      price: 100000,
    },
  ],
  price: 100000,
  years: 8,
  demo: true,
  languages: ["English"],
  rating: 5,
  reviewCount: 2,
};
const NativeRequest = globalThis.Request;
vi.mock("socket.io-client", () => ({
  io: () => ({ on: vi.fn(), disconnect: vi.fn() }),
}));
function mount(path, signedIn = false) {
  vi.stubGlobal("scrollTo", () => {});
  vi.stubGlobal(
    "Request",
    class extends NativeRequest {
      constructor(url, options) {
        super(
          typeof url === "string" ? new URL(url, "http://localhost") : url,
          options,
        );
      }
    },
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async (req) => {
      const path = new URL(req.url).pathname;
      if (signedIn) {
        const state = {
          "auth/session": {
            name: "Arsh",
            _id: "learner",
            zone: "Asia/Kolkata",
          },
          "mentors/me": null,
          notifications: { items: [], unread: 0 },
          config: { mode: "simulation", cutoff: 24 },
          "payments/b1/order": { mode: "simulation", amount: 100000 },
          "payments/b1/simulate": { status: "CONFIRMED" },
          bookings:
            req.method === "POST"
              ? {
                  _id: "b1",
                  title: "Java mock interview",
                  price: 100000,
                  start: "2030-01-02T07:00:00.000Z",
                  expires: new Date(Date.now() + 600000),
                }
              : { items: [] },
        };
        const key = path.replace("/api/v1/", "");
        if (Object.hasOwn(state, key))
          return Response.json({ success: true, data: state[key] });
      }
      const data = path.endsWith("/session")
        ? null
        : path.endsWith("/mentors")
          ? { items: [sample], total: 1, limit: 9 }
          : path.endsWith("/mentors/demo")
            ? sample
            : path.endsWith("/reviews")
              ? { items: [] }
              : ["2030-01-02T07:00:00.000Z"];
      return Response.json({ success: true, data });
    }),
  );
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  );
}
afterEach(() => {
  cleanup();
  store.dispatch(api.util.resetApiState());
  vi.unstubAllGlobals();
});
test("discovery, server filter, profile and protected booking", async () => {
  mount("/");
  await screen.findByText("Rahul Sharma");
  expect(screen.getByText(money(100000))).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Mock interview" }));
  await screen.findByText(/category · Mock interview/);
  fireEvent.click(await screen.findByText("View profile"));
  await screen.findByText("Java mock interview");
  fireEvent.click(await screen.findByText("Book session"));
  await screen.findByText("Welcome back");
});
test("registration validation stops invalid password before transport", async () => {
  mount("/login");
  fireEvent.click(await screen.findByText(/New to MyMate/));
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  expect((await screen.findAllByRole("alert")).length).toBeGreaterThan(0);
  expect(fetch.mock.calls.some(([req]) => req.method === "POST")).toBe(false);
});
test("signed-in learner sees required PDF, selects time and uses the labelled simulation", async () => {
  mount("/book/demo/java", true);
  const file = await screen.findByLabelText(/PDF/);
  expect(file.required).toBe(true);
  fireEvent.click(await screen.findByRole("button", { name: /12:30/ }));
  for (const field of ["Target role", "Experience level", "Focus topics"])
    fireEvent.change(screen.getByLabelText(field), {
      target: { value: "Java" },
    });
  fireEvent.change(file, {
    target: {
      files: [new File(["test"], "test.pdf", { type: "application/pdf" })],
    },
  });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.submit(screen.getByText(/Reserve for 10 minutes/).closest("form"));
  const pay = await screen.findByText(/Simulate payment/);
  fireEvent.click(pay);
  await screen.findByText("Session confirmed");
  expect(
    fetch.mock.calls.some(([req]) => req.url.endsWith("/payments/b1/simulate")),
  ).toBe(true);
});
