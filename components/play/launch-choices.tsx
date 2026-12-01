import type { ReactNode } from "react";

export function LaunchChoices<T extends string | number>({ title, options, value, onChange, disabled }: {
  title: string;
  options: readonly { value: T; label: string; detail?: string; preview?: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset className="launch-field" disabled={disabled}>
      <legend className="launch-label">{title}</legend>
      <div className="launch-choice-list">
        {options.map(option => (
          <button key={option.value} type="button" className={option.preview ? "launch-choice launch-art-choice" : "launch-choice"}
            aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
            {option.preview}
            <span className="launch-choice-copy">
              <strong>{option.label}</strong>
              {option.detail && <small>{option.detail}</small>}
            </span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
