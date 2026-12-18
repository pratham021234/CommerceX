import {
  useId,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cx } from '../../utils/class-names';
import { Label } from '../typography/Typography';
import styles from './Forms.module.css';

interface BaseFieldProps {
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
}

function buildDescribedBy(
  hasHint: boolean,
  hasError: boolean,
  hintId: string,
  errorId: string,
  userDescribedBy?: string,
): string | undefined {
  const ids = [
    userDescribedBy,
    hasHint ? hintId : undefined,
    hasError ? errorId : undefined,
  ].filter((item): item is string => Boolean(item));
  return ids.length > 0 ? ids.join(' ') : undefined;
}

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, BaseFieldProps {}

export function Input({
  label,
  hint,
  error,
  required = false,
  disabled = false,
  id,
  className,
  'aria-describedby': userDescribedBy,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = buildDescribedBy(
    Boolean(hint),
    Boolean(error),
    hintId,
    errorId,
    userDescribedBy,
  );

  return (
    <div className={styles.field}>
      <Label htmlFor={inputId} required={required} disabled={disabled}>
        {label}
      </Label>
      <input
        id={inputId}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cx(styles.control, Boolean(error) && styles.controlError, className)}
        {...rest}
      />
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={styles.errorText} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>, BaseFieldProps {}

export function Textarea({
  label,
  hint,
  error,
  required = false,
  disabled = false,
  id,
  rows = 4,
  className,
  'aria-describedby': userDescribedBy,
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const hintId = `${textareaId}-hint`;
  const errorId = `${textareaId}-error`;
  const describedBy = buildDescribedBy(
    Boolean(hint),
    Boolean(error),
    hintId,
    errorId,
    userDescribedBy,
  );

  return (
    <div className={styles.field}>
      <Label htmlFor={textareaId} required={required} disabled={disabled}>
        {label}
      </Label>
      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cx(
          styles.control,
          styles.textarea,
          Boolean(error) && styles.controlError,
          className,
        )}
        {...rest}
      />
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={styles.errorText} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, BaseFieldProps {
  readonly options: ReadonlyArray<SelectOption>;
  readonly placeholder?: string;
}

export function Select({
  label,
  hint,
  error,
  options,
  placeholder,
  required = false,
  disabled = false,
  id,
  className,
  'aria-describedby': userDescribedBy,
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hintId = `${selectId}-hint`;
  const errorId = `${selectId}-error`;
  const describedBy = buildDescribedBy(
    Boolean(hint),
    Boolean(error),
    hintId,
    errorId,
    userDescribedBy,
  );

  return (
    <div className={styles.field}>
      <Label htmlFor={selectId} required={required} disabled={disabled}>
        {label}
      </Label>
      <select
        id={selectId}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cx(styles.control, Boolean(error) && styles.controlError, className)}
        {...rest}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={styles.errorText} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
}

export function Checkbox({
  label,
  hint,
  error,
  disabled = false,
  id,
  className,
  'aria-describedby': userDescribedBy,
  ...rest
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;
  const hintId = `${checkboxId}-hint`;
  const errorId = `${checkboxId}-error`;
  const describedBy = buildDescribedBy(
    Boolean(hint),
    Boolean(error),
    hintId,
    errorId,
    userDescribedBy,
  );

  return (
    <div className={styles.field}>
      <div className={styles.choiceRow}>
        <input
          id={checkboxId}
          type="checkbox"
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cx(styles.choiceInput, className)}
          {...rest}
        />
        <Label htmlFor={checkboxId} disabled={disabled}>
          {label}
        </Label>
      </div>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={styles.errorText} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  readonly label: string;
  readonly hint?: string;
}

export function Radio({
  label,
  hint,
  disabled = false,
  id,
  className,
  'aria-describedby': userDescribedBy,
  ...rest
}: RadioProps) {
  const generatedId = useId();
  const radioId = id ?? generatedId;
  const hintId = `${radioId}-hint`;
  const describedBy = buildDescribedBy(Boolean(hint), false, hintId, hintId, userDescribedBy);

  return (
    <div className={styles.field}>
      <div className={styles.choiceRow}>
        <input
          id={radioId}
          type="radio"
          disabled={disabled}
          aria-describedby={describedBy}
          className={cx(styles.choiceInput, className)}
          {...rest}
        />
        <Label htmlFor={radioId} disabled={disabled}>
          {label}
        </Label>
      </div>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface SwitchProps {
  readonly id?: string;
  readonly label: string;
  readonly hint?: string;
  readonly checked: boolean;
  readonly onCheckedChange: (nextChecked: boolean) => void;
  readonly disabled?: boolean;
}

export function Switch({
  id,
  label,
  hint,
  checked,
  onCheckedChange,
  disabled = false,
}: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const labelId = `${switchId}-label`;
  const hintId = `${switchId}-hint`;

  return (
    <div className={styles.field}>
      <div className={styles.switchRow}>
        <button
          id={switchId}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-labelledby={labelId}
          aria-describedby={hint ? hintId : undefined}
          disabled={disabled}
          className={styles.switchButton}
          onClick={() => {
            if (!disabled) {
              onCheckedChange(!checked);
            }
          }}
        >
          <span className={styles.switchThumb} aria-hidden="true" />
        </button>
        <Label id={labelId} htmlFor={switchId} disabled={disabled}>
          {label}
        </Label>
      </div>
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
