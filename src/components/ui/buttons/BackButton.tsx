"use client"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="flex items-center gap-2 border-0 bg-transparent p-0 text-white transition-colors duration-200 hover:text-white/80 hover:underline hover:underline-offset-2 md:text-[var(--lp-color-text-secondary)] md:hover:text-[var(--lp-color-action-primary)]"
      onClick={() => router.back()}
    >
      <ArrowLeft aria-hidden className="size-4 shrink-0" />
      <span className="font-medium">Volver</span>
    </button>
  )
}
