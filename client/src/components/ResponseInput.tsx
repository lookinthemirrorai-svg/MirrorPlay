import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

interface ResponseInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
}

export default function ResponseInput({
  value,
  onChange,
  placeholder = "Type your response here...",
  maxLength = 500,
}: ResponseInputProps) {
  const charCount = value.length;
  const isNearLimit = charCount > maxLength * 0.8;

  return (
    <div className="space-y-2">
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-[140px] resize-none text-base"
        maxLength={maxLength}
        data-testid="input-response"
      />
      <div className="flex justify-end">
        <span
          className={`text-sm ${isNearLimit ? "text-destructive" : "text-muted-foreground"}`}
        >
          {charCount}/{maxLength}
        </span>
      </div>
    </div>
  );
}
