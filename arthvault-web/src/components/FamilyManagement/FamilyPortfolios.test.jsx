import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ServerRequest from "../../exports/ServerRequest";
import FamilyPortfolios from "./FamilyPortfolios";

jest.mock("../../exports/ServerRequest", () => ({ __esModule: true, default: jest.fn() }));
afterEach(() => ServerRequest.mockReset());

const list = {
  error: false,
  data: {
    portfolios: [{ id: "FP1", name: "Sharma family", includeSelf: true, members: [{ account: "M1", name: "Asha" }], pendingInvites: 0 }],
    sharedWithMe: [{ id: "FP9", name: "Verma family", ownerName: "Ravi Verma" }],
    limits: {},
  },
};
const details = {
  error: false,
  data: {
    id: "FP1",
    name: "Sharma family",
    includeSelf: true,
    members: [
      { account: "ME", name: "Me", self: true, ok: true, invested: 1000, value: 1100, pnl: 100, holdings: 1 },
      { account: "M1", name: "Asha", self: false, ok: true, invested: 500, value: 450, pnl: -50, holdings: 1 },
    ],
    holdings: [{ symbol: "TCS", quantity: 3, invested: 1500, close: 516.67, closeDate: "2026-12-18", value: 1550, pnl: 50, holders: 2 }],
    totals: { accounts: 2, loaded: 2, invested: 1500, value: 1550, pnl: 50, priced: 1, unpriced: 0, priceDates: ["2026-12-18"] },
  },
};

function mockServer(overrides = {}) {
  ServerRequest.mockImplementation(async (req) => {
    const key = `${req.method} ${req.url}`;
    if (overrides[key]) return overrides[key](req);
    if (key === "GET /account/family") return list;
    if (key === "GET /account/family/FP1") return details;
    return { error: true, message: `unexpected ${key}` };
  });
}

// The page loads in two steps (list, then the selected portfolio). This Testing Library version
// runs findBy inside act(), which holds React effects until it returns, so wait for each step
// separately: the details request starts once the first wait ends.
async function renderPage(path = "/family") {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/family/*" element={<FamilyPortfolios />} />
      </Routes>
    </MemoryRouter>
  );
  await screen.findByText("Your family portfolios");
  await screen.findByText("Combined holdings");
}

test("shows the first portfolio's combined holdings and members", async () => {
  mockServer();
  await renderPage();
  expect(screen.getByText("Asha")).toBeInTheDocument();
  const row = screen.getByText("TCS").closest("tr");
  expect(within(row).getByText("₹1,550.00")).toBeInTheDocument();
  expect(screen.getByText("Verma family")).toBeInTheDocument();
});

test("adding a member: send a code, then enter the code they share", async () => {
  const calls = [];
  mockServer({
    "POST /account/family/FP1/invite": (req) => (calls.push(req), { error: false, data: { inviteId: 7, memberName: "Neel", sentTo: "ne••@example.com", expiresInMinutes: 10 } }),
    "POST /account/family/FP1/verify": (req) => (calls.push(req), { error: false, data: { added: true, account: "M2" } }),
  });
  await renderPage("/family/FP1");
  fireEvent.change(await screen.findByLabelText("Their email"), { target: { value: "neel@example.com" } });
  fireEvent.change(screen.getByLabelText("Their PAN"), { target: { value: "abcde1234f" } });
  fireEvent.click(screen.getByRole("button", { name: "Send code" }));

  expect(await screen.findByText(/A code was sent to Neel at ne••@example.com/)).toBeInTheDocument();
  expect(calls[0].data).toEqual({ email: "neel@example.com", pan: "ABCDE1234F" });
  fireEvent.change(screen.getByLabelText("Code from Neel"), { target: { value: "12a3456" } });
  fireEvent.click(screen.getByRole("button", { name: "Add member" }));
  expect(await screen.findByText("Neel was added.")).toBeInTheDocument();
  expect(calls[1].data).toEqual({ inviteId: 7, code: "123456" });
});

test("a wrong code is reported and the member is not shown as added", async () => {
  mockServer({
    "POST /account/family/FP1/invite": () => ({ error: false, data: { inviteId: 7, memberName: "Neel", sentTo: "ne••@example.com", expiresInMinutes: 10 } }),
    "POST /account/family/FP1/verify": () => ({ error: true, status: 400, message: "That code isn't right. 4 tries left." }),
  });
  await renderPage("/family/FP1");
  fireEvent.change(await screen.findByLabelText("Their email"), { target: { value: "neel@example.com" } });
  fireEvent.change(screen.getByLabelText("Their PAN"), { target: { value: "ABCDE1234F" } });
  fireEvent.click(screen.getByRole("button", { name: "Send code" }));
  fireEvent.change(await screen.findByLabelText("Code from Neel"), { target: { value: "000000" } });
  fireEvent.click(screen.getByRole("button", { name: "Add member" }));
  expect(await screen.findByText("That code isn't right. 4 tries left.")).toBeInTheDocument();
  expect(screen.queryByText(/was added/)).not.toBeInTheDocument();
});

test("removing a member and leaving a shared portfolio both ask first", async () => {
  const deleted = [];
  mockServer({
    "DELETE /account/family/FP1/members/M1": (req) => (deleted.push(req.url), { error: false, data: { removed: true } }),
    "POST /account/family/FP9/leave": (req) => (deleted.push(req.url), { error: false, data: { left: true } }),
  });
  await renderPage("/family/FP1");
  fireEvent.click(await screen.findByRole("button", { name: "Remove" }));
  expect(deleted).toEqual([]);
  fireEvent.click(screen.getByRole("button", { name: "Remove member" }));
  await waitFor(() => expect(deleted).toEqual(["/account/family/FP1/members/M1"]));

  fireEvent.click(screen.getByRole("button", { name: "Leave…" }));
  expect(deleted.length).toBe(1);
  fireEvent.click(screen.getByRole("button", { name: "Leave" }));
  await waitFor(() => expect(deleted[1]).toBe("/account/family/FP9/leave"));
});
