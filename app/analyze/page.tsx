"use client";
import { useEffect, useMemo, useState } from "react";
import Dropzone from "@/components/Dropzone";
import { store, type Analysis, type Overlay } from "@/lib/state";
import { OverlayCanvas } from "@/components/OverlayCanvas";
import { ResultsAccordion } from "@/components/ResultsAccordion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

type WorkerMessage = { type:"ready"|"progress"|"result"|"error"; payload?:any };

export default function AnalyzePage(){
  const [selected, setSelected] = useState<string|null>(null);
  const [analysis, setAnalysis] = useState<Analysis|null>(null);
  const [overlays, setOverlays] = useState<Overlay[]>([]);
  const params = useSearchParams();

  useEffect(()=>{
    if(params.get("samples")){
      // Load 3 bundled samples
      const urls = ["/samples/sample_hs.png","/samples/sample_triangle.png","/samples/sample_trend_up.png"];
      store.images = urls.map(u=>({ id: crypto.randomUUID(), url: u }));
      setSelected(store.images[0]?.id ?? null);
    } else {
      setSelected(store.images[0]?.id ?? null);
    }
  }, [params]);

  const current = useMemo(()=> store.images.find(i => i.id === selected) ?? store.images[0], [selected]);

  const runAnalysis = async ()=>{
    if(!current) return;
    setAnalysis(null); setOverlays([]);
    const res = await fetch(current.url);
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);

    const worker = new Worker("/workers/analysis.worker.js", { type: "module" });
    const msg: WorkerMessage = await new Promise((resolve)=>{
      worker.onmessage = (e)=>{
        if(e.data?.type === "result" || e.data?.type === "error") resolve(e.data);
      };
      worker.postMessage({ type:"analyze", image: bitmap }, [bitmap]);
    });
    worker.terminate();
    if(msg.type === "result"){
      const data = msg.payload as Analysis;
      store.results[current.id] = data;
      setAnalysis(data);
      const flat = data.detected.flatMap(d => d.overlays);
      setOverlays(flat);
    } else {
      alert("Analysis failed. Try a clearer image.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4">
        {!store.images.length && <Dropzone/>}
        {store.images.length > 0 && (
          <div className="space-y-3">
            <div className="flex gap-2 overflow-x-auto">
              {store.images.map(img => (
                <button key={img.id}
                  className={"px-3 py-1 rounded-lg text-sm " + (img.id===selected ? "bg-white/20" : "bg-white/10")}
                  onClick={()=> setSelected(img.id)}>{img.url.split("/").pop()}</button>
              ))}
            </div>
            {current && <OverlayCanvas imgSrc={current.url} overlays={overlays}/>}
          </div>
        )}
      </div>
      <aside className="space-y-3">
        <div className="rounded-2xl bg-card p-4 border border-white/10">
          <button onClick={runAnalysis} className="rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/20 w-full">Analyze</button>
          <p className="mt-2 text-xs text-gray-400">Runs in your browser via Web Workers (OpenCV.js + Tesseract.js).</p>
        </div>
        {analysis && (
          <div className="rounded-2xl bg-card p-4 border border-white/10">
            <h3 className="font-semibold mb-2">Detections</h3>
            <ResultsAccordion items={analysis.detected}/>
            <div className="mt-4 flex gap-2">
              <a href="/results/" className="rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/20">View Results</a>
              <a href="/reports/" className="rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/20">Export</a>
            </div>
          </div>
        )}
        <div className="rounded-2xl bg-card p-4 border border-white/10 text-xs text-gray-400">
          <p>Disclaimer: For educational purposes only. Not investment advice.</p>
        </div>
      </aside>
    </div>
  );
}