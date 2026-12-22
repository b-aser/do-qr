import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How QR-er handles your data: 100% client-side QR code generation with no accounts, no cookies, no tracking, and no server uploads.",
  alternates: {
    canonical: "/privacy",
  },
};

const LAST_UPDATED = "December 22, 2026";

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex flex-col gap-4">
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "w-fit -ml-2.5 text-muted-foreground hover:text-foreground",
          )}
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to generator
        </Link>

        <div className="flex flex-col gap-2">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            <ShieldCheck className="size-3.5" aria-hidden />
            <span>Last updated {LAST_UPDATED}</span>
          </div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            This policy explains exactly what happens when you use{" "}
            <strong className="font-medium text-foreground">QR-er</strong> —
            because the entire generator runs inside your browser, we collect
            almost nothing.
          </p>
        </div>
      </div>

      <section className="rounded-lg border border-border bg-muted/30 p-5 text-sm">
        <p className="mb-2 font-semibold text-foreground">Short version</p>
        <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>
            Your QR code text, URLs, colors, styles, and uploaded logos{" "}
            <strong className="font-medium text-foreground">
              never leave your device
            </strong>
            .
          </li>
          <li>
            There are <strong className="font-medium text-foreground">no</strong>{" "}
            user accounts, <strong className="font-medium text-foreground">no</strong>{" "}
            backend API endpoints, <strong className="font-medium text-foreground">no</strong>{" "}
            database, and <strong className="font-medium text-foreground">no</strong>{" "}
            scan tracking.
          </li>
          <li>
            We do not set cookies, use local/session storage, or run analytics
            or advertising scripts.
          </li>
        </ul>
      </section>

      <Separator />

      <div className="flex flex-col gap-8 text-sm leading-relaxed text-muted-foreground">
        <section className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-foreground">
            1. How QR Code Generation Works
          </h2>
          <p>
            QR codes are created and exported directly in your web browser using
            the client-side library{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              qr-code-styling
            </code>
            . When you type a website URL or text message, customize shapes or
            colors, or choose an error correction level, all processing happens
            locally in memory on your device.
          </p>
          <p>
            When you download a QR code as{" "}
            <strong className="font-medium text-foreground">
              PNG, SVG, JPEG, or WebP
            </strong>
            , the file is generated locally by your browser and saved directly
            to your device — it is not uploaded to or stored on any server.
          </p>
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-foreground">
            2. Uploaded Logo Images
          </h2>
          <p>
            If you add a logo to your QR code, the app validates that the file
            is an image under 2 MB and reads it locally using your
            browser&apos;s{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              FileReader
            </code>{" "}
            API as a temporary data URL. The image is only held in memory to
            render your preview and export, and is never transmitted to our
            servers or any third party.
          </p>
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-foreground">
            3. Browser Storage &amp; Cookies
          </h2>
          <p>
            This application does not set cookies and does not store your QR
            content, design settings, or images in{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              localStorage
            </code>{" "}
            or{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              sessionStorage
            </code>
            . Refreshing or closing the page clears everything you entered.
          </p>
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-foreground">
            4. Scan Tracking &amp; Analytics
          </h2>
          <p>
            All QR codes produced by this app are{" "}
            <strong className="font-medium text-foreground">static</strong> —
            your data is encoded directly into the QR pattern with no redirect
            links. We do not track QR scans, count downloads, or run third-party
            analytics, telemetry, or advertising trackers.
          </p>
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-foreground">
            5. Fonts &amp; Technical Infrastructure
          </h2>
          <p>
            The site uses the Geist and Geist Mono fonts bundled through{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              next/font/google
            </code>
            , which are self-hosted with the application at build time so your
            browser does not send live requests to Google Fonts when visiting
            this site.
          </p>
          <p>
            As with any website, the hosting provider serving this app may
            automatically record standard server access logs (such as IP
            address, request time, requested path, and browser user agent) for
            security, abuse prevention, and operational reliability.
          </p>
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-foreground">
            6. External Links &amp; QR Destinations
          </h2>
          <p>
            If you encode an external URL into a QR code, or click an external
            link from this site, any information you share after opening that
            destination is governed by that destination&apos;s own privacy
            policy — not ours.
          </p>
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-foreground">
            7. Changes to This Policy
          </h2>
          <p>
            If future features change how data is handled (for example, adding
            user accounts, file uploads for PDF/image/video QR codes, dynamic
            redirects, scan analytics, or local saving), this policy will be
            updated before or when those features launch.
          </p>
        </section>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-foreground">
            8. Contact
          </h2>
          <p>
            If you have questions about this Privacy Policy, contact us at{" "}
            <a
              href="https://github.com/b-aser"
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            >
              b-aser
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
