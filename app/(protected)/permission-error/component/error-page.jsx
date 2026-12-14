"use client"

import { ShieldX, ArrowLeft, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

const ErrorPage = () => {
  const router = useRouter()

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] py-16 px-4">
      <div className="relative mb-8">
        <div className="flex items-center justify-center w-24 h-24 rounded-2xl bg-destructive/10 border border-destructive/20">
          <ShieldX className="w-12 h-12 text-destructive" strokeWidth={1.5} />
        </div>
        <span className="absolute inset-0 rounded-2xl border border-destructive/30 animate-ping opacity-30" />
      </div>

      <div className="text-center max-w-md space-y-3 mb-10">
        <p className="text-xs font-semibold tracking-widest uppercase text-destructive/80">
          Access Denied
        </p>
        <h1 className="text-2xl font-bold text-mono tracking-tight">
          You don't have permission
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          You don't have the required permissions to access this page. Contact your
          administrator if you believe this is an error.
        </p>
      </div>
    </div>
  )
}

export default ErrorPage
