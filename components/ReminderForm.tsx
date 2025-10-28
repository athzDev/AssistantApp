'use client';

import { useState, useTransition } from 'react';
import { createReminderFromNL } from '../lib/actions/reminders';
import { describeParsedRange } from '../lib/nlp';

export function ReminderForm() {
  const [isPending, startTransition] = useTransition();
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          try {
            const result = await createReminderFromNL(text);
            setPreview(describeParsedRange(result.interpretation));
            setText('');
          } catch (error) {
            setPreview('Could not create reminder. Please refine the phrasing.');
          }
        });
      }}
    >
      <textarea
        name="reminder"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Remind me to send the report every weekday at 9am"
        className="rounded-md border p-2 text-sm"
        rows={3}
        required
      />
      <button
        type="submit"
        className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
        disabled={isPending}
      >
        {isPending ? 'Interpreting…' : 'Create reminder'}
      </button>
      {preview && <div className="text-xs text-muted-foreground">{preview}</div>}
    </form>
  );
}
