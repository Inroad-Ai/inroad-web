// Shared by every text-entry control so Input, Textarea, Select and TagInput
// cannot drift apart. TagInput styles a wrapper, hence the focus-within set.
const CONTROL_SURFACE =
  "w-full rounded-sm border border-line-control bg-surface font-sans text-sm text-ink transition duration-fast ease-standard placeholder:text-ink-faint";

const INVALID =
  "aria-[invalid=true]:border-muted-rose aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-muted-rose/20";

// 16px text on a phone, because iOS zooms the page into any field with smaller text.
const PHONE = "max-sm:min-h-11 max-sm:text-base";

export const CONTROL_CLASSES = `${CONTROL_SURFACE} ${PHONE} px-3 py-2.5 hover:border-ink-faint focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-50 ${INVALID}`;

export const CONTROL_WRAPPER_CLASSES = `${CONTROL_SURFACE} ${PHONE} px-3 py-2 focus-within:border-accent focus-within:ring-[3px] focus-within:ring-accent/20`;
