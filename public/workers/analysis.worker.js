// analysis.worker.js (ESM worker)
let cvReady = false;
let cv = null;

async function loadOpenCV(){
  if(cvReady) return;
  // Load via importScripts with SRI is not available for module workers; we fallback to dynamic import of UMD build hosted locally if needed.
  // Use jsDelivr CDN for OpenCV UMD
  if (typeof importScripts === 'function') {
    importScripts("https://cdn.jsdelivr.net/npm/opencv.js@4.10.0/opencv.js");
    await new Promise(res=>{
      const check = ()=> { if (self.cv && self.cv.Mat) { res(); } else setTimeout(check, 50); };
      check();
    });
    cv = self.cv;
    cvReady = true;
  } else {
    // Fallback: try dynamic import (won't work on strict CSP without wasm-unsafe-eval allowed)
    throw new Error("Worker environment does not support importScripts.");
  }
}

function toMatFromImageBitmap(bitmap){
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0);
  const imgData = ctx.getImageData(0,0,bitmap.width, bitmap.height);
  const mat = cv.matFromImageData(imgData);
  return mat;
}

function preprocess(src){
  const gray = new cv.Mat();
  const den = new cv.Mat();
  const edges = new cv.Mat();
  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
  cv.GaussianBlur(gray, den, new cv.Size(3,3), 0);
  cv.Canny(den, edges, 50, 150, 3, false);
  gray.delete(); den.delete();
  return edges;
}

function houghLines(edges){
  const lines = new cv.Mat();
  cv.HoughLinesP(edges, lines, 1, Math.PI/180, 80, 60, 8);
  const out = [];
  for(let i=0; i<lines.rows; i++){
    const [x1,y1,x2,y2] = lines.intPtr(i);
    out.push({x1,y1,x2,y2});
  }
  lines.delete();
  return out;
}

function simpleDetectors(lines, width, height){
  // Very naive heuristic detectors: look for roughly horizontal lines (support/resistance)
  // and converging lines (triangles), channels (parallel lines), and neckline (H&S visual).
  const deg = (x1,y1,x2,y2)=> Math.atan2(y2-y1, x2-x1)*180/Math.PI;
  const near = (a,b,t)=> Math.abs(a-b) <= t;

  const horizontals = lines.filter(l=> near(deg(l.x1,l.y1,l.x2,l.y2), 0, 8));
  const slopes = lines.map(l=> ({...l, m: (l.y2-l.y1)/(l.x2-l.x1+1e-6)}));
  const overlays = [];
  const detected = [];

  if (horizontals.length >= 2){
    // potential range/channel with horizontal S/R
    const ySorted = [...horizontals].sort((a,b)=> ((a.y1+a.y2)/2) - ((b.y1+b.y2)/2));
    const top = ySorted[0], bot = ySorted[ySorted.length-1];
    const heightPx = Math.abs(((top.y1+top.y2)/2) - ((bot.y1+bot.y2)/2));
    if (heightPx > height*0.08){
      overlays.push({kind:"line", points:[{x:0,y:(top.y1+top.y2)/2},{x:width,y:(top.y1+top.y2)/2}]});
      overlays.push({kind:"line", points:[{x:0,y:(bot.y1+bot.y2)/2},{x:width,y:(bot.y1+bot.y2)/2}]});
      detected.push({
        pattern: "channel_up",
        confidence: 0.42,
        explanation: "Parallel horizontal bounds may indicate a channel or consolidation.",
        entryZones: [{yPx:(top.y1+top.y2)/2, note:"Break above upper bound"}],
        stopZones: [{yPx:(bot.y1+bot.y2)/2, note:"Invalid if closes back inside"}],
        targets: [{label:"1R"},{label:"2R"},{label:"measured_move"}],
        riskReward: { rMultipleTargets: [{label:"1R", r:1},{label:"2R", r:2}]},
        evidence: ["swing_structure","clean_neckline"],
        overlays: []
      });
    }
  }

  // Triangle: find two lines with opposite slope signs and converging intersection in the image bounds
  const pos = slopes.filter(s=> s.m >  0.2);
  const neg = slopes.filter(s=> s.m < -0.2);
  if (pos.length && neg.length){
    const a = pos[0], b = neg[0];
    const m1=a.m, m2=b.m;
    const c1 = a.y1 - m1*a.x1;
    const c2 = b.y1 - m2*b.x1;
    const xi = (c2 - c1) / (m1 - m2);
    const yi = m1*xi + c1;
    if (xi>0 && xi<width && yi>0 && yi<height){
      overlays.push({kind:"line", points:[{x:0,y:c1},{x:width,y:m1*width+c1}]});
      overlays.push({kind:"line", points:[{x:0,y:c2},{x:width,y:m2*width+c2}]});
      detected.push({
        pattern: "symmetrical_triangle",
        confidence: 0.52,
        explanation: "Two converging trendlines detected (opposite slopes).",
        entryZones: [{yPx: yi, note:"Breakout beyond either trendline"}],
        stopZones: [{yPx: yi+height*0.06, note:"Invalid on sustained return inside"}],
        targets: [{label:"measured_move"}],
        riskReward: { rMultipleTargets: [{label:"1R", r:1},{label:"2R", r:2},{label:"3R", r:3}]},
        evidence: ["trend_agreement","break_of_structure"],
        overlays: []
      });
    }
  }

  // H&S (very rough): look for nearly horizontal line mid-screen and three local peaks
  // We approximate by counting horizontal segments and place a "neckline" near mid-height.
  if (horizontals.length > 3){
    const yvals = horizontals.map(l => (l.y1+l.y2)/2);
    const avg = yvals.reduce((a,b)=>a+b,0)/yvals.length;
    overlays.push({kind:"line", points:[{x:0,y:avg},{x:width,y:avg}], text:"Neckline"});
    detected.push({
      pattern: "head_and_shoulders",
      confidence: 0.38,
      explanation: "Possible neckline and swing peaks/valleys around it.",
      entryZones: [{yPx: avg, note:"Break below neckline"}],
      stopZones: [{yPx: avg + height*0.05, note:"Invalid if reclaims above neckline"}],
      targets: [{label:"1R"},{label:"2R"}],
      riskReward: { rMultipleTargets: [{label:"1R", r:1}]},
      evidence: ["swing_structure","clean_neckline"],
      overlays: [{kind:"label", points:[{x:10,y:avg-6}], text:"Neckline"}]
    });
  }

  return {detected, overlays};
}

self.onmessage = async (e)=>{
  if(e.data?.type === "analyze"){
    try{
      await loadOpenCV();
      const bitmap = e.data.image;
      const src = toMatFromImageBitmap(bitmap);
      const edges = preprocess(src);
      const lines = houghLines(edges);
      const {detected, overlays} = simpleDetectors(lines, src.cols, src.rows);

      // OCR worker (optional) - we won't run OCR here to save time; separate worker could be used.

      const result = {
        detected,
        meta: { width: src.cols, height: src.rows, processedAt: new Date().toISOString(), version: "1.0.0" }
      };
      src.delete(); edges.delete();
      self.postMessage({ type:"result", payload: result });
    } catch(err){
      self.postMessage({ type:"error", payload: String(err) });
    }
  }
};