"use client";
export function ImageTile({src}:{src:string}){
  return (
    <div className="rounded-xl overflow-hidden bg-black/30 border border-white/10">
      <img src={src} alt="chart" className="w-full h-auto block"/>
    </div>
  );
}