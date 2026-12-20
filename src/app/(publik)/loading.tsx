export default function PublicLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat halaman"
      className="mx-auto max-w-6xl animate-pulse px-4 py-10"
    >
      <div className="h-3 w-24 rounded-full bg-brown/10" />
      <div className="mt-3 h-9 w-64 max-w-full rounded-xl bg-brown/10" />
      <div className="mt-3 h-4 w-full max-w-xl rounded-full bg-brown/10" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-64 rounded-3xl border border-brown/5 bg-brown/5"
          />
        ))}
      </div>
    </div>
  );
}
