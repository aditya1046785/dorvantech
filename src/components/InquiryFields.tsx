import type { RefObject } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/Button";
import { siteContent } from "@/content/site";

export function InquirySuccess({
  firstName,
  successRef,
  onReset,
}: {
  firstName: string;
  successRef: RefObject<HTMLHeadingElement | null>;
  onReset: () => void;
}) {
  return (
    <div aria-live="polite" className="flex flex-col items-start py-8">
      <h3 ref={successRef} tabIndex={-1} className="t-h3 outline-none text-navy">
        Message received
      </h3>
      <p className="t-body mt-4">
        Thanks, {firstName}. We will read your project details and reply by email.
      </p>
      <div className="mt-8">
        <Button variant="secondary" onClick={onReset}>
          Send another inquiry
        </Button>
      </div>
    </div>
  );
}

export function InquiryServiceChips({
  selectedServices,
  onToggle,
}: {
  selectedServices: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="flex flex-col">
      <span className="t-h4 !text-[15px] font-semibold mb-3">What do you need?</span>
      <div role="group" aria-label="What do you need" className="flex flex-wrap gap-2">
        {siteContent.contact.chips.map((chip) => {
          const selected = selectedServices.includes(chip.value);
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onToggle(chip.value)}
              className={`h-[44px] px-[18px] rounded-full t-small font-medium flex items-center gap-1.5 transition-colors select-none ${
                selected
                  ? "bg-signal text-paper"
                  : "bg-surface border-[1.5px] border-mist text-slate hover:border-silver"
              }`}
            >
              {selected && <Check size={16} strokeWidth={1.75} aria-hidden="true" />}
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
