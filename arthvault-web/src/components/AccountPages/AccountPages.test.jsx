import { render, screen, waitFor, fireEvent, within } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ServerRequest from "../../exports/ServerRequest";
import PortfolioManagement from "../PortfolioManagement/PortfolioManagement";
import TransactionManagement from "../TransactionManagement/TransactionManagement";
import FundsManagement from "../FundsManagement/FundsManagement";
import MFManagement from "../MFManagement/MFManagement";

jest.mock("../../exports/ServerRequest", () => ({ __esModule: true, default: jest.fn() }));
afterEach(() => ServerRequest.mockReset());

function renderAt(path, routePath, Component) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={routePath} element={<Component />} />
      </Routes>
    </MemoryRouter>
  );
}

// --- Portfolio -------------------------------------------------------------------------------

const holding = (o) => ({ quantity: 10, avgCost: 100, invested: 1000, close: null, closeDate: null, value: null, pnl: null, pnlPct: null, weight: null, orders: 1, firstBought: "2026-11-01", lastTraded: "2026-11-01", ...o });

test("portfolio: priced holdings are valued; an unpriced one is shown at cost and flagged", async () => {
  ServerRequest.mockResolvedValue({
    error: false,
    data: {
      holdings: {
        ok: true,
        data: {
          items: [
            holding({ symbol: "TCS", close: 2540, closeDate: "2026-12-18", value: 25400, pnl: -864, pnlPct: -2.76, weight: 100 }),
            holding({ symbol: "NOPRICE" }),
          ],
          totals: { count: 2, priced: 1, unpriced: 1, costUnknown: 0, invested: 2000, value: 25400, pnl: -864, pnlPct: -2.76, priceDates: ["2026-12-18"] },
        },
      },
      allocation: { ok: true, data: { slices: [{ symbol: "TCS", weight: 100, value: 25400 }], best: { symbol: "TCS", pnlPct: -2.76 }, worst: null, gainers: 0, losers: 1 } },
      orderHistoryLoaded: true,
    },
  });
  renderAt("/portfolio/view", "/portfolio/*", PortfolioManagement);

  expect(await screen.findByText("NOPRICE")).toBeInTheDocument();
  expect(screen.getByText("Not priced")).toBeInTheDocument();
  expect(screen.getByText(/1 holding has no closing price/)).toBeInTheDocument();
  expect(screen.getByText("1 of 2 holdings priced")).toBeInTheDocument();
  expect(screen.getAllByText("-₹864.00").length).toBeGreaterThan(0);
  expect(screen.getByText(/Valued at NSE closing prices · 18 Dec 2026/)).toBeInTheDocument();
  expect(ServerRequest).toHaveBeenCalledWith(expect.objectContaining({ method: "GET", url: "/account/portfolio" }));
});

test("portfolio: a failed holdings section says so instead of showing zeros", async () => {
  ServerRequest.mockResolvedValue({ error: false, data: { holdings: { ok: false }, allocation: { ok: false }, orderHistoryLoaded: false } });
  renderAt("/portfolio", "/portfolio/*", PortfolioManagement);
  expect(await screen.findByText(/Couldn't load holdings/)).toBeInTheDocument();
  expect(screen.queryByText("₹0.00")).not.toBeInTheDocument();
});

// --- Orders ----------------------------------------------------------------------------------

const ordersData = (items, counts) => ({
  error: false,
  data: {
    items,
    counts: counts || { ALL: items.length, COMPLETE: 0, OPEN: 0, REJECTED: 0, CANCELLED: 0, OTHER: 0 },
    totals: { bought: 0, sold: 0, charges: 0 },
    filters: {},
    truncated: false,
  },
});
const order = (o) => ({ id: 1, ref: "R1", at: "2026-12-19T09:32:00.000Z", tradeDate: null, symbol: "LT", name: "Larsen & Toubro", side: "BUY", quantity: 5, product: "CNC", type: "LIMIT", limitPrice: 4290, triggerPrice: null, executedPrice: null, value: 21450, charges: null, net: null, exchangeRef: null, status: "Accepted", group: "OPEN", ...o });

test("orders: an accepted order shows its limit price and status, never an executed price", async () => {
  ServerRequest.mockResolvedValue(ordersData([order()], { ALL: 1, COMPLETE: 0, OPEN: 1, REJECTED: 0, CANCELLED: 0, OTHER: 0 }));
  renderAt("/transaction", "/transaction/*", TransactionManagement);

  const row = (await screen.findByText("LT")).closest("tr");
  expect(within(row).getByText("₹4,290.00")).toBeInTheDocument();
  expect(within(row).getByText("LIMIT")).toBeInTheDocument();
  expect(within(row).getByText("Accepted")).toBeInTheDocument();
  expect(within(row).queryByText("Executed")).not.toBeInTheDocument();

  fireEvent.click(row);
  expect(screen.getByText("Not executed")).toBeInTheDocument();
});

test("orders: the symbol filter from the URL and the status tab are sent to the server", async () => {
  ServerRequest.mockResolvedValue(ordersData([]));
  renderAt("/transaction?q=TCS", "/transaction/*", TransactionManagement);
  await screen.findByText("No orders match these filters.");
  expect(ServerRequest).toHaveBeenLastCalledWith(expect.objectContaining({ url: "/account/orders", params: expect.objectContaining({ q: "TCS", status: "ALL" }) }));

  fireEvent.click(screen.getByRole("tab", { name: /Rejected/ }));
  await waitFor(() => expect(ServerRequest).toHaveBeenLastCalledWith(expect.objectContaining({ params: expect.objectContaining({ status: "REJECTED", q: "TCS" }) })));
});

// --- Funds -----------------------------------------------------------------------------------

const fundsData = {
  error: false,
  data: {
    cash: { ok: true, data: { ledger: { balance: 55145.25, remarks: null }, managed: null } },
    ledger: { ok: true, data: [{ id: 1, remarks: "Opening", balance: 55145.25 }] },
    requests: { ok: true, data: [{ id: 11, at: "2026-12-18T10:50:00.000Z", type: "PAYOUT", amount: 10000, utr: null, bankAccount: "•••• 1234", status: "Pending", group: "PENDING" }] },
    withdraw: { available: 45145.25, pending: 10000, bankAccount: "•••• 1234" },
    limits: { min: 100, max: 10000000 },
  },
};

test("funds: an add-funds request is sent only after it is confirmed", async () => {
  ServerRequest.mockImplementation(async (req) =>
    req.method === "POST" ? { error: false, data: { id: 12, type: "PAYIN", amount: 2500, utr: "ABC123XYZ", status: "Pending" } } : fundsData
  );
  renderAt("/funds", "/funds/*", FundsManagement);

  fireEvent.change(await screen.findByLabelText("Amount (₹)"), { target: { value: "2500" } });
  fireEvent.change(screen.getByLabelText("UTR / reference number"), { target: { value: "abc123xyz" } });
  fireEvent.click(screen.getByRole("button", { name: "Review request" }));
  expect(ServerRequest.mock.calls.some(([r]) => r.method === "POST")).toBe(false);
  expect(screen.getByText(/No money moves from this page/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Yes, record request" }));
  expect(await screen.findByText(/recorded as Pending/)).toBeInTheDocument();
  const post = ServerRequest.mock.calls.find(([r]) => r.method === "POST")[0];
  expect(post).toEqual(expect.objectContaining({ url: "/account/funds/request", data: { type: "payin", amount: "2500", utr: "abc123xyz" } }));
});

test("funds: a withdrawal above the available amount can't be reviewed", async () => {
  ServerRequest.mockResolvedValue(fundsData);
  renderAt("/funds", "/funds/*", FundsManagement);
  fireEvent.click(await screen.findByRole("tab", { name: "Withdraw" }));
  fireEvent.change(screen.getByLabelText("Amount (₹)"), { target: { value: "45145.26" } });
  expect(screen.getByText("You can withdraw up to ₹45,145.25.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Review request" })).toBeDisabled();
});

test("funds: a server refusal is shown and nothing is reported as recorded", async () => {
  ServerRequest.mockImplementation(async (req) => (req.method === "POST" ? { error: true, status: 409, message: "A request with this UTR number already exists" } : fundsData));
  renderAt("/funds", "/funds/*", FundsManagement);
  fireEvent.change(await screen.findByLabelText("Amount (₹)"), { target: { value: "500" } });
  fireEvent.change(screen.getByLabelText("UTR / reference number"), { target: { value: "USEDUTR1" } });
  fireEvent.click(screen.getByRole("button", { name: "Review request" }));
  fireEvent.click(screen.getByRole("button", { name: "Yes, record request" }));
  expect(await screen.findByText("A request with this UTR number already exists")).toBeInTheDocument();
  expect(screen.queryByText(/recorded as Pending/)).not.toBeInTheDocument();
});

// --- Mutual funds ----------------------------------------------------------------------------

const mfData = {
  error: false,
  data: {
    holdings: {
      items: [{ scheme: "FLEXI", isin: null, name: null, folios: ["F1"], units: 188.7241, invested: 15000, avgNav: 79.4811, lastTransactionNav: 81, lastTransactionAt: "2026-11-05", nav: null, value: null, pnl: null }],
      totals: { count: 1, invested: 15000, valued: 0, value: null, pnl: null },
    },
    sips: [{ scheme: "FLEXI", isin: null, name: null, folio: "F1", amount: 5000, allotted: 3, pending: 1, failed: 0, invested: 15000, firstAt: "2026-09-05", lastAt: "2026-12-05" }],
    orders: [],
    sources: { schemeNames: true, nav: true, navDated: false },
  },
};

test("mutual funds: without NAV data there is no value, and the last order NAV is only a reference", async () => {
  ServerRequest.mockResolvedValue(mfData);
  renderAt("/mf/portfolio", "/mf/*", MFManagement);
  expect(await screen.findByText("No NAV data loaded")).toBeInTheDocument();
  expect(screen.getByText(/Current NAVs aren't loaded for any scheme/)).toBeInTheDocument();
  expect(screen.getByText("Not loaded")).toBeInTheDocument();
  expect(screen.getByText(/Last order ₹81.00/)).toBeInTheDocument();
});

test("mutual funds: the SIP tab follows the URL", async () => {
  ServerRequest.mockResolvedValue(mfData);
  renderAt("/mf/sip", "/mf/*", MFManagement);
  expect(await screen.findByText(/3 allotted · 1 pending/)).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: "SIPs" })).toHaveAttribute("aria-selected", "true");
});
