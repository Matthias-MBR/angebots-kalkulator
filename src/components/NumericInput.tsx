"use client";

import { useState } from "react";
import { parseLocalizedNumber } from "@/lib/format";

interface NumericInputProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  integer?: boolean;
  suffix?: string;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

function formatInputValue(value: number, integer?: boolean): string {
  if (!Number.isFinite(value)) return "0";
  if (integer) return String(Math.round(value));
  return String(value).replace(".", ",");
}

export function NumericInput({
  id,
  value,
  onChange,
  min = 0,
  max,
  integer = false,
  suffix,
  placeholder = "0",
  ariaLabel,
  className = "",
}: NumericInputProps) {
  const [draftText, setDraftText] = useState<string>("");
  const [isFocused, setIsFocused] = useState(false);

  const displayedText = isFocused
    ? draftText
    : formatInputValue(value, integer);

  const clampValue = (raw: number): number => {
    let next = integer ? Math.round(raw) : raw;
    if (min !== undefined && next < min) next = min;
    if (max !== undefined && next > max) next = max;
    return next;
  };

  const handleChange = (raw: string) => {
    const filtered = raw.replace(/[^0-9.,]/g, "");
    setDraftText(filtered);

    if (filtered === "" || filtered === "," || filtered === ".") {
      onChange(min > 0 ? min : 0);
      return;
    }

    onChange(clampValue(parseLocalizedNumber(filtered)));
  };

  const handleBlur = () => {
    setIsFocused(false);
    const parsed = clampValue(parseLocalizedNumber(draftText));
    onChange(parsed);
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <input
        id={id}
        type="text"
        inputMode={integer ? "numeric" : "decimal"}
        aria-label={ariaLabel}
        value={displayedText}
        placeholder={placeholder}
        onFocus={(e) => {
          setDraftText(formatInputValue(value, integer));
          setIsFocused(true);
          e.currentTarget.select();
        }}
        onBlur={handleBlur}
        onChange={(e) => handleChange(e.target.value)}
        className={`w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 tabular-nums shadow-2xs transition-colors placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 ${
          suffix ? "pr-11" : ""
        }`}
      />
      {suffix ? (
        <span className="pointer-events-none absolute right-3 select-none text-xs font-medium text-slate-500">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}
