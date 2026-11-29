'use client'

export default function AutoSubmitSelect({
  name,
  defaultValue,
  ariaLabel,
  className,
  options,
}: {
  name: string
  defaultValue: string
  ariaLabel: string
  className?: string
  options: { value: string; label: string }[]
}) {
  return (
    <select
      className={className}
      name={name}
      defaultValue={defaultValue}
      aria-label={ariaLabel}
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
