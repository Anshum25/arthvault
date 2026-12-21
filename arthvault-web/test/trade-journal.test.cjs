const test=require("node:test");
const assert=require("node:assert/strict");
const {TEMPLATE,analyzeTradeCsv}=require("../src/exports/tradeJournal");
test("sorts timestamps and allocates buy/sell charges against the matched portions",()=>{
 const report=analyzeTradeCsv(TEMPLATE+
 "2026-12-03,TEST-EQ,SELL,5,125,10,NSE,CNC,T3\n"+
 "2026-12-01,TEST,BUY,4,100,8,NSE,CNC,T1\n"+
 "2026-12-02,TEST,BUY,4,110,4,NSE,CNC,T2\n");
 assert.equal(report.gross,115); assert.equal(report.net,96); assert.equal(report.open,3); assert.equal(report.knownCharges,22);
});
test("leaves net blank if fees are missing and never invents a purchase for an unmatched sell",()=>{
 const report=analyzeTradeCsv("date,symbol,side,quantity,price\n01/12/2026,X,BUY,1,10\n02/12/2026,X,SELL,3,20");
 assert.equal(report.gross,10);assert.equal(report.net,null);assert.equal(report.unmatched,2);
});
test("handles BOM/quoted numeric values, strict dates and older header aliases",()=>{
 const report=analyzeTradeCsv("\uFEFFtrade_date,trading_symbol,trade_type,filled_quantity,trade_price,total_charges\r\n"+
 "2026-12-01,X,B,2,\"1,000.05\",0\r\n2026-02-30,X,B,1,21,0");
 assert.equal(report.history.length,1);assert.equal(report.history[0].price,1000.05);assert.equal(report.warnings.length,1);
});
test("keeps exchanges separate, rejects derivatives, and excludes duplicate execution IDs",()=>{
 const report=analyzeTradeCsv(TEMPLATE+"2026-12-01,X,BUY,2,10,0,NSE,DELIVERY,1\n"+
 "2026-12-02,X,SELL,2,11,0,BSE,DELIVERY,2\n2026-12-02,X,SELL,2,11,0,NSE,DELIVERY,2\n"+
 "2026-12-02,X,SELL,2,11,0,NFO,MIS,3");
 assert.equal(report.history.length,2);assert.equal(report.unmatched,2);assert.equal(report.warnings.length,2);
});
test("rejects an empty, malformed or unrecognized input",()=>{
 assert.throws(()=>analyzeTradeCsv("hello,world"),/Missing columns/);
 assert.throws(()=>analyzeTradeCsv(TEMPLATE),/No trades/);
 assert.throws(()=>analyzeTradeCsv(TEMPLATE+'"missing'),/unclosed/);
});
