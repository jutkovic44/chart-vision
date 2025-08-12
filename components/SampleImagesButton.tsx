"use client";
import { Images } from "lucide-react";
import { useRouter } from "next/navigation";

export function SampleImagesButton(){
  const router = useRouter();
  return (
    <button
      className="rounded-xl bg-white/10 px-3 py-2 text-sm hover:bg-white/20 inline-flex gap-2 items-center"
      onClick={()=> router.push("/analyze/?samples=1")}
      data-testid="samples-btn"
    >
      <Images size={16}/> Try Sample Images
    </button>
  );
}