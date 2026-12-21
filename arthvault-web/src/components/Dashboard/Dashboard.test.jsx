import { render, screen, waitFor } from "@testing-library/react";
import Dashboard from "./Dashboard";
import ServerRequest from "../../exports/ServerRequest";

jest.mock("../../exports/ServerRequest", () => ({ __esModule: true, default: jest.fn() }));

const ok = (data) => ({ ok: true, data });
const base = {
  accountCode: "DEMO0001",
  generatedAt: "2026-12-21T06:00:00.000Z",
  market: { phase: "OPEN", reason: "Normal market", calendarLoaded: false },
  cash: ok({ ledger: { balance: 2500.5, remarks: null }, managed: null }),
  activity: { stockOrders: ok([]), mfOrders: ok([]), fundRequests: ok([]) },
  watchlist: ok([{ symbol: "IGL", close: null, closeDate: null }]),
};

afterEach(() => ServerRequest.mockReset());

test("shows totals, prices with dates, and marks unpriced holdings without valuing them", async () => {
  ServerRequest.mockResolvedValue({
    error: false,
    data: {
      ...base,
      holdings: ok({
        items: [
          { symbol: "INFY", quantity: 10, avgCost: 1500, invested: 15000, close: 1600, closeDate: "2026-12-18", value: 16000, pnl: 1000, pnlPct: 6.67 },
          { symbol: "TCS", quantity: 12, avgCost: 2612, invested: 31344, close: 2540, closeDate: "2026-12-18", value: 30480, pnl: -864, pnlPct: -2.76 },
          { symbol: "NOPRICE", quantity: 5, avgCost: 100, invested: 500, close: null, closeDate: null, value: null, pnl: null, pnlPct: null },
        ],
        totals: { count: 2, priced: 1, unpriced: 1, costUnknown: 0, invested: 15500, value: 16000, pnl: 1000, pnlPct: 6.67, priceDates: ["2026-12-18"] },
      }),
    },
  });
  render(<Dashboard />);

  expect(await screen.findByText("INFY")).toBeInTheDocument();
  expect(screen.getByText("₹15,500.00")).toBeInTheDocument();
  expect(screen.getAllByText("₹16,000.00").length).toBeGreaterThan(0);
  expect(screen.getByText("1 of 2 holdings priced")).toBeInTheDocument();
  expect(screen.getByText(/1 holding has no closing price/)).toBeInTheDocument();
  expect(screen.getAllByText("Not priced").length).toBe(2); // NOPRICE row + IGL watchlist
  expect(screen.getByText("₹2,500.50")).toBeInTheDocument();
  expect(screen.getByText("NSE · Market open")).toBeInTheDocument();
  expect(screen.getByText("-₹864.00")).toBeInTheDocument(); // minus before the rupee sign
});

test("empty account shows empty states, not zero values", async () => {
  ServerRequest.mockResolvedValue({
    error: false,
    data: {
      ...base,
      cash: ok({ ledger: null, managed: null }),
      watchlist: ok([]),
      holdings: ok({ items: [], totals: { count: 0, priced: 0, unpriced: 0, costUnknown: 0, invested: 0, value: null, pnl: null, pnlPct: null, priceDates: [] } }),
    },
  });
  render(<Dashboard />);

  expect(await screen.findByText(/No holdings are recorded/)).toBeInTheDocument();
  expect(screen.getByText("No cash records")).toBeInTheDocument();
  expect(screen.getByText("Your watchlist is empty.")).toBeInTheDocument();
  expect(screen.getByText("No orders or fund requests yet.")).toBeInTheDocument();
});

test("a failed section says so instead of showing data", async () => {
  ServerRequest.mockResolvedValue({
    error: false,
    data: {
      ...base,
      holdings: { ok: false, error: "Couldn't load this section" },
      activity: { stockOrders: { ok: false }, mfOrders: ok([]), fundRequests: ok([{ kind: "FUNDS", at: "2026-12-19T03:58:52.000Z", title: "Add funds request", detail: null, amount: 100, status: "Pending" }]) },
    },
  });
  render(<Dashboard />);

  expect(await screen.findByText(/Couldn't load holdings/)).toBeInTheDocument();
  expect(screen.getByText(/Couldn't load stock orders/)).toBeInTheDocument();
  expect(screen.getByText("Add funds request")).toBeInTheDocument();
});

test("request failure shows an error", async () => {
  ServerRequest.mockResolvedValue({ error: true, message: "Unauthorized: Invalid Token" });
  render(<Dashboard />);
  await waitFor(() => expect(screen.getByText("Unauthorized: Invalid Token")).toBeInTheDocument());
});
