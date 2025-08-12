// ocr.worker.js (ESM worker)
let tesseractLoading = false;
let Tesseract = null;

async function loadTesseract(){
  if(tesseractLoading) return;
  tesseractLoading = true;
  importScripts("https://cdn.jsdelivr.net/npm/tesseract.js@5.0.5/dist/tesseract.min.js");
  // Tesseract is available as Tesseract
  if (!self.Tesseract) throw new Error("Failed to load Tesseract.js");
  Tesseract = self.Tesseract;
}

self.onmessage = async (e)=>{
  if(e.data?.type === "ocr"){
    try{
      await loadTesseract();
      const bitmap = e.data.image;
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bitmap, 0, 0);
      const blob = await canvas.convertToBlob();
      const arrBuf = await blob.arrayBuffer();
      const uint8 = new Uint8Array(arrBuf);
      const { data: { text } } = await Tesseract.recognize(uint8, "eng", { tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-/" });
      // naive parse
      const symbol = (text.match(/[A-Z]{1,5}/)||[])[0];
      const timeframe = (text.match(/(1|5|15|30|60|240|D|W|M)(?:\\s?min|m|h|D|W|M)?/i)||[])[0];
      self.postMessage({ type:"result", payload: { symbol, timeframe } });
    }catch(err){
      self.postMessage({ type:"error", payload: String(err) });
    }
  }
};