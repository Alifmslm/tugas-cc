import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import type { RemixiconComponentType } from "@remixicon/react";
import { RiAddLine, RiSearchLine, RiSubtractLine } from "@remixicon/react";
import { cx } from "@/utils/cx";

type Icon = RemixiconComponentType;

/** Label + hint/error di sekitar sebuah kontrol. */
export function Field({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: {
  id?: string;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="p5-label">
          {label}
          {required && <span className="text-p5-red"> *</span>}
        </label>
      )}
      {children}
      {error ? <span className="p5-hint !opacity-100 text-p5-red">{error}</span> : hint ? <span className="p5-hint">{hint}</span> : null}
    </div>
  );
}

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  icon?: Icon;
  size?: "sm" | "md";
  onChange?: (value: string) => void;
};

export function Input({ label, hint, error, icon: Icon, size = "md", className, id, onChange, required, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <Field id={inputId} label={label} hint={hint} error={error} required={required} className={className}>
      <div className="relative">
        {Icon && <Icon aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-p5-red" />}
        <input
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          className={cx("p5-input", Icon && "p5-input-icon", size === "sm" && "p5-input-sm")}
          onChange={(e) => onChange?.(e.target.value)}
          {...props}
        />
      </div>
    </Field>
  );
}

export function SearchInput(props: Omit<InputProps, "icon" | "type">) {
  return <Input type="search" icon={RiSearchLine} {...props} />;
}

type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> & {
  label?: ReactNode;
  hint?: ReactNode;
  onChange?: (value: string) => void;
};

export function Textarea({ label, hint, className, id, onChange, rows = 3, maxLength, value, ...props }: TextareaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const count = typeof value === "string" && maxLength ? `${value.length}/${maxLength}` : undefined;
  return (
    <Field id={inputId} label={label} hint={hint ?? count} className={className}>
      <textarea
        id={inputId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        className="p5-input resize-y"
        onChange={(e) => onChange?.(e.target.value)}
        {...props}
      />
    </Field>
  );
}

export function Select<T extends string>({
  label,
  value,
  onChange,
  options,
  size = "md",
  className,
  "aria-label": ariaLabel,
}: {
  label?: ReactNode;
  value: T;
  onChange: (value: T) => void;
  options: readonly T[] | { value: T; label: string }[];
  size?: "sm" | "md";
  className?: string;
  "aria-label"?: string;
}) {
  const id = useId();
  const opts = (options as readonly (T | { value: T; label: string })[]).map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  return (
    <Field id={id} label={label} className={className}>
      <select
        id={id}
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={cx("p5-input", size === "sm" && "p5-input-sm")}
      >
        {opts.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </Field>
  );
}

/** Input angka dengan tombol − / +. */
export function NumberStepper({
  label,
  hint,
  value,
  onChange,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  wide,
  className,
  "aria-label": ariaLabel,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  wide?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  const id = useId();
  const clamp = (n: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
  return (
    <Field id={id} label={label} hint={hint} className={className}>
      <div className={cx("p5-stepper", wide && "p5-stepper-wide flex")}>
        <button type="button" aria-label="Kurangi" disabled={value <= min} onClick={() => onChange(clamp(value - step))}>
          <RiSubtractLine aria-hidden className="size-4" />
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          aria-label={ariaLabel}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
        />
        <button type="button" aria-label="Tambah" disabled={value >= max} onClick={() => onChange(clamp(value + step))}>
          <RiAddLine aria-hidden className="size-4" />
        </button>
      </div>
    </Field>
  );
}

export function Switch({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }) {
  return (
    <label className="p5-switch">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="p5-switch-track" aria-hidden />
      <span className="p5-label">{children}</span>
    </label>
  );
}
