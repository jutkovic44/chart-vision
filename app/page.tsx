"use client";
import { Upload, Wand2, Images } from "lucide-react";
import Link from "next/link";
import { SampleImagesButton } from "@/components/SampleImagesButton";

export default function Home() {
  return (
    <section className="grid gap-6 md:grid-cols-2">
      <div className="rounded-2xl bg-card p-6 shadow">
        <h1 className="mb-2 text-2xl font-semibold">Upload or Paste Charts</h1>
        <p className="mb-4 text-sm text-gray-300">Analyze screenshots of charts directly in your browser. No servers, no tracking.</p>
        <div className="flex gap-3">
          <Link href="/analyze/" className="rounded-xl bg-white/10 px-4 py-2 text-sm hover:bg-white/20 focus-ring inline-flex items-center gap-2">
            <Upload size={16}/> Go to Analyzer
          </Link>
          <SampleImagesButton />
        </div>
      </div>

      <div className="rounded-2xl bg-card p-6 shadow">
        <h2 className="mb-2 text-xl font-semibold flex items-center gap-2"><Wand2 size={18}/> What it detects</h2>
        <ul className="list-disc pl-5 text-sm text-gray-300 space-y-1">
          <li>Head & Shoulders, Double Top/Bottom, Cup & Handle</li>
          <li>Triangles, Wedges, Flags, Channels</li>
          <li>Breakouts, Pullbacks to visible MAs</li>
          <li>Basic S/R, trend lines, swing structure</li>
        </ul>
        <p className="mt-3 text-xs text-gray-400">Runs via Web Workers using OpenCV.js & Tesseract.js (WASM).</p>
      </div>
    </section>
  );
}