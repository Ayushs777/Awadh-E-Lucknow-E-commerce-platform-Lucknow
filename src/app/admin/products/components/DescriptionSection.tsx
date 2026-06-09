"use client";

import React from "react";
import { Sparkles } from "lucide-react";

interface DescriptionSectionProps {
  description: string;
  onFormatText: (format: string) => void;
  onAIDescription: () => void;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export default function DescriptionSection({
  description,
  onFormatText,
  onAIDescription,
  onChange,
}: DescriptionSectionProps) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm space-y-6">
      <div className="flex justify-between items-center border-b border-stone-100 pb-3">
        <h2 className="text-lg font-semibold text-stone-900">Description</h2>
        <button
          type="button"
          onClick={onAIDescription}
          className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer shadow-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-700" /> Generate with AI
        </button>
      </div>

      <div className="space-y-2">
        {/* Rich formatting toolbar */}
        <div className="flex items-center gap-2 border border-stone-200 border-b-0 rounded-t-md bg-stone-50 p-2 text-xs">
          <button
            type="button"
            onClick={() => onFormatText("bold")}
            className="rounded px-2.5 py-1 font-bold text-stone-700 hover:bg-stone-200 cursor-pointer"
          >
            Bold
          </button>
          <button
            type="button"
            onClick={() => onFormatText("heading")}
            className="rounded px-2.5 py-1 font-semibold text-stone-700 hover:bg-stone-200 cursor-pointer"
          >
            Heading (###)
          </button>
          <button
            type="button"
            onClick={() => onFormatText("list")}
            className="rounded px-2.5 py-1 text-stone-700 hover:bg-stone-200 cursor-pointer"
          >
            Bullet List (-)
          </button>
        </div>

        <textarea
          id="description"
          name="description"
          rows={8}
          required
          value={description}
          onChange={onChange}
          placeholder="Describe your product here... Injects standard markdown tags."
          className="w-full rounded-b-md border border-stone-200 border-t-0 bg-stone-50/50 px-4 py-3 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400"
        />
      </div>
    </div>
  );
}
