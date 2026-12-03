import {
  FileText,
  Gift,
  Landmark,
  Mail,
  MessageCircle,
  Users,
  type LucideIcon,
} from "lucide-react";
import ErrorFetch from "@/app/common/errorFetch";
import { useAssistantSuggestions } from "@/app/hooks/useQueries/assistant/useAssistantSuggestions";

// The API sends an icon key, not an image. Unknown keys fall back to a
// generic icon so a new key from the backend never breaks the chip.
const ICONS: Record<string, LucideIcon> = {
  chart: Landmark,
  gift: Gift,
  team: Users,
  loan: Mail,
  tax: FileText,
};
const FALLBACK_ICON = MessageCircle;

// Widths vary so the skeleton reads like real chips of different lengths.
const SKELETON_WIDTHS = ["w-48", "w-56", "w-52", "w-48", "w-60"];

const AssistantSuggestions = ({
  onSelect,
}: {
  onSelect: (text: string) => void;
}) => {
  const { data, isLoading, isError, refetch } = useAssistantSuggestions();

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading suggestions"
        className="flex flex-col items-start gap-2"
      >
        {SKELETON_WIDTHS.map((width, i) => (
          <div
            key={i}
            className={`h-9 ${width} rounded-lg bg-[#F0F0F3] animate-pulse`}
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full">
        <ErrorFetch
          smallWindow
          message="Couldn't load suggestions."
          onRefetch={() => refetch()}
        />
      </div>
    );
  }

  const suggestions = data?.suggestions ?? [];
  if (suggestions.length === 0) return null;

  return (
    <div className="flex flex-col items-start gap-2">
      {suggestions.map(({ icon, text }) => {
        const Icon = ICONS[icon] ?? FALLBACK_ICON;
        return (
          <button
            key={text}
            type="button"
            onClick={() => onSelect(text)}
            className="pl-2 pr-3 py-2 bg-[#F7F7F7] rounded-lg inline-flex items-center gap-3 text-left"
          >
            <Icon size={20} strokeWidth={1.5} className="text-[#3F3F46]" />
            <span className="text-sm leading-5 text-[#3F3F46]">{text}</span>
          </button>
        );
      })}
    </div>
  );
};

export default AssistantSuggestions;
