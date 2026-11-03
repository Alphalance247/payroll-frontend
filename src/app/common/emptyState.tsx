import { type LucideIcon, Inbox } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  subtitle?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
}

const EmptyState = ({
  title = "No records found",
  subtitle = "There is nothing to display here yet.",
  icon: Icon = Inbox,
  action,
  className = "",
}: EmptyStateProps) => {
  return (
    <div
      className={`flex flex-col items-center justify-center py-20 px-6 gap-4 ${className}`}
    >
      <div className="w-14 h-14 rounded-full bg-[#F7F7F7] flex items-center justify-center">
        <Icon size={26} strokeWidth={1.5} className="text-[#71717A]" />
      </div>
      <div className="flex flex-col items-center gap-1 text-center max-w-[320px]">
        <p className="text-sm font-semibold text-[#2F2F33]">{title}</p>
        <p className="text-sm text-[#71717A]">{subtitle}</p>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
