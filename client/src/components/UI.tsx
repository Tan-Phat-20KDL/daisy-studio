import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- BUTTON ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, ...props }, ref) => {
    const variants = {
      primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-200 border-transparent",
      secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200 border-transparent",
      outline: "bg-transparent border-slate-200 text-slate-700 hover:bg-slate-50 border",
      ghost: "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent",
      danger: "bg-rose-50 text-rose-600 hover:bg-rose-100 border-rose-100 border"
    };
    const sizes = {
      sm: "h-8 px-3 text-xs",
      md: "h-10 px-4 py-2",
      lg: "h-12 px-8 text-lg",
      icon: "h-10 w-10 p-0 flex items-center justify-center"
    };
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[size],
          className
        )}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading && <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

// --- INPUT ---
export const Input = React.forwardRef<HTMLInputElement, any>(
  ({ className, label, error, ...props }, ref) => (
    <div className="w-full space-y-2">
      {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
      <input
        className={cn(
          "flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 transition-all",
          error && "border-rose-500 focus-visible:ring-rose-500",
          className
        )}
        ref={ref}
        {...props}
      />
      {error && <p className="text-[0.8rem] font-medium text-rose-500">{error}</p>}
    </div>
  )
);
Input.displayName = "Input";

// --- CARD ---
export const Card = ({ children, className, title, action }: any) => (
  <div className={cn("rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm", className)}>
    {(title || action) && (
      <div className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
        {title && <h3 className="text-lg font-semibold leading-none tracking-tight">{title}</h3>}
        {action && <div>{action}</div>}
      </div>
    )}
    <div className="p-6 pt-2">{children}</div>
  </div>
);

// --- BADGE ---
export const Badge = ({ children, variant = 'default', className }: any) => {
  const variants: any = {
    default: "bg-slate-100 text-slate-900",
    primary: "bg-indigo-100 text-indigo-700",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-rose-100 text-rose-700",
  };
  return (
    <div className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-transparent", variants[variant], className)}>
      {children}
    </div>
  );
};

// --- TEXTAREA ---
export const Textarea = React.forwardRef<HTMLTextAreaElement, any>(
  ({ className, label, ...props }, ref) => (
    <div className="w-full space-y-2">
      {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500",
          className
        )}
        ref={ref}
        {...props}
      />
    </div>
  )
);
Textarea.displayName = "Textarea";

// --- TABLE (Sửa lỗi cho MarketResearch) ---
export const Table = ({ headers, data, renderRow }: any) => (
  <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            {headers.map((h: string, i: number) => (
              <th key={i} className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
          {data && data.length > 0 ? data.map((item: any, idx: number) => (
            <tr key={item.id || idx} className="hover:bg-slate-50/50 transition-colors">
              {renderRow(item)}
            </tr>
          )) : (
            <tr>
              <td colSpan={headers.length} className="px-6 py-10 text-center text-slate-400 italic">
                Chưa có dữ liệu hiển thị...
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);