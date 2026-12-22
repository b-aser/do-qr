import Link from "next/link";
import { ArrowLeft, QrCode } from "lucide-react";

import QRNotFoundArt from "@/components/qr-not-found-art";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
        <QrCode className="size-3.5" aria-hidden />
        <span>Err_Scan_Failed · 404</span>
      </div>

      <QRNotFoundArt />

      <div className="flex max-w-md flex-col gap-2">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          This code doesn&apos;t resolve
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          The page you scanned or opened may have been moved, expired, or never
          existed.
        </p>
      </div>

      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "px-6")}>
        <ArrowLeft className="size-4" aria-hidden />
        Back to QR Generator
      </Link>
    </main>
  );
}
