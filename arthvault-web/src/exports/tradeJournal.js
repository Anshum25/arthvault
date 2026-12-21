"use strict";

const TEMPLATE = "date,symbol,side,quantity,price,charges,exchange,product,trade_id\n";
const names = {
  date:["execution_time","trade_time","order_execution_time","date","trade_date","trade_datetime","trade_timestamp"],
  symbol:["symbol","trading_symbol","tradingsymbol","ticker","scrip"],
  side:["side","trade_type","transaction_type","transactiontype","buy_sell","b_s"],
  quantity:["quantity","qty","trade_quantity","filled_quantity"],
  price:["price","trade_price","average_price","execution_price","rate"],
  charges:["charges","total_charges","fees","total_fees"],
  exchange:["exchange","exch"], product:["product","product_type","producttype","segment"],
  id:["trade_id","tradeid","execution_id"]
};

function csv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false, closed = false;
  const push = () => { row.push(cell.trim()); cell = ""; closed = false; };
  const finish = () => { push(); rows.push(row); row = []; };
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i+1] === '"') { cell += '"'; i++; }
      else if (ch === '"') { quoted = false; closed = true; }
      else cell += ch;
      continue;
    }
    if (ch === ",") { push(); continue; }
    if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i+1] === "\n") i++; finish(); continue; }
    if (closed) { if (!/\s/.test(ch)) throw Error("Unexpected character after a quoted CSV field."); continue; }
    if (ch === '"') {
      if (cell.trim()) throw Error("Unexpected quote in CSV.");
      cell = ""; quoted = true;
    } else cell += ch;
  }
  if (quoted) throw Error("CSV contains an unclosed quote.");
  if (row.length || cell || closed) finish();
  return rows;
}
function key(value) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,""); }
function timestamp(value) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:?\d{2})?)?$/.exec(value);
  const indian = /^(\d{2})[-/](\d{2})[-/](\d{4})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(value);
  if (!iso && !indian) return NaN;
  const m = iso || indian;
  const [y,mo,d] = iso ? [m[1],m[2],m[3]] : [m[3],m[2],m[1]];
  const h=m[4]||"00", min=m[5]||"00", sec=m[6]||"00", tz=m[7]||"+05:30";
  const check=new Date(Date.UTC(+y,+mo-1,+d,+h,+min,+sec));
  if (+y<1900 || check.getUTCFullYear()!==+y || check.getUTCMonth()+1!==+mo ||
      check.getUTCDate()!==+d || +h>23 || +min>59 || +sec>59) return NaN;
  return Date.parse(y+"-"+mo+"-"+d+"T"+h+":"+min+":"+sec+tz);
}
function number(value) {
  const clean = value.replace(/^₹\s*/, "");
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,4})?$/.test(clean)) return NaN;
  return Number(clean.replace(/,/g,""));
}
function parseTrades(text) {
  if (typeof text !== "string" || text.length > 2_000_000) throw Error("Use a CSV smaller than 2 MB.");
  const all = csv(text).map((cells,index)=>({cells,row:index+1})).filter(x=>x.cells.some(Boolean));
  const normalized = (all.shift()?.cells || []).map(key);
  const cols = Object.fromEntries(Object.entries(names).map(([field,aliases]) => [field,aliases.map(x=>normalized.indexOf(x)).find(x=>x>=0) ?? -1]));
  const required=["date","symbol","side","quantity","price"];
  const missing = required.filter(x=>cols[x]<0);
  if (missing.length) throw Error("Missing columns: "+missing.join(", ")+". Download the CSV template to format your file.");
  if (!all.length) throw Error("No trades found beneath the header.");
  if (all.length>10000) throw Error("Limit each import to 10,000 trade rows.");
  const ids=new Set(), warnings=[], trades=[];
  for (const {cells,row} of all) {
    const get=(field)=>cols[field]<0?"":cells[cols[field]] ?? "";
    const symbol=get("symbol").toUpperCase().replace(/-EQ$/,"");
    let exchange=get("exchange").toUpperCase();
    if (exchange==="NSE_EQ" || exchange==="NSE_CM") exchange="NSE";
    if (exchange==="BSE_EQ" || exchange==="BSE_CM") exchange="BSE";
    const product=get("product").toUpperCase();
    const rawSide=get("side").toUpperCase();
    const side=({B:"BUY",S:"SELL"})[rawSide] || rawSide;
    const qty=number(get("quantity")), price=number(get("price")), date=get("date"), time=timestamp(date);
    const rawFees=get("charges"), fees=rawFees===""?null:number(rawFees);
    const id=get("id");
    let why="";
    if (cells.length!==normalized.length) why="column count does not match the header";
    else if ((exchange && !["NSE","BSE"].includes(exchange)) ||
      (product && !["CNC","DELIVERY","CASH","EQ","EQUITY"].includes(product)) ||
      /(?:\d(?:CE|PE)|\dFUT)$/.test(symbol)) why="only cash equity trades/imported delivery positions are supported";
    else if (!/^[A-Z0-9&._-]{1,40}$/.test(symbol) || !["BUY","SELL"].includes(side) ||
      !Number.isSafeInteger(qty) || qty<=0 || qty>10000000 || !Number.isFinite(price) || price<=0 ||
      price>10000000 || !Number.isFinite(time) || (fees!==null&&(!Number.isFinite(fees)||fees>10000000))) why="invalid date, symbol, side, quantity, price or charges";
    else if (id && ids.has(id)) why="duplicate trade ID";
    if (why) { warnings.push({row,why}); continue; }
    if (id) ids.add(id);
    trades.push({row,date,time,symbol,exchange,side,qty,price,fees});
  }
  return {trades:trades.sort((a,b)=>a.time-b.time||a.row-b.row),warnings};
}
function summarize(trades) {
  const books=new Map(), history=[];
  let gross=0, knownCharges=0, realizedFees=0, missingRealizedFees=false, unmatched=0, matches=0, missingCharges=0;
  for (const trade of trades) {
    const {exchange,symbol,side,qty,price,fees}=trade;
    if (fees===null) missingCharges++; else knownCharges+=fees;
    const bookKey=exchange+":"+symbol;
    const book=books.get(bookKey)||{lots:[],head:0};
    books.set(bookKey,book);
    if (side==="BUY") { book.lots.push({remaining:qty,price,unitFee:fees===null?null:fees/qty}); history.push({...trade,matched:0,unmatched:0,gross:null,net:null}); continue; }
    let remaining=qty, rowGross=0, rowFees=0, completeFees=fees!==null;
    while (remaining && book.head<book.lots.length) {
      const lot=book.lots[book.head], take=Math.min(remaining,lot.remaining);
      rowGross+=take*(price-lot.price);
      if (lot.unitFee===null) completeFees=false; else rowFees+=take*lot.unitFee;
      if (fees!==null) rowFees+=take*fees/qty;
      remaining-=take; lot.remaining-=take;
      if (!lot.remaining) book.head++;
    }
    const matched=qty-remaining;
    unmatched+=remaining;
    if (matched) {
      matches+=matched; gross+=rowGross; realizedFees+=rowFees;
      if (!completeFees) missingRealizedFees=true;
    }
    history.push({...trade,matched,unmatched:remaining,gross:matched?rowGross:null,net:matched&&completeFees?rowGross-rowFees:null});
  }
  let open=0; for (const {lots,head} of books.values()) for (let i=head;i<lots.length;i++) open+=lots[i].remaining;
  return {history,gross:matches?gross:null,net:matches&&!missingRealizedFees?gross-realizedFees:null,knownCharges,missingCharges,unmatched,open};
}
function analyzeTradeCsv(text) { const {trades,warnings}=parseTrades(text); return {...summarize(trades),warnings}; }
module.exports={TEMPLATE,analyzeTradeCsv};
