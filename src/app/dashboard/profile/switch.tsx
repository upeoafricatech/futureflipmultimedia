export function Switch({
  label,
  description,
  checked,
  disabled,
  toggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      onClick={toggle}
      className="group flex w-full cursor-pointer items-center justify-between gap-5 py-5 text-left disabled:cursor-wait disabled:opacity-70"
    >
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="mt-1 block text-sm text-body">{description}</span>
      </span>
      <span
        aria-hidden
        className="flex h-7 w-12 shrink-0 items-center rounded-full bg-body p-1 group-aria-checked:bg-brand-600"
      >
        <span className="size-5 rounded-full bg-paper shadow-sm motion-safe:transition-transform group-aria-checked:translate-x-5" />
      </span>
    </button>
  );
}
