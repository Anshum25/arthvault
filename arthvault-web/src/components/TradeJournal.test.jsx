import React from "react";
import {render,screen,fireEvent} from "@testing-library/react";
import TradeJournal from "./TradeJournal";

test("imports trades within the browser, renders FIFO values and clears the session", async () => {
  const fetchBefore=global.fetch;
  global.fetch=jest.fn();
  try {
    render(<TradeJournal />);
    const csv="date,symbol,side,quantity,price,charges\n2026-12-01,DEMO,BUY,1,100,2\n2026-12-02,DEMO,SELL,1,120,2";
    const file={name:"fixture.csv",size:csv.length,text:async()=>csv};
    fireEvent.change(screen.getByLabelText("Tradebook CSV"),{target:{files:[file]}});
    await screen.findByRole("heading",{name:"Trade history"});
    expect(screen.getByText("₹16.00")).toBeTruthy();
    expect(screen.getAllByText("DEMO")).toHaveLength(2);
    expect(global.fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button",{name:"Clear session"}));
    expect(screen.queryByRole("heading",{name:"Trade history"})).toBeNull();
  } finally { global.fetch=fetchBefore; }
});
