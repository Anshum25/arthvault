import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ServerRequest from "../../exports/ServerRequest";
import ReportManagement from "./ReportManagement";
import { toCsv } from "../../exports/Csv";

jest.mock("../../exports/ServerRequest", () => ({ __esModule: true, default: jest.fn() }));
afterEach(() => ServerRequest.mockReset());

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/reports/*" element={<ReportManagement />} />
      </Routes>
    </MemoryRouter>
  );

test("csv: quotes where needed and never writes a cell a spreadsheet would run as a formula", () => {
  const csv = toCsv(
    [
      { a: "=HYPERLINK(\"x\")", b: -5, c: "a,b" },
      { a: "+91", b: null, c: "@SUM" },
    ],
    [
      { label: "A", value: (r) => r.a },
      { label: "B", value: (r) => r.b },
      { label: "C", value: (r) => r.c },
    ]
  );
  expect(csv).toBe('A,B,C\r\n"\'=HYPERLINK(""x"")",-5,"a,b"\r\n\'+91,,\'@SUM\r\n');
});

const gains = (overrides = {}) => ({
  error: false,
  data: {
    fy: "2026-27",
    currentFy: "2026-27",
    years: ["2026-27", "2025-26"],
    range: { from: "2026-04-01", to: "2027-03-31" },
    sales: [
      { symbol: "WIPRO", quantity: 30, buyDay: "2026-11-06", buyPrice: 240, sellDay: "2026-12-10", sellPrice: 262.5, proceeds: 7875, cost: 7200, gain: 675, term: "SHORT" },
      { symbol: "SBIN", quantity: 3, buyDay: null, buyPrice: null, sellDay: "2026-12-11", sellPrice: 1000, proceeds: 3000, cost: null, gain: null, term: "UNKNOWN" },
    ],
    totals: { shortTerm: 675, longTerm: 0, proceeds: 10875, costUnknownQuantity: 3, costUnknownProceeds: 3000 },
    chargesInYear: 27.88,
    skippedOrders: 0,
    yearsWithSales: ["2026-27"],
    ...overrides,
  },
});

test("capital gains: shows matched sales, and flags shares sold with no buy on record instead of treating them as free", async () => {
  ServerRequest.mockResolvedValue(gains());
  renderAt("/reports/gains");
  expect(await screen.findByText("WIPRO")).toBeInTheDocument();
  expect(screen.getAllByText("+₹675.00").length).toBeGreaterThan(0);
  expect(screen.getByText("Not on record")).toBeInTheDocument();
  expect(screen.getByText("Cost unknown")).toBeInTheDocument();
  expect(screen.getByText(/3 sold shares have no earlier buy on record/)).toBeInTheDocument();
  expect(screen.getByText(/not a tax calculation/)).toBeInTheDocument();
});

test("capital gains: choosing another year asks the server for it", async () => {
  ServerRequest.mockResolvedValue(gains());
  renderAt("/reports");
  fireEvent.change(await screen.findByLabelText("Financial year"), { target: { value: "2025-26" } });
  await waitFor(() =>
    expect(ServerRequest).toHaveBeenLastCalledWith(expect.objectContaining({ url: "/account/reports/gains", params: { fy: "2025-26" } }))
  );
});

test("orders report: dates are sent as filters, and an empty period says so", async () => {
  ServerRequest.mockResolvedValue({
    error: false,
    data: { items: [], counts: { ALL: 0, COMPLETE: 0, OPEN: 0, REJECTED: 0, CANCELLED: 0, OTHER: 0 }, totals: { bought: 0, sold: 0, charges: 0 }, filters: {}, truncated: false },
  });
  renderAt("/reports/orders");
  expect(await screen.findByText("No orders in this period.")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("From"), { target: { value: "2026-12-01" } });
  await waitFor(() =>
    expect(ServerRequest).toHaveBeenLastCalledWith(expect.objectContaining({ url: "/account/orders", params: { status: "ALL", from: "2026-12-01" } }))
  );
  expect(screen.getByRole("button", { name: "Download CSV" })).toBeDisabled();
});
