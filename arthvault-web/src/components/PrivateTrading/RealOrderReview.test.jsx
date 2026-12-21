import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { RealOrderReview } from "./OrderPanels";
import { api, ApiError } from "./api";

// The API module is mocked: these tests never reach the server or the broker.
jest.mock("./api", () => {
  const actual = jest.requireActual("./api");
  return { ...actual, api: { confirm: jest.fn(), order: jest.fn() } };
});

const review = () => ({
  id: "0123456789abcdef",
  account: "A1****67",
  exchange: "NSE",
  symbol: "RELIANCE",
  name: "RELIANCE",
  side: "BUY",
  quantity: 2,
  price: "2500.10",
  orderValue: 5000.2,
  charges: { total: 15.42, breakup: [] },
  quote: { lastPrice: 2500, exchangeTime: null, receivedAt: new Date().toISOString() },
  warnings: [],
  reviewHash: "h".repeat(64),
  confirmationPhrase: "BUY 2 RELIANCE",
  reviewExpiresAt: new Date(Date.now() + 60000).toISOString(),
});

afterEach(() => jest.clearAllMocks());

test("shows every order detail and stays locked until the exact phrase is typed", () => {
  render(<RealOrderReview review={review()} onClose={() => {}} onDone={() => {}} />);
  expect(screen.getByText(/REAL ORDER/)).toBeTruthy();
  for (const text of ["A1****67 (Angel One)", "NSE · cash equity", "BUY", "2 shares", "₹2,500.10", "₹15.42 (from Angel One)"]) {
    expect(screen.getByText(text)).toBeTruthy();
  }
  const button = screen.getByRole("button", { name: /Place real BUY order/ });
  expect(button.disabled).toBe(true);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "buy 2 reliance" } });
  expect(button.disabled).toBe(false); // input is upper-cased to the exact phrase
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "BUY 3 RELIANCE" } });
  expect(button.disabled).toBe(true);
});

test("a double tap sends one confirmation", async () => {
  let resolve;
  api.confirm.mockImplementation(() => new Promise((r) => (resolve = r)));
  render(<RealOrderReview review={review()} onClose={() => {}} onDone={() => {}} />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "BUY 2 RELIANCE" } });
  const button = screen.getByRole("button", { name: /Place real BUY order/ });
  fireEvent.click(button);
  fireEvent.click(button);
  fireEvent.click(button);
  expect(api.confirm).toHaveBeenCalledTimes(1);
  await act(async () => resolve({ ...review(), state: "PENDING", brokerOrderId: "B1" }));
  expect(screen.getByText(/Accepted by broker, open \(not filled\)/)).toBeTruthy();
});

test("a timeout is shown as unknown and never retried automatically", async () => {
  jest.useFakeTimers();
  api.confirm.mockRejectedValue(new ApiError("No response from the server", "NETWORK", 0, true));
  api.order.mockResolvedValue({ ...review(), state: "UNCONFIRMED" });
  render(<RealOrderReview review={review()} onClose={() => {}} onDone={() => {}} />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "BUY 2 RELIANCE" } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /Place real BUY order/ }));
  });
  expect(screen.getByText(/may or may not have reached Angel One. Do not place it again/)).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(3100);
  });
  expect(api.order).toHaveBeenCalled();
  expect(api.confirm).toHaveBeenCalledTimes(1);
  jest.useRealTimers();
});
