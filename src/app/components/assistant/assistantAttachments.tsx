import { FileSpreadsheet, FileText, Image as ImageIcon, X } from "lucide-react";

// Agreed limits: PDF, images, CSV and Excel; up to 10MB each, 5 per message.
// Adjust here once the backend confirms its own limits.
export const MAX_ATTACHMENTS = 5;
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "csv",
  "xls",
  "xlsx",
];

/** For the file input's `accept`, so the picker only offers allowed types. */
export const ATTACHMENT_ACCEPT = ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(
  ",",
);

const extensionOf = (file: File) =>
  file.name.split(".").pop()?.toLowerCase() ?? "";

const sameFile = (a: File, b: File) =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

export const formatFileSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/**
 * Adds newly picked files to the current ones, keeping only allowed types,
 * sizes and count. Returns the accepted list plus a message per rejection so
 * the caller can tell the user why a file was left out.
 */
export const addAttachments = (
  current: File[],
  picked: File[],
): { files: File[]; errors: string[] } => {
  const files = [...current];
  const errors: string[] = [];

  for (const file of picked) {
    if (files.some((existing) => sameFile(existing, file))) continue;
    if (!ALLOWED_EXTENSIONS.includes(extensionOf(file))) {
      errors.push(`${file.name}: only PDF, image, CSV and Excel files are allowed.`);
    } else if (file.size > MAX_ATTACHMENT_BYTES) {
      errors.push(`${file.name}: files must be 10 MB or smaller.`);
    } else if (files.length >= MAX_ATTACHMENTS) {
      errors.push(`You can attach up to ${MAX_ATTACHMENTS} files.`);
      break;
    } else {
      files.push(file);
    }
  }

  return { files, errors };
};

const iconFor = (file: File) => {
  const ext = extensionOf(file);
  if (["csv", "xls", "xlsx"].includes(ext)) return FileSpreadsheet;
  if (["png", "jpg", "jpeg", "webp", "gif"].includes(ext)) return ImageIcon;
  return FileText;
};

/** Attached files shown above the message box, each removable. */
export const AttachmentChips = ({
  files,
  onRemove,
}: {
  files: File[];
  onRemove: (file: File) => void;
}) => {
  if (files.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2 px-4 pt-3" aria-label="Attached files">
      {files.map((file) => {
        const Icon = iconFor(file);
        return (
          <li
            key={`${file.name}-${file.size}-${file.lastModified}`}
            className="flex max-w-full items-center gap-2 rounded-lg border border-[#E3E3E5] bg-[#F7F7F7] py-1.5 pl-2 pr-1"
          >
            <Icon size={16} strokeWidth={1.5} className="shrink-0 text-[#71717A]" />
            <span className="min-w-0 flex flex-col">
              <span className="truncate text-xs font-medium leading-4 text-[#2F2F33] max-w-[160px]">
                {file.name}
              </span>
              <span className="text-[11px] leading-4 text-[#71717A]">
                {formatFileSize(file.size)}
              </span>
            </span>
            <button
              type="button"
              aria-label={`Remove ${file.name}`}
              onClick={() => onRemove(file)}
              className="shrink-0 rounded p-1 text-[#71717A] hover:bg-[#E3E3E5]"
            >
              <X size={14} />
            </button>
          </li>
        );
      })}
    </ul>
  );
};
