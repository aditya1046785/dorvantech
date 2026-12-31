export function PageLoading({ label = "Loading page…" }: { label?: string }) {
  return (
    <main
      id="main"
      aria-busy="true"
      className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 pt-[124px] pb-24"
    >
      <p role="status" className="font-mono text-[12px] tracking-[0.04em] text-[#2563EB] mb-6">
        {label}
      </p>
      <div className="h-[240px] w-full rounded-[28px] border border-slate-900/8 bg-[#F1F5F9] animate-pulse" aria-hidden="true" />
    </main>
  );
}
