export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-label="Memuat panel" className="animate-pulse space-y-4">
      <div className="h-8 w-48 rounded-xl bg-brown/10" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-24 rounded-2xl bg-brown/5" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-brown/5" />
    </div>
  );
}
