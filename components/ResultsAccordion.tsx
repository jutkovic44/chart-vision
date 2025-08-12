"use client";
import type { Detection } from "@/lib/state";

export function ResultsAccordion({items}:{items:Detection[]}){
  return (
    <div className="space-y-3">
      {items.map((d, i)=> (
        <details key={i} className="rounded-xl bg-card p-4 border border-white/10">
          <summary className="cursor-pointer">{d.pattern.replaceAll("_"," ")} <span className="text-xs text-gray-400">({Math.round(d.confidence*100)}%)</span></summary>
          <div className="mt-2 text-sm text-gray-300">
            <p className="mb-2">{d.explanation}</p>
            <ul className="text-xs text-gray-400 list-disc pl-4">
              <li>Evidence: {d.evidence.join(", ")||"—"}</li>
              <li>Invalidation: {d.stopZones[0]?.note || "Break of structure below stop region"}</li>
            </ul>
          </div>
        </details>
      ))}
    </div>
  );
}