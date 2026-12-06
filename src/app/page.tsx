/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

import Link from "next/link";
import Footer from "@/components/Footer";
import ThemeToggle from "@/components/ThemeToggle";

export default function LandingPage() {
  return (
    <div className="flex h-[100dvh] flex-col">
      <div className="flex justify-end px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
        <ThemeToggle />
      </div>

      <main className="flex min-h-0 flex-1 items-center justify-center px-5">
        <div className="glass-panel w-full max-w-sm rounded-3xl p-8 text-center">
          <span className="glass-strong mx-auto flex h-14 w-14 items-center justify-center rounded-2xl">
            <span className="h-3 w-3 rounded-full bg-[var(--fg)]" />
          </span>

          <h1 className="mt-6 text-2xl font-semibold tracking-tight">DropChat</h1>
          <p className="mx-auto mt-2 max-w-[17rem] text-sm leading-relaxed text-[var(--muted)]">
            Direct chat between devices on the same Wi-Fi. Encrypted end to end, no server in between.
          </p>

          <Link
            href="/radar"
            className="mt-8 flex h-11 w-full items-center justify-center rounded-full bg-[var(--fg)] text-sm font-medium text-[var(--bg)] transition active:scale-[0.98]"
          >
            Start
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
