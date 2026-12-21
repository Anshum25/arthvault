import React, {useRef,useState} from "react";
import {TEMPLATE,analyzeTradeCsv} from "../exports/tradeJournal";
import "../css/TradeJournal.css";

const money = new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR"});
const value = n => n == null ? "—" : money.format(Math.abs(n)<0.005?0:n);
export default function TradeJournal() {
  const input=useRef(null), revision=useRef(0);
  const [result,setResult]=useState(null), [error,setError]=useState(""), [filter,setFilter]=useState(""), [page,setPage]=useState(0);
  const reset=()=>{
    revision.current++; setResult(null); setError(""); setPage(0); setFilter("");
    if(input.current) input.current.value="";
  };
  const importCsv=async (event)=>{
    const file=event.target.files[0], version=++revision.current;
    setResult(null);setError("");setFilter("");setPage(0);
    if(!file) return;
    try {
      if(!/\.csv$/i.test(file.name) || file.size>2_000_000) throw Error("Choose a CSV file smaller than 2 MB.");
      const report=analyzeTradeCsv(await file.text());
      if(version===revision.current) setResult(report);
    } catch(err) { if(version===revision.current) setError(err.message); }
  };
  const matching=result?.history.filter(t => t.symbol.includes(filter.trim().toUpperCase())) || [];
  const pageSize=25;
  const shown=matching.slice(page*pageSize,(page+1)*pageSize);
  return <main className="av-journal">
    <header><p className="av-journal__label">ARTHVAULT · ACCOUNT</p><h1>Trade journal</h1>
      <p>Import a cash-equity tradebook to see your trade history, charges and realized P&amp;L. No broker login needed.</p></header>
    <section className="av-journal__box" aria-label="Import trades">
      <label htmlFor="trade-journal-file">Tradebook CSV</label>
      <div className="av-journal__actions"><input id="trade-journal-file" ref={input} type="file" accept=".csv,text/csv" onChange={importCsv}/>
        <a className="av-journal__button" download="arthvault-trade-template.csv" href={"data:text/csv;charset=utf-8,"+encodeURIComponent(TEMPLATE)}>CSV template</a>
        <button type="button" className="av-journal__button" onClick={reset}>Clear session</button></div>
      <small>The file stays in this browser tab. Nothing is uploaded or saved. Import your full cash-equity history for accurate matching.</small>
    </section>
    {error && <p role="alert" className="av-journal__warning">{error}</p>}
    {result && <section aria-label="Journal results">
      <div className="av-journal__cards">
        <div><span>Imported trades</span><strong>{result.history.length}</strong></div>
        <div><span>Gross realized P&amp;L (FIFO)</span><strong>{value(result.gross)}</strong></div>
        <div><span>Net realized P&amp;L</span><strong>{value(result.net)}</strong></div>
        <div><span>{result.missingCharges ? "Known charges only" : "Total imported charges"}</span><strong>{value(result.knownCharges)}</strong></div>
      </div>
      {(result.warnings.length>0||result.unmatched>0||result.missingCharges>0) && <div className="av-journal__warning" role="status">
        {result.warnings.length>0 && <p>{result.warnings.length} row(s) skipped. {result.warnings.slice(0,3).map(x=>"Row "+x.row+": "+x.why).join("; ")}.</p>}
        {result.unmatched>0 && <p>{result.unmatched} sold unit(s) had no earlier buy in this file. Their profit/loss is excluded; import the full history.</p>}
        {result.missingCharges>0 && <p>{result.missingCharges} row(s) lack charges. Net P&amp;L is not shown where fee data for matched trades is incomplete.</p>}
      </div>}
      <div className="av-journal__summary"><h2>Trade history</h2><p>{result.open} open unit(s) in this import. No live pricing or tax calculations.</p>
        <label>Filter by symbol <input type="search" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0);}}/></label></div>
      <div className="av-journal__table" tabIndex={0} aria-label="Scrollable trade history">
      <table><thead><tr><th>Date / time</th><th>Symbol</th><th>Side</th><th>Qty</th><th>Price</th><th>Charges</th><th>Gross P&amp;L</th></tr></thead>
        <tbody>{shown.map(t=><tr key={t.row}><td>{t.date}</td><td>{t.symbol}{t.exchange?" · "+t.exchange:""}</td><td>{t.side}</td><td>{t.qty}</td><td>{value(t.price)}</td><td>{value(t.fees)}</td><td>{value(t.gross)}</td></tr>)}</tbody></table>
      </div>
      {!shown.length && <p>No matching trades.</p>}
      {matching.length>pageSize && <div className="av-journal__actions"><button type="button" className="av-journal__button" disabled={page===0} onClick={()=>setPage(page-1)}>Previous</button>
        <span>Page {page+1} of {Math.ceil(matching.length/pageSize)}</span>
        <button type="button" className="av-journal__button" disabled={(page+1)*pageSize>=matching.length} onClick={()=>setPage(page+1)}>Next</button></div>}
    </section>}
  </main>;
}
