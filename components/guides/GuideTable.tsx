/** Table for MDX guides: <GuideTable head={['A','B']} rows={[['1','2']]} /> */
export function GuideTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="card mt-5 overflow-x-auto">
      <table className="w-full min-w-[520px] text-[15px]">
        <thead>
          <tr>
            {head.map((h) => (
              <th
                key={h}
                scope="col"
                className="border-b border-line bg-paper px-4 py-2.5 text-left font-mono text-[11px] font-medium uppercase tracking-[1px] text-steel"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              {r.map((c, j) => (
                <td key={j} className={`px-4 py-2.5 align-top ${j === 0 ? 'font-semibold' : ''}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
