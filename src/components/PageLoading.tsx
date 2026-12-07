export function PageLoading({ label = "Loading page…" }: { label?: string }) {
  return (
    <main id="main" className="section-wrap careers-page" aria-busy="true">
      <p className="eyebrow" role="status">
        {label}
      </p>
      <div className="loading-placeholder" aria-hidden="true" />
    </main>
  );
}
