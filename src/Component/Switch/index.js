
function Switch({
  checked = false,
  onChange,
  disabled = false,
  label,
  name,
  id,
}) {
  return (
    <label
      htmlFor={id}
      className={`relative inline-flex items-center touch-manipulation ${
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
      }`}
    >
      {label && (
        <span className="mr-3 text-sm text-gray-600 dark:text-gray-200">
          {label}
        </span>
      )}

      <input
        id={id}
        name={name}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        disabled={disabled}
        className="peer absolute inset-0 z-10 h-7 w-12 cursor-pointer opacity-0
        disabled:cursor-not-allowed"
      />

      <div
        className="pointer-events-none relative h-7 w-12 shrink-0 rounded-full
        bg-gray-300 transition-colors duration-300
        dark:bg-white/15
        peer-checked:bg-primary
        after:absolute after:left-1 after:top-1 after:h-5 after:w-5
        after:rounded-full after:bg-white after:shadow
        after:transition-transform after:duration-300
        peer-checked:after:translate-x-5
        peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50
        peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-gray-900"
      />
    </label>
  );
}

export default Switch;
