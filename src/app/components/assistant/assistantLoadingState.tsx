import { useState } from "react";
import { Check, ChevronRight, Circle, Loader2, Sparkles } from "lucide-react";
import type { ChatMessageStep } from "@/types/assistant";

const DEFAULT_LABEL = "Understanding your request...";

const StepIcon = ({ state }: { state: string }) => {
  if (state === "active") {
    return <Loader2 size={16} className="shrink-0 text-[#71717A] animate-spin" />;
  }
  if (state === "done" || state === "complete" || state === "completed") {
    return <Check size={16} className="shrink-0 text-[#71717A]" />;
  }
  return <Circle size={16} className="shrink-0 text-[#D4D4D8]" />;
};

/**
 * Shown while a reply is pending so users can see their request is being
 * processed. The headline is the backend's active step (or a default while
 * the POST is still in flight); expanding it lists every step.
 */
const AssistantLoadingState = ({ steps = [] }: { steps?: ChatMessageStep[] }) => {
  const [expanded, setExpanded] = useState(false);
  const headline =
    steps.find((s) => s.state === "active")?.label ??
    steps[steps.length - 1]?.label ??
    DEFAULT_LABEL;
  const canExpand = steps.length > 1;

  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={canExpand ? expanded : undefined}
        disabled={!canExpand}
        onClick={() => setExpanded((open) => !open)}
        className="flex items-center gap-3 self-start text-left disabled:cursor-default"
      >
        <Sparkles size={16} className="text-[#71717A] animate-pulse" />
        <span className="text-sm leading-5 text-[#3F3F46]">{headline}</span>
        {canExpand && (
          <ChevronRight
            size={14}
            className={`text-[#71717A] transition-transform ${
              expanded ? "rotate-90" : ""
            }`}
          />
        )}
      </button>

      {canExpand && expanded && (
        <ol className="flex flex-col">
          {steps.map((step, index) => (
            <li key={step.key} className="flex flex-col">
              <div className="flex items-center gap-3">
                <StepIcon state={step.state} />
                <span className="text-sm leading-5 text-[#3F3F46]">
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="ml-[7.5px] my-1 h-3 w-px bg-[#D4D4D8]"
                />
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

export default AssistantLoadingState;
