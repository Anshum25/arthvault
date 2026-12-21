import { render, screen, fireEvent, within } from "@testing-library/react";
import ServerRequest from "../exports/ServerRequest";
import MFWatchlistManagement from "./MFWatchlistManagement";

jest.mock("../exports/ServerRequest", () => ({ __esModule: true, default: jest.fn() }));
afterEach(() => ServerRequest.mockReset());

const axis = {
  code: "120465",
  name: "Axis Large Cap Fund",
  plan: "Direct Plan",
  option: "Growth",
  fundHouse: "Axis Mutual Fund",
  category: "Equity Scheme - Large Cap Fund",
  nav: 68.12,
  navDate: "2026-12-21",
  stale: false,
  change: 0.4,
  changePct: 0.59,
  previousDate: "2026-12-18",
  returns: { "1W": 1.2, "1M": -2.5, "3M": null, "6M": null, "1Y": 14.3 },
  spark: [60, 62, 61, 68.12],
};
const old = { ...axis, code: "101234", name: "Old FMP", navDate: "2018-07-02", stale: true, changePct: null, returns: { "1W": null, "1M": null, "3M": null, "6M": null, "1Y": null }, spark: [] };
const list = (items) => ({ error: false, data: { items, marketDate: "2026-12-21", periods: ["1W", "1M", "3M", "6M", "1Y"], limits: { items: 50 } } });

test("shows each NAV with its date, returns, and empty returns as a dash", async () => {
  ServerRequest.mockResolvedValue(list([axis, old]));
  render(<MFWatchlistManagement />);
  await screen.findByText("Axis Large Cap Fund");
  const row = screen.getByText("Axis Large Cap Fund").closest("tr");
  expect(within(row).getByText("₹68.1200")).toBeInTheDocument();
  expect(within(row).getByText("21 Dec 2026")).toBeInTheDocument();
  expect(within(row).getByText("+0.59%")).toHaveClass("up");
  expect(within(row).getByText("-2.50%")).toHaveClass("down");
  expect(within(row).getByText("—")).toBeInTheDocument(); // 3M
  expect(within(row).getByRole("img", { name: /NAV trend/ })).toBeInTheDocument();
  // A scheme whose NAV stopped updating is flagged with the date.
  expect(screen.getByText("Not updated since 2 Jul 2018")).toBeInTheDocument();
  expect(screen.getByText(/latest for 21 Dec 2026/)).toBeInTheDocument();
});

test("sorts by a return column with missing values last", async () => {
  ServerRequest.mockResolvedValue(list([old, axis]));
  render(<MFWatchlistManagement />);
  await screen.findByText("Axis Large Cap Fund");
  fireEvent.click(screen.getByRole("button", { name: "1Y" }));
  const names = screen.getAllByRole("row").slice(1).map((r) => r.querySelector(".db-sym").textContent);
  expect(names).toEqual(["Axis Large Cap Fund", "Old FMP"]);
});

test("searches and adds a scheme", async () => {
  jest.useFakeTimers();
  ServerRequest.mockImplementation(async (req) => {
    if (req.method === "GET" && req.url === "/account/mf-watchlist") return list([]);
    if (req.url === "/account/mf-watchlist/search") {
      expect(req.params).toEqual({ q: "axis large", plan: "direct" });
      return { error: false, data: { marketDate: "2026-12-21", more: false, results: [{ ...axis, watching: false }] } };
    }
    if (req.method === "POST") {
      expect(req.data).toEqual({ code: "120465" });
      return list([axis]);
    }
    return { error: true, message: "unexpected" };
  });
  render(<MFWatchlistManagement />);
  await screen.findByText(/No schemes yet/);
  fireEvent.change(screen.getByLabelText("Search schemes"), { target: { value: "axis large" } });
  jest.advanceTimersByTime(350);
  jest.useRealTimers();
  fireEvent.click(await screen.findByRole("button", { name: "Add Axis Large Cap Fund" }));
  await screen.findByText("Added");
  expect(screen.getByText("1 of 50")).toBeInTheDocument();
});

test("a failed load is reported, not shown as an empty list", async () => {
  ServerRequest.mockResolvedValue({ error: true, message: "Couldn't load your watchlist" });
  render(<MFWatchlistManagement />);
  await screen.findByText("Couldn't load your watchlist");
  expect(screen.queryByText(/No schemes yet/)).toBeNull();
});
