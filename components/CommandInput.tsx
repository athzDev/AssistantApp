'use client';

import { ChangeEvent } from 'react';
import { cn } from '../utils/cn';

const hints = [
  '/summarize emails',
  '/schedule',
  '/task',
  '/remind',
  '/draft'
];

export function CommandInput({
  value,
  onChange,
  disabled,
  placeholder
}: {
  value: string;
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <textarea
        className={cn(
          'w-full rounded-md border bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring focus-visible:ring-primary',
          disabled && 'opacity-60'
        )}
        rows={3}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
      />
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        Hints:
        {hints.map((hint) => (
          <span key={hint} className="rounded-full border px-2 py-0.5">
            {hint}
          </span>
        ))}
      </div>
    </div>
  );
}
