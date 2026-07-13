"use client"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="flex items-center gap-2 cursor-pointer hover:scale-110 transition-all duration-300 ease-in-out hover:underline hover:underline-offset-2 text-white md:text-[var(--violet)] bg-transparent border-0 p-0"
      onClick={() => router.back()}
    >
      <ArrowLeft aria-hidden />
      <span className="font-medium">Volver</span>
    </button>
  )
}