"use client";

import { useLinkStatus } from "next/link";
import { LoaderCircle } from "lucide-react";

export default function MediaCardLoadingOverlay() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return (
    <span
      role="status"
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-lg bg-black/75 text-sm text-white"
    >
      <LoaderCircle size={26} className="animate-spin text-cyan-400" />
      Loading...
    </span>
  );
}
