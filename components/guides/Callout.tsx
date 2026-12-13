export function Callout({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <aside className="mt-6 rounded-card border-l-4 border-signal bg-lead-bg p-5 [&>p:first-of-type]:mt-0">
      {title && <p className="eyebrow mb-1">{title}</p>}
      {children}
    </aside>
  );
}
