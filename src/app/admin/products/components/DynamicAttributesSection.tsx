"use client";

import React from "react";

interface DynamicAttributesSectionProps {
  productType: string;
  activeAttributeNames: string[];
  attributes: Record<string, string>;
  onChange: (name: string, value: string) => void;
}

export default function DynamicAttributesSection({
  productType,
  activeAttributeNames,
  attributes,
  onChange,
}: DynamicAttributesSectionProps) {
  if (activeAttributeNames.length === 0) return null;

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm space-y-6">
      <h2 className="text-lg font-semibold border-b border-stone-100 pb-3 text-stone-900">
        Product Specifications ({productType})
      </h2>
      
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {activeAttributeNames.map((name) => (
          <div key={name} className="space-y-2">
            <label htmlFor={`attr-${name}`} className="text-sm font-semibold text-stone-700">
              {name}
            </label>
            <input
              id={`attr-${name}`}
              name={name}
              required
              value={attributes[name] || ""}
              onChange={(e) => onChange(name, e.target.value)}
              placeholder={`Enter ${name.toLowerCase()}`}
              className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
