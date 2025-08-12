export type Overlay = { kind: "line"|"box"|"poly"|"label"; points:{x:number;y:number}[]; text?:string };
export type Detection = {
  pattern: string;
  confidence: number;
  explanation: string;
  entryZones: Array<{ price?: number; yPx?: number; note?: string }>;
  stopZones: Array<{ price?: number; yPx?: number; note?: string }>;
  targets: Array<{ label: "1R"|"2R"|"3R"|"measured_move"|"custom"; price?: number; yPx?: number }>;
  riskReward: { rMultipleTargets: Array<{label:string; r:number}> };
  evidence: Array<string>;
  overlays: Overlay[];
};
export type Analysis = {
  detected: Detection[];
  ocr?: { symbol?: string; timeframe?: string; exchange?: string };
  meta: { width:number; height:number; processedAt:string; version:string };
};
class Store {
  images: { id:string; url:string; file?:File; width?:number; height?:number }[] = [];
  results: Record<string, Analysis> = {};
}
export const store = new Store();