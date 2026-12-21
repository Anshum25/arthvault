"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const {createSmartApiMarketData} = require("../exports/SmartApiMarketData");
const {makeOrders} = require("../exports/SmartApiOrders");

test("market adapter validates token, calls official quote path, and preserves freshness metadata", async () => {
  let calls = 0;
  const api = createSmartApiMarketData({env:{ANGEL_SMARTAPI_KEY:"test-key",ANGEL_SMARTAPI_ACCESS_TOKEN:"test-jwt"}, fetcher:async (url, options) => {
    calls++;
    assert.equal(new URL(url).pathname,"/rest/secure/angelbroking/market/v1/quote/");
    assert.deepEqual(JSON.parse(options.body), {mode:"FULL",exchangeTokens:{NSE:["123"]}});
    assert.equal(options.redirect,"error");
    return {ok:true,status:200,json:async()=>({status:true,data:{fetched:[{symbolToken:"123",tradingSymbol:"TEST-EQ",ltp:12,exchFeedTime:"exchange time"}]}})};
  }});
  await assert.rejects(api.quote("ABC"), {status:400});
  const quote = await api.quote("123");
  assert.equal(quote.lastPrice,12);
  assert.equal(quote.exchangeFeedTime,"exchange time");
  assert.equal(calls,1);
});

test("expired or rejected session does not return demo or cached prices", async () => {
  const api = createSmartApiMarketData({env:{ANGEL_SMARTAPI_KEY:"test-key",ANGEL_SMARTAPI_ACCESS_TOKEN:"test-jwt"},fetcher:async()=>({status:401})});
  await assert.rejects(api.quote("123"), {status:503});
});

test("orders are owner-bound, require explicit confirmation, claim once, and never retry an uncertain placement", async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),"arthvault-smartapi-"));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  let placements=0;
  let clientCode="OWNER";
  let book=[];
  const api={profile:async()=>({clientcode:clientCode}),quote:async()=>({symbol:"TEST-EQ"}),orderBook:async()=>book,
    placeLimitOrder:async()=>{placements++; throw Error("controlled test timeout");}};
  const env={ANGEL_SMARTAPI_ALLOW_ORDERS:"true",ANGEL_SMARTAPI_ORDER_DIR:dir,ANGEL_SMARTAPI_CLIENT_CODE:"OWNER",
    ANGEL_SMARTAPI_MAX_QTY:"2",ANGEL_SMARTAPI_MAX_ORDER_INR:"100"};
  const input={symbol:"TEST-EQ",token:"123",side:"BUY",quantity:1,price:"12.10"};
  await assert.rejects(makeOrders(api,{...env,NODE_ENV:"production"}).preview(input), {status:403});
  const orders=makeOrders(api,env);
  clientCode="OTHER";
  await assert.rejects(orders.preview(input),{status:403});
  clientCode="OWNER";
  const order=await orders.preview(input);
  await assert.rejects(orders.submit(order.id,""), {status:400});
  await Promise.all([orders.submit(order.id,"PLACE_REAL_ORDER"),orders.submit(order.id,"PLACE_REAL_ORDER")]);
  assert.equal(placements,1);
  const restarted=makeOrders(api,env);
  assert.equal((await restarted.submit(order.id,"PLACE_REAL_ORDER")).state,"UNCONFIRMED");
  assert.equal(placements,1);
  book=[{orderid:"example",ordertag:order.id,status:"complete",filledshares:1}];
  assert.equal((await restarted.status(order.id)).state,"FILLED");
});
