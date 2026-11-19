import { useState } from "react";
import {
  BarChart3,
  ChevronRight,
  Database,
  FileText,
  Search,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

// Placeholder copy from the design. These will come from the backend later.
const LOADING_STEPS: { label: string; icon: LucideIcon }[] = [
  { label: "Searching payroll records", icon: Search },
  { label: "Comparing the last three months", icon: BarChart3 },
  { label: "Analysing payroll changes", icon: Database },
  { label: "Preparing your response", icon: FileText },
];

/**
 * Shown while a request is in flight so users can see it is being processed.
 * Collapsed by default ("Understanding your request..."); the row expands to
 * show the background steps.
 */
const AssistantLoadingState = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((open) => !open)}
        className="flex items-center gap-3 self-start text-left"
      >
        <Sparkles size={16} className="text-[#71717A]" />
        <span className="text-sm leading-5 text-[#3F3F46]">
          Understanding your request...
        </span>
        <ChevronRight
          size={14}
          className={`text-[#71717A] transition-transform ${
            expanded ? "rotate-90" : ""
          }`}
        />
      </button>

      {expanded && (
        <ol className="flex flex-col">
          {LOADING_STEPS.map(({ label, icon: Icon }, index) => (
            <li key={label} className="flex flex-col">
              <div className="flex items-center gap-3">
                <Icon size={16} className="shrink-0 text-[#71717A]" />
                <span className="text-sm leading-5 text-[#3F3F46]">
                  {label}
                </span>
              </div>
              {index < LOADING_STEPS.length - 1 && (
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
