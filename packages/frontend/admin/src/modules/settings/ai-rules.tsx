import { Textarea } from '@affine/admin/components/ui/textarea';
import { cn } from '@affine/admin/utils';
import { useEffect } from 'react';

import type { CustomConfigInputProps } from './config-input-row';

// Kamayuq (#38): reglas de la IA de la organización. Mismo tope que el servidor
// (AI_RULES_MAX_LENGTH en plugins/copilot/config.ts).
export const AI_RULES_MAX_LENGTH = 8000;

const PLACEHOLDER = `For example:
- Write in Spanish from Argentina, using "vos".
- Say "espacio de trabajo", never "workspace".
- When you are not sure about a fact, say so instead of guessing.
- Do not include personal data (ID numbers, phone numbers, addresses) in pages or replies.`;

export function AiRulesInput({
  defaultValue,
  onChange,
  error,
  onValidationChange,
}: CustomConfigInputProps) {
  const value = typeof defaultValue === 'string' ? defaultValue : '';
  const tooLong = value.length > AI_RULES_MAX_LENGTH;

  useEffect(() => {
    onValidationChange?.(
      tooLong
        ? `The rules can have up to ${AI_RULES_MAX_LENGTH} characters.`
        : undefined
    );
  }, [onValidationChange, tooLong]);

  return (
    <div className="flex flex-col gap-1">
      <Textarea
        value={value}
        placeholder={PLACEHOLDER}
        rows={8}
        onChange={event => onChange(event.target.value)}
        className={cn(
          'w-full min-h-40',
          error
            ? 'border-destructive hover:border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20'
            : undefined
        )}
        data-testid="ai-rules-input"
      />
      <div
        className={cn(
          'self-end text-xs',
          tooLong ? 'text-destructive' : 'text-muted-foreground'
        )}
      >
        {value.length} / {AI_RULES_MAX_LENGTH}
      </div>
    </div>
  );
}
