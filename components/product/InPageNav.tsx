const items = [
  { id: 'specifications', label: 'Specifications' },
  { id: 'downloads', label: 'Downloads' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'alternatives', label: 'Alternatives' },
];

export function InPageNav() {
  return (
    <nav
      aria-label="On this page"
      className="sticky top-[68px] z-20 -mx-4 border-b border-line bg-paper/95 px-4 backdrop-blur sm:mx-0 sm:px-0"
    >
      <ul className="flex gap-1 overflow-x-auto">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              className="inline-flex min-h-tap items-center whitespace-nowrap border-b-2 border-transparent px-3 text-[15px] font-semibold text-steel hover:border-signal hover:text-ink"
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
