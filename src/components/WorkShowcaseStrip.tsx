import React from "react";

export function WorkShowcaseStrip({
  title,
  nodes,
  caption,
}: {
  title: string;
  nodes: string[];
  caption: string;
}) {
  return (
    <div className="mt-12 bg-surface rounded-md border border-mist p-6">
      <h4 className="t-h4 text-navy">{title}</h4>
      <div className="mt-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {nodes.map((node, i) => {
          const isLast = i === nodes.length - 1;
          return (
            <React.Fragment key={node}>
              <div className="rounded-md border border-mist bg-paper px-4 py-3 text-center shrink-0">
                <span className="t-diagram font-medium">{node}</span>
              </div>
              {!isLast && (
                <>
                  <div className="hidden md:flex flex-1 items-center px-1" aria-hidden="true">
                    <div className="h-[2px] w-full bg-signal relative">
                      <svg className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-[2px]" width="6" height="8" viewBox="0 0 6 8" fill="none">
                        <path d="M0 0L6 4L0 8V0Z" fill="var(--signal)" />
                      </svg>
                    </div>
                  </div>
                  <div className="flex md:hidden justify-center items-center h-4" aria-hidden="true">
                    <div className="w-[2px] h-full bg-signal relative">
                      <svg className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[2px]" width="8" height="6" viewBox="0 0 8 6" fill="none">
                        <path d="M0 0L4 6L8 0H0Z" fill="var(--signal)" />
                      </svg>
                    </div>
                  </div>
                </>
              )}
            </React.Fragment>
          );
        })}
      </div>
      <p className="t-small text-slate mt-4">{caption}</p>
    </div>
  );
}
