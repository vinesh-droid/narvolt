'use client';
import clsx from 'clsx';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Download, FileText, Upload } from 'lucide-react';
import { matchRows, parsePasted, rowsFromTable, type MatchedRow } from '@/lib/bom';
import { brandName } from '@/lib/catalog';
import { lineTotal, unitPrice } from '@/lib/pricing';
import { formatAUD } from '@/lib/money';
import { useCart } from '@/store/cart';
import { useQuote } from '@/store/quote';
import { useQuickOrder } from '@/store/quick-order';
import { useUi } from '@/store/ui';
import { Button } from '@/components/ui/Button';
import { Pill, StockPill } from '@/components/ui/StockPill';
import { PartNo } from '@/components/ui/bits';

export function QuickOrder({ initialLines }: { initialLines?: string }) {
  const text = useQuickOrder((s) => s.text);
  const setText = useQuickOrder((s) => s.setText);
  const addMany = useCart((s) => s.addMany);
  const addQuotes = useQuote((s) => s.addMany);
  const openMiniCart = useUi((s) => s.openMiniCart);
  const say = useUi((s) => s.say);
  const [rows, setRows] = useState<MatchedRow[] | null>(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [quoted, setQuoted] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const resultsRef = useRef<HTMLHeadingElement>(null);

  const show = (r: MatchedRow[]) => {
    setRows(r);
    setQuoted(new Set());
    const matched = r.filter((x) => x.product).length;
    say(`${matched} of ${r.length} lines matched`);
    setTimeout(() => resultsRef.current?.focus(), 50);
  };

  // Lines passed from the home page form (?lines=...)
  useEffect(() => {
    if (initialLines) {
      setText(initialLines);
      show(matchRows(parsePasted(initialLines)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLines]);

  const check = () => {
    setError('');
    const parsed = parsePasted(text);
    if (parsed.length === 0) {
      setError('Enter at least one part number, one per line.');
      return;
    }
    show(matchRows(parsed));
  };

  const readFile = async (file: File) => {
    setError('');
    setFileName(file.name);
    setBusy(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      let table: unknown[][];
      if (ext === 'csv' || ext === 'txt') {
        const Papa = (await import('papaparse')).default;
        table = Papa.parse<string[]>(await file.text(), { skipEmptyLines: true }).data;
      } else if (ext === 'xlsx' || ext === 'xls') {
        const XLSX = await import('xlsx');
        const wb = XLSX.read(await file.arrayBuffer());
        const sheet = wb.Sheets[wb.SheetNames[0]!]!;
        table = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, blankrows: false });
      } else {
        throw new Error('Upload a .csv or .xlsx file.');
      }
      const parsed = rowsFromTable(table);
      if (parsed.length === 0) throw new Error('No part numbers found in that file.');
      show(matchRows(parsed));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file.');
      setRows(null);
    } finally {
      setBusy(false);
    }
  };

  const matched = rows?.filter((r) => r.product) ?? [];
  const unmatched = rows?.filter((r) => !r.product) ?? [];
  const total = matched.reduce((s, r) => s + lineTotal(r.product!, r.qty), 0);

  const addMatched = () => {
    if (!matched.length) return;
    addMany(matched.map((r) => ({ productId: r.product!.id, qty: r.qty })));
    say(`Added ${matched.length} lines to cart`);
    openMiniCart(matched[0]!.product!.id, matched[0]!.qty);
  };

  const sendToQuote = (list: MatchedRow[]) => {
    addQuotes(
      list.map((r) =>
        r.quoteOnly ? { productId: r.quoteOnly.id, qty: r.qty } : { partText: r.part, qty: r.qty },
      ),
    );
    setQuoted((s) => new Set([...s, ...list.map((r) => r.line)]));
    say(`Sent ${list.length} ${list.length === 1 ? 'line' : 'lines'} to your quote list`);
  };

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      <section className="card p-5 sm:p-6" aria-labelledby="paste-heading">
        <h2 id="paste-heading" className="text-xl tracking-[-0.5px]">
          Paste part numbers
        </h2>
        <label htmlFor="qo-text" className="mt-1 block text-sm text-steel">
          One line per part: <span className="font-mono text-ink">part, qty</span>. Dashes and
          spaces don&apos;t matter.
        </label>
        <textarea
          id="qo-text"
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'S201-C16, 20\nLC1D09BD, 4\nSDR-120-24, 2'}
          className="mt-3 w-full rounded-ctl border border-line p-3 font-mono text-[14px]"
        />
        <Button size="lg" className="mt-3 w-full sm:w-auto" onClick={check}>
          Check stock & price
        </Button>
      </section>

      <section
        id="upload"
        className="card scroll-mt-24 p-5 sm:p-6"
        aria-labelledby="upload-heading"
      >
        <h2 id="upload-heading" className="text-xl tracking-[-0.5px]">
          Upload a BOM
        </h2>
        <p className="mt-1 text-sm text-steel">CSV or Excel with columns: part number, quantity.</p>
        <label
          htmlFor="qo-file"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files[0];
            if (f) readFile(f);
          }}
          className={clsx(
            'mt-3 flex min-h-[196px] cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed p-6 text-center transition duration-fast',
            dragging ? 'border-signal bg-row-hover' : 'border-line hover:border-steel',
          )}
        >
          <Upload size={28} aria-hidden="true" className="text-eyebrow" />
          <span className="font-semibold">
            {busy ? 'Reading file…' : 'Drop a file here or choose one'}
          </span>
          <span className="text-sm text-steel">{fileName || '.csv, .xlsx'}</span>
          <input
            id="qo-file"
            type="file"
            accept=".csv,.xlsx,.xls,text/csv"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) readFile(f);
              e.target.value = '';
            }}
          />
        </label>
        <a
          href="/templates/bom-template.csv"
          download
          className="link mt-3 inline-flex items-center gap-1.5 text-sm"
        >
          <Download size={14} aria-hidden="true" /> Download the CSV template
        </a>
      </section>

      {error && (
        <p role="alert" className="rounded-ctl bg-err-bg p-3 font-medium text-err lg:col-span-2">
          {error}
        </p>
      )}

      {rows && (
        <section className="lg:col-span-2" aria-labelledby="qo-results">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <h2
              id="qo-results"
              ref={resultsRef}
              tabIndex={-1}
              className="text-2xl tracking-[-0.5px] outline-none"
            >
              {matched.length} of {rows.length} lines matched
            </h2>
            <p className="price text-steel">
              Matched total <span className="font-semibold text-ink">{formatAUD(total)}</span> ex
              GST
            </p>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[820px] text-[15px]">
              <thead>
                <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-[1px] text-steel">
                  <th scope="col" className="px-4 py-3 font-medium">
                    #
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    You entered
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Matched product
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Qty
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Availability
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Unit
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Line total
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.line}
                    className={clsx(
                      'border-b border-line last:border-0',
                      r.product ? 'hover:bg-row-hover' : r.quoteOnly ? 'bg-lead-bg' : 'bg-err-bg',
                    )}
                  >
                    <td className="price px-4 py-3 text-steel">{r.line}</td>
                    <td className="px-3 py-3 font-mono text-[14px]">{r.part}</td>
                    <td className="px-3 py-3">
                      {r.product ? (
                        <>
                          <Link
                            href={`/p/${r.product.slug}`}
                            className="font-semibold hover:text-eyebrow"
                          >
                            {r.product.title}
                          </Link>
                          <br />
                          <PartNo>{r.product.mfrPartNo}</PartNo>{' '}
                          <span className="text-xs text-steel">{brandName(r.product.brand)}</span>
                        </>
                      ) : r.quoteOnly ? (
                        <>
                          <Link
                            href={`/p/${r.quoteOnly.slug}`}
                            className="font-semibold hover:text-eyebrow"
                          >
                            {r.quoteOnly.title}
                          </Link>
                          <br />
                          <Pill tone="lead-time">Price on request</Pill>
                        </>
                      ) : (
                        <>
                          <Pill tone="error">No match found</Pill>
                          {r.suggestion && (
                            <p className="mt-1 text-sm text-steel">
                              Closest:{' '}
                              <Link href={`/p/${r.suggestion.slug}`} className="link font-mono">
                                {r.suggestion.mfrPartNo}
                              </Link>
                            </p>
                          )}
                        </>
                      )}
                    </td>
                    <td className="price px-3 py-3 text-right">
                      {r.qty}
                      {r.qtyInvalid && (
                        <span className="block text-xs text-err">qty unreadable, set to 1</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      {r.product ? (
                        <StockPill product={r.product} />
                      ) : quoted.has(r.line) ? (
                        <span className="text-sm font-semibold text-ok">Sent to quote</span>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => sendToQuote([r])}>
                          Send to quote
                        </Button>
                      )}
                    </td>
                    <td className="price px-3 py-3 text-right">
                      {r.product ? formatAUD(unitPrice(r.product, r.qty)) : '—'}
                    </td>
                    <td className="price px-4 py-3 text-right font-semibold">
                      {r.product ? formatAUD(lineTotal(r.product, r.qty)) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="lg" onClick={addMatched} disabled={matched.length === 0}>
              Add {matched.length} matched {matched.length === 1 ? 'line' : 'lines'} to cart
            </Button>
            {unmatched.length > 0 && (
              <Button
                size="lg"
                variant="outline"
                onClick={() => sendToQuote(unmatched.filter((r) => !quoted.has(r.line)))}
                disabled={unmatched.every((r) => quoted.has(r.line))}
              >
                <FileText size={16} aria-hidden="true" />
                Send the rest to quote
              </Button>
            )}
          </div>
          {quoted.size > 0 && (
            <p className="mt-3 text-sm">
              Lines added to your quote list.{' '}
              <Link href="/contact?topic=quote" className="link">
                Request the quote
              </Link>
            </p>
          )}
        </section>
      )}
    </div>
  );
}
