"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { store } from "@/lib/state";

const MAX_FILES = 10;
const MAX_MB = 10;
const MIN_W = 400, MIN_H = 300;

export default function Dropzone(){
  const [error, setError] = useState<string|null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFiles = useCallback(async (files: FileList|File[])=>{
    setError(null);
    const arr = Array.from(files);
    if(arr.length > MAX_FILES) return setError(`Max ${MAX_FILES} images per batch.`);
    for(const f of arr){
      if(!/^image\//.test(f.type)) return setError("Only images allowed.");
      if(f.size > MAX_MB*1024*1024) return setError(`File too large (>${MAX_MB}MB).`);
      const url = URL.createObjectURL(f);
      const img = new Image();
      await new Promise(res=>{ img.onload = res; img.src = url; });
      if(img.width < MIN_W || img.height < MIN_H) return setError("Image too small (min 400x300).");
      store.images.push({ id: crypto.randomUUID(), url, file:f, width: img.width, height: img.height });
    }
    window.location.href = "/analyze/";
  },[]);

  useEffect(()=>{
    const handler = async (e: ClipboardEvent)=>{
      const items = e.clipboardData?.items;
      if(!items) return;
      const imgs = [];
      for(const it of items) if(it.type.startsWith("image/")) imgs.push(it.getAsFile());
      if(imgs.length) await onFiles(imgs as any);
    };
    window.addEventListener("paste", handler as any);
    return ()=> window.removeEventListener("paste", handler as any);
  }, [onFiles]);

  return (
    <div className="rounded-2xl bg-card p-6 shadow">
      <div
        className="border-2 border-dashed border-white/20 rounded-xl p-10 text-center"
        onDragOver={e=>e.preventDefault()}
        onDrop={e=>{ e.preventDefault(); if(e.dataTransfer?.files) onFiles(e.dataTransfer.files); }}
      >
        <p className="mb-2 text-sm">Drag & Drop up to 10 images, paste from clipboard, or</p>
        <button className="rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/20" onClick={()=> inputRef.current?.click()}>Browse…</button>
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={e=> e.currentTarget.files && onFiles(e.currentTarget.files)} />
      </div>
      {error && <p className="mt-2 text-red-400 text-sm">{error}</p>}
      <p className="mt-4 text-xs text-gray-400">Clipboard paste supported. No files leave your device.</p>
    </div>
  );
}