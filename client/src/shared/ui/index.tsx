import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  SelectHTMLAttributes,
} from 'react';
import type { PropsWithChildren, ReactNode } from 'react';
import { forwardRef } from 'react';

export function Page({
  children,
  className = '',
}: PropsWithChildren<{ className?: string }>) {
  return (
    <main
      className={`mx-auto w-full max-w-6xl px-6 py-10 sm:px-10 sm:py-12 ${className}`}
    >
      {children}
    </main>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div>
        {eyebrow && (
          <p className="mb-2 text-sm font-medium text-[var(--accent)]">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-2xl leading-6 text-[var(--secondary)]">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
export function Card({
  children,
  className = '',
  ...props
}: PropsWithChildren<{ className?: string }> &
  React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={`rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow)] sm:p-6 ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}
export function Button({
  children,
  className = '',
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
}) {
  const variants = {
    primary: 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]',
    secondary:
      'border border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--raised)]',
    ghost: 'text-[var(--secondary)] hover:bg-[var(--raised)]',
    danger: 'text-red-700 hover:bg-red-50',
  };
  return (
    <button
      className={`inline-flex min-h-10 items-center justify-center rounded-[var(--control-radius)] px-4 py-2 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
const field =
  'w-full rounded-[var(--control-radius)] border border-[var(--border)] bg-white px-3 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] transition-colors focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/20';
export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function Input({ className = '', ...props }, ref) {
  return (
    <input
      ref={ref}
      className={`${field} aria-[invalid=true]:border-red-600 aria-[invalid=true]:focus:ring-red-600/20 disabled:opacity-60 ${className}`}
      {...props}
    />
  );
});
export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className = '', ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={`${field} min-h-28 resize-y ${className}`}
      {...props}
    />
  );
});
export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className = '', ...props }, ref) {
  return <select ref={ref} className={`${field} ${className}`} {...props} />;
});
