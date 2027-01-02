// Skeleton for use while data loads.
export default function Loader() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse space-y-3 p-4">
      {[1, 2, 3].map((i) => <div key={i} className="h-20 rounded-xl bg-muted" />)}
    </div>
  );
}