import Link from "@/components/NavigationLink";
import { ArrowRight, ArrowUpRight } from "lucide-react";

type ApplicationMode = "live" | "preview" | "unavailable" | "closed";

export function VacancyApplyCard({
  slug,
  mode,
  flagEnabled,
  missing,
}: {
  slug: string;
  mode: ApplicationMode;
  flagEnabled: boolean;
  missing: string[];
}) {
  return (
    <section
      aria-labelledby="apply-heading"
      className="mt-14 rounded-[28px] bg-[#070A11] text-white p-8 sm:p-11 border border-white/10"
    >
      <p className="text-[13px] font-medium text-blue-400 mb-3">Application</p>
      <h2
        id="apply-heading"
        className="font-display text-[clamp(1.7rem,3vw,2.35rem)] font-bold tracking-[-0.028em] text-white leading-[1.12]"
      >
        {mode === "closed"
          ? "This opportunity is closed."
          : mode === "unavailable"
            ? "Applications open soon."
            : mode === "preview"
              ? "Test the application experience."
              : "Ready for your next chapter?"}
      </h2>
      <p className="mt-3 text-[15px] leading-[1.64] text-slate-300 max-w-[560px]">
        {mode === "live"
          ? "Continue to a short, guided application. Have your PDF résumé ready."
          : mode === "preview"
            ? "You’re signed in as the administrator. You can test the questionnaire before enabling student submissions."
            : mode === "unavailable"
              ? "Online applications for this role have not opened yet. Please check back soon."
              : "Browse our available vacancies for other opportunities."}
      </p>

      <div className="mt-7">
        {mode === "live" && (
          <Link
            href={`/careers/${slug}/apply`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#0B101A] text-[14px] font-semibold hover:bg-blue-50 transition-colors no-underline"
          >
            <span>Proceed</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        )}
        {mode === "preview" && (
          <Link
            href={`/careers/${slug}/apply?preview=1`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#0B101A] text-[14px] font-semibold hover:bg-blue-50 transition-colors no-underline"
          >
            <span>Preview application</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        )}
        {mode === "closed" && (
          <Link
            href="/careers"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/18 text-white text-[14px] font-medium hover:bg-white/10 transition-colors no-underline"
          >
            <span>View vacancies</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {mode === "preview" && (
        <div className="mt-7 rounded-[18px] border border-blue-400/25 bg-blue-500/10 p-5 text-[13px] text-blue-100 space-y-2">
          <p>
            <strong className="text-white">Live submission is not enabled.</strong> Publishing a vacancy puts its description online; application setup is separate. Preview answers and files will not be submitted.
          </p>
          {!flagEnabled && <p>APPLICATIONS_ENABLED is not set to true.</p>}
          {missing.length > 0 && (
            <div>
              <p>Missing recruitment configuration:</p>
              <ul className="mt-1 list-disc list-inside font-mono text-[12px]">
                {missing.map((key) => <li key={key}>{key}</li>)}
              </ul>
            </div>
          )}
          <Link
            href="/aditya/internships/settings"
            className="inline-block pt-1 font-medium text-white underline underline-offset-4"
          >
            Complete recruitment setup
          </Link>
        </div>
      )}
    </section>
  );
}
