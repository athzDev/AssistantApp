'use client';

import { useState } from 'react';
import { draftReply } from '../lib/actions/drafts';

const tones = [
  { value: 'formal', label: 'Formal' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'brief', label: 'Brief' }
] as const;

const lengths = [
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'long', label: 'Long' }
] as const;

export function DraftEditor() {
  const [context, setContext] = useState('');
  const [tone, setTone] = useState<'formal' | 'friendly' | 'brief'>('formal');
  const [length, setLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [output, setOutput] = useState<
    { subject: string; bodyMarkdown: string; bodyPlain: string } | null
  >(null);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div className="space-y-3 rounded-lg border bg-background p-4">
      <h2 className="text-sm font-semibold">Draft a response</h2>
      <textarea
        className="h-32 w-full rounded-md border p-2 text-sm"
        placeholder="Paste email or context here"
        value={context}
        onChange={(event) => setContext(event.target.value)}
      />
      <div className="flex gap-2 text-xs">
        <select
          value={tone}
          onChange={(event) => setTone(event.target.value as typeof tone)}
          className="rounded-md border p-2"
        >
          {tones.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={length}
          onChange={(event) => setLength(event.target.value as typeof length)}
          className="rounded-md border p-2"
        >
          {lengths.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          className="rounded-md bg-primary px-3 py-2 text-xs text-primary-foreground"
          onClick={async () => {
            if (!context.trim()) return;
            setIsLoading(true);
            try {
              const draft = await draftReply({
                context,
                tone,
                length,
                constraints: ['Do not send automatically', 'Highlight key decisions']
              });
              setOutput(draft);
            } catch (error) {
              setOutput({
                subject: 'Draft reply',
                bodyMarkdown: 'Unable to draft at this time.',
                bodyPlain: 'Unable to draft at this time.'
              });
            } finally {
              setIsLoading(false);
            }
          }}
        >
          {isLoading ? 'Drafting…' : 'Draft reply'}
        </button>
      </div>
      {output && (
        <div className="space-y-2 rounded-md border p-3 text-sm">
          <div className="font-semibold">Subject: {output.subject}</div>
          <pre className="whitespace-pre-wrap text-xs">{output.bodyMarkdown}</pre>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        Drafts only; you approve sending.
      </p>
    </div>
  );
}
