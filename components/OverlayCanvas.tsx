"use client";
import { useEffect, useRef } from "react";
import type { Overlay } from "@/lib/state";

export function OverlayCanvas({imgSrc, overlays}:{imgSrc:string; overlays:Overlay[]}){
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const img = new Image();
    img.onload = ()=>{
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#fbbf24";
      ctx.fillStyle = "rgba(251,191,36,0.12)";
      overlays.forEach(o=>{
        if(o.kind === "line"){
          const [a,b] = o.points;
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        } else if(o.kind === "box"){
          const [a,b] = o.points;
          ctx.beginPath(); ctx.rect(a.x,a.y,b.x-a.x,b.y-a.y); ctx.fill(); ctx.stroke();
        } else if(o.kind === "poly"){
          ctx.beginPath();
          o.points.forEach((p,i)=> i? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y));
          ctx.closePath(); ctx.stroke();
        } else if(o.kind === "label" && o.text){
          ctx.fillStyle = "#111827aa";
          ctx.fillRect(o.points[0].x, o.points[0].y-18, ctx.measureText(o.text).width+8, 20);
          ctx.fillStyle = "#fef3c7";
          ctx.fillText(o.text, o.points[0].x+4, o.points[0].y-4);
        }
      });
    };
    img.src = imgSrc;
  }, [imgSrc, overlays]);
  return <canvas ref={ref} className="w-full h-auto block rounded-xl overflow-hidden border border-white/10" />;
}