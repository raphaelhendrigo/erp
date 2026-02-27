import * as React from 'react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
};

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition';
  const variants: Record<string, string> = {
    primary: 'bg-teal-700 text-white hover:bg-teal-800',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
    danger: 'bg-rose-700 text-white hover:bg-rose-800',
  };

  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function Card({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-lg border border-slate-200 bg-white p-4 shadow-sm ${className}`} {...props} />;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
      {...props}
    />
  );
}

export function Badge({ children, className = '' }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={`inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold ${className}`}>
      {children}
    </span>
  );
}
