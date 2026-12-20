export function ChristmasGarden({ timestamp = Date.now() }: { timestamp?: number }) {
  if (new Date(timestamp).getMonth() !== 11) return null;
  return <div className="christmas-garden" aria-hidden="true">
    <div className="christmas-ornaments"><i /><i /><i /></div>
    {Array.from({ length: 18 }, (_, i) => <i key={i} className="christmas-flake" style={{
      left: `${(i * 37 + 2) % 100}%`, animationDelay: `-${(i * 13 + 5) % 23}s`,
      animationDuration: `${13 + i % 8}s`, width: 3 + i % 4,
    }} />)}
  </div>;
}
