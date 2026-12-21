# ArthVault trade journal

Open the existing ArthVault account dashboard, then choose **Trade Journal** from the menu
(or visit `/account/trade-journal` after signing in).
On mobile, find it in **More**. This is part of ArthVault Web, not a separate app.

- Download the CSV template or use a matching cash-equity tradebook. Required columns:
  date, symbol, side, quantity, price. Charges, exchange, product and execution ID are
  optional. Use **total per-execution charges**, not a duplicated contract-note total.
  This is not a certified adapter for every broker export. Populate the template if headers
  or file format differ. Import one account and one currency (INR) at a time.
- Use YYYY-MM-DD or DD/MM/YYYY (optional 24-hour time). Without time, file order breaks
  ties. Keep exchange labels consistent. Derivatives and declared intraday segments are
  out of scope. For FIFO accuracy include opening buys and all history, and separately
  verify corporate actions. Unmatched sells and invalid rows are flagged; no fabricated cost
  basis or taxes. Missing per-trade charges are never treated as zero for net P&L.
- Files are processed in browser memory, not uploaded, persisted or sent to any API. Clear
  the session or leave the page to discard it. The enclosing ArthVault login works as before.
- Verify the parser with `node --test test/trade-journal.test.cjs`.
  The existing SmartAPI private route, credentials and real order controls are unchanged.
  Nothing has been deployed. Public release remains a separate step.
