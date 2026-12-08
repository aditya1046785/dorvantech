export default function Loading() {
  return (
    <section className="adm-loading" aria-busy="true">
      <p className="adm-eyebrow" role="status">
        Loading workspace…
      </p>
      <div className="loading-placeholder" aria-hidden="true" />
    </section>
  );
}
