import type { ComponentProps, ReactNode } from "react";

type TextFieldProps = ComponentProps<"input"> & {
  name: string;
  label: string;
  error?: string;
  hint?: string;
};

export function TextField({ label, error, hint, ...input }: TextFieldProps) {
  const noteId = `${input.name}-note`;
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={input.name} className="font-medium">
        {label}
      </label>
      <input
        id={input.name}
        dir="ltr"
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}
        className="mt-1.5 block min-h-12 w-full rounded-control border border-ink/45 bg-white px-3 aria-invalid:border-2 aria-invalid:border-thread [&[dir=ltr]]:text-end"
        {...input}
      />
      {note && (
        <p
          id={noteId}
          className={error ? "mt-1.5 text-base text-thread" : "mt-1.5 text-base text-ink-soft"}
        >
          {note}
        </p>
      )}
    </div>
  );
}

type CheckFieldProps = {
  name: string;
  children: ReactNode;
  error?: string;
  defaultChecked?: boolean;
};

export function CheckField({ name, children, error, defaultChecked }: CheckFieldProps) {
  const noteId = `${name}-note`;
  return (
    <div>
      <label className="flex items-start gap-3 text-base">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? noteId : undefined}
          className="mt-1 size-5 shrink-0 accent-ink"
        />
        <span>{children}</span>
      </label>
      {error && (
        <p id={noteId} className="mt-1 ps-8 text-base text-thread">
          {error}
        </p>
      )}
    </div>
  );
}
