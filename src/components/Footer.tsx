/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

export default function Footer() {
  return (
    <footer className="flex shrink-0 items-center justify-center gap-3 border-t border-[var(--border)] px-4 py-2 text-[11px] text-[var(--muted)]">
      <span>By Ben Timothy</span>
      <span aria-hidden="true">·</span>
      <a
        href="https://github.com/BenTimothyM"
        target="_blank"
        rel="noopener noreferrer"
        className="underline-offset-4 transition hover:underline"
      >
        GitHub
      </a>
      <span aria-hidden="true">·</span>
      <a
        href="https://nneb.is-a.dev/"
        target="_blank"
        rel="noopener noreferrer"
        className="underline-offset-4 transition hover:underline"
      >
        Portfolio
      </a>
    </footer>
  );
}
