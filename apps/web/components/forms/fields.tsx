'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

export type FieldErrors = Record<string, string | undefined>;

/** Renders a validation key from form.errors, with any limits the field has. */
export function FieldError({ id, error, values }: { id: string; error?: string; values?: Record<string, number> }) {
  const t = useTranslations('form.errors');
  return (
    <AnimatePresence initial={false}>
      {error ? (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, height: 0, y: -4 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25 }}
          className="flex items-center gap-1.5 pt-1.5 text-sm text-[#b3261e]"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          {t(error as 'required', { min: values?.min ?? 1, max: values?.max ?? 40 })}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}

interface BaseProps {
  name: string;
  label: string;
  error?: string;
  required?: boolean;
  className?: string;
  limits?: Record<string, number>;
}

export function TextField({
  name,
  label,
  error,
  required,
  className = '',
  limits,
  ...input
}: BaseProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name'>) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="text-clay" aria-hidden="true"> *</span> : null}
      </label>
      <motion.input
        id={id}
        name={name}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="field"
        animate={error ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.4 }}
        {...(input as object)}
      />
      <FieldError id={`${id}-error`} error={error} values={limits} />
    </div>
  );
}

export function SelectField({
  name,
  label,
  error,
  required,
  className = '',
  options,
  ...select
}: BaseProps & { options: Array<{ value: string; label: string }> } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'name'>) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="text-clay" aria-hidden="true"> *</span> : null}
      </label>
      <select
        id={id}
        name={name}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="field"
        {...select}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

export function TextAreaField({
  name,
  label,
  error,
  required,
  className = '',
  ...textarea
}: BaseProps & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'name'>) {
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="text-clay" aria-hidden="true"> *</span> : null}
      </label>
      <textarea
        id={id}
        name={name}
        required={required}
        rows={4}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="field resize-y"
        {...textarea}
      />
      <FieldError id={`${id}-error`} error={error} values={{ max: 2000 }} />
    </div>
  );
}

/** Off-screen field that only bots fill in. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
      <label htmlFor="f-website">Website</label>
      <input id="f-website" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
    </div>
  );
}
