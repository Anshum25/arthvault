import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ServerRequest from "../../exports/ServerRequest";
import RaiseTicket from "./RaiseTicket";

jest.mock("../../exports/ServerRequest", () => ({ __esModule: true, default: jest.fn() }));
afterEach(() => ServerRequest.mockReset());

const limits = { filesPerMessage: 3, fileMb: 5, bodyMax: 4000, subjectMax: 120 };
const list = {
  error: false,
  data: {
    tickets: [
      { id: "TK1", topic: "Adding or withdrawing funds", subject: "Withdrawal still pending", status: "Answered", createdAt: "2026-12-17T04:42:00.000Z", updatedAt: "2026-12-17T10:10:00.000Z", messages: 2 },
      { id: "TK2", topic: "Reports and statements", subject: "Holdings statement", status: "Closed", createdAt: "2026-12-08T04:00:00.000Z", updatedAt: "2026-12-09T05:35:00.000Z", messages: 3 },
    ],
    counts: { all: 2, open: 0, answered: 1, closed: 1 },
    topics: ["Adding or withdrawing funds", "Orders and trades"],
    limits,
  },
};
const ticket = (status = "Answered") => ({
  error: false,
  data: {
    id: "TK1",
    topic: "Adding or withdrawing funds",
    subject: "Withdrawal still pending",
    status,
    createdAt: "2026-12-17T04:42:00.000Z",
    updatedAt: "2026-12-17T10:10:00.000Z",
    canReply: true,
    messages: [
      { id: 1, from: "you", body: "My withdrawal is still pending.", at: "2026-12-17T04:42:00.000Z", files: [{ id: 7, name: "funds.png", mime: "image/png", size: 20480 }] },
      { id: 2, from: "support", body: "It will reach your bank tomorrow.", at: "2026-12-17T10:10:00.000Z", files: [] },
    ],
  },
});

function mockServer(overrides = {}) {
  ServerRequest.mockImplementation(async (req) => {
    const key = `${req.method} ${req.url}`;
    if (overrides[key]) return overrides[key](req);
    if (key === "GET /account/support") return list;
    if (key === "GET /account/support/TK1") return ticket();
    return { error: true, message: `unexpected ${key}` };
  });
}

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/ticket/*" element={<RaiseTicket />} />
      </Routes>
    </MemoryRouter>
  );
}

// List first, then the selected ticket (see FamilyPortfolios.test.jsx for why this is two waits).
async function renderTicket(path = "/ticket") {
  renderAt(path);
  await screen.findByText("Your tickets");
  await screen.findByText("It will reach your bank tomorrow.");
}

test("opens the latest ticket with the conversation and attachment link", async () => {
  mockServer();
  await renderTicket();
  expect(screen.getByText("My withdrawal is still pending.")).toBeInTheDocument();
  expect(screen.getByText("Support")).toBeInTheDocument();
  const link = screen.getByRole("link", { name: "funds.png" });
  expect(link.getAttribute("href")).toMatch(/\/account\/support\/TK1\/files\/7$/);
  expect(link.getAttribute("rel")).toContain("noopener");
});

test("filters the list by status", async () => {
  mockServer();
  await renderTicket();
  fireEvent.click(screen.getByRole("tab", { name: /Closed/ }));
  expect(screen.queryByRole("button", { name: /Withdrawal still pending/ })).toBeNull();
  expect(screen.getByRole("button", { name: /Holdings statement/ })).toBeInTheDocument();
});

test("opens a new ticket and goes to it", async () => {
  let sent = null;
  mockServer({
    "POST /account/support": async (req) => {
      sent = req.data;
      return ticket("Open");
    },
  });
  renderAt("/ticket/new");
  await screen.findByText("New ticket", { selector: "h2" });
  fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "Orders and trades" } });
  fireEvent.change(screen.getByLabelText("Subject"), { target: { value: "Order missing" } });
  fireEvent.change(screen.getByLabelText(/What happened/), { target: { value: "My order from today is missing." } });
  fireEvent.click(screen.getByRole("button", { name: "Open ticket" }));
  await screen.findByText("It will reach your bank tomorrow.");
  // No files, so it's sent as plain JSON.
  expect(sent).toEqual({ topic: "Orders and trades", subject: "Order missing", message: "My order from today is missing." });
});

test("refuses files that aren't PNG, JPEG or PDF before sending", async () => {
  mockServer();
  renderAt("/ticket/new");
  await screen.findByText("New ticket", { selector: "h2" });
  const bad = new File(["hello"], "notes.txt", { type: "text/plain" });
  fireEvent.change(screen.getByTestId("file-input"), { target: { files: [bad] } });
  expect(screen.getByText("notes.txt: only PNG, JPEG or PDF files")).toBeInTheDocument();
  const good = new File(["x"], "shot.png", { type: "image/png" });
  fireEvent.change(screen.getByTestId("file-input"), { target: { files: [good] } });
  expect(screen.getByText("shot.png")).toBeInTheDocument();
});

test("closing asks first, and shows a server error instead of pretending", async () => {
  mockServer({ "POST /account/support/TK1/close": async () => ({ error: true, message: "Ticket not found" }) });
  await renderTicket("/ticket/TK1");
  fireEvent.click(screen.getByRole("button", { name: "Close ticket" }));
  fireEvent.click(screen.getByRole("button", { name: "Yes, close it" }));
  await waitFor(() => expect(screen.getByText("Ticket not found")).toBeInTheDocument());
  expect(ServerRequest).toHaveBeenCalledWith(expect.objectContaining({ method: "POST", url: "/account/support/TK1/close" }));
});
