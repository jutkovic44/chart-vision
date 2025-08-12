"use client";
import { store } from "@/lib/state";
import { ExportCSVButton } from "@/components/ExportCSVButton";
import { ExportPDFButton } from "@/components/ExportPDFButton";

export default function ResultsPage(){
  const ids = Object.keys(store.results);
  const first = store.results[ids[0]];
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Results</h1>
      {!ids.length && <p className="text-sm text-gray-400">No results yet. Go to Analyze.</p>}
      {ids.length>0 && (
        <div className="rounded-2xl bg-card p-4 border border-white/10">
          <p className="text-sm text-gray-300">Entries: {first.detected.length}</p>
          <div className="mt-3 flex gap-2">
            <ExportCSVButton analysis={first}/>
            <ExportPDFButton analysis={first}/>
          </div>
          <p className="mt-4 text-xs text-gray-400">Educational only. Not financial advice.</p>
        </div>
      )}
    </div>
  );
}