"use client";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <section className="adm-glass" role="alert">
      <h1>Unable to load this page</h1>
      <p>
        Please try again. If the problem continues, check the database
        connection.
      </p>
      <button className="adm-primary" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
