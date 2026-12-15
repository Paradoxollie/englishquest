import type { ReactNode } from "react";
import Link from "next/link";

export function SiteShell({
  header,
  children,
}: {
  header: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="eq-shell">
      {header}

      <main className="eq-main">{children}</main>

      <footer className="eq-footer">
        <div className="eq-container eq-footer-row">
          <div className="eq-footer-brand">
            <div>
              <p className="eq-footer-title">English Quest</p>
              <p className="eq-footer-sub">
                Un site gratuit de Pierre Marienne, professeur d&apos;anglais.
              </p>
            </div>
          </div>
          <nav className="eq-footer-links" aria-label="Pied de page">
            <Link href="/tous-les-cours" prefetch={false}>Cours</Link>
            <a href="https://www.youtube.com/@EnglishQuestFR" target="_blank" rel="noopener noreferrer">YouTube</a>
            <Link href="/play" prefetch={false}>Jeux</Link>
            <Link href="/recompenses" prefetch={false}>Récompenses</Link>
            <Link href="/leaderboard" prefetch={false}>Classements</Link>
            <Link href="/quest" prefetch={false}>Aventure</Link>
            <Link href="/about" prefetch={false}>À propos</Link>
            <Link href="/contact" prefetch={false}>Contact</Link>
            <Link href="/mentions-legales" prefetch={false}>Mentions légales</Link>
            <Link href="/confidentialite" prefetch={false}>Confidentialité</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
