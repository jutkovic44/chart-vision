"use client";
import type { Analysis } from "@/lib/state";

export function ExportCSVButton({analysis}:{analysis:Analysis}){
  const onClick = ()=>{
    const rows = [["pattern","confidence","evidence","entry_note","stop_note","targets"]];
    analysis.detected.forEach(d=>{
      rows.push([
        d.pattern, d.confidence.toFixed(2),
        d.evidence.join("|"),
        d.entryZones.map(z=>z.note||"").join("|"),
        d.stopZones.map(z=>z.note||"").join("|"),
        d.targets.map(t=>t.label).join("|")
      ]);
    });
    const csv = rows.map(r=> r.map(v => `"${(v||"").toString().replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], {type:"text/csv"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "analysis.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return <button onClick={onClick} className="rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/20">Download CSV</button>;
}