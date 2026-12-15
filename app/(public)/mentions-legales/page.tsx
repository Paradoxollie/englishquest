import { publicPageMetadata } from "@/lib/site/metadata";
import Link from "next/link";
import { PageHead } from "@/components/comic/page-head";

export const metadata = publicPageMetadata({
  path: "/mentions-legales",
  title: "Mentions légales",
  description: "Éditeur, hébergement et contact du site English Quest.",
});

export default function LegalNoticePage() {
  return (
    <div>
      <PageHead caption="Informations légales" title="Mentions légales">
        Ce que la loi demande d&apos;afficher, en clair. Pour tout ce qui concerne tes données, voir la{" "}
        <Link prefetch={false} href="/confidentialite" className="eq-text-link">
          politique de confidentialité
        </Link>
        .
      </PageHead>

      <div className="eq-container eq-section">
        <article className="eq-legal mx-auto max-w-3xl">
          <section className="mt-0 pt-0 border-t-0">
            <h2 className="eq-h2">Éditeur du site</h2>
          <p>
            English Quest est un site personnel, édité à titre non professionnel par Pierre Marienne,
            professeur d&apos;anglais. Il est gratuit et ne vend rien.
          </p>
          <p>
            Directeur de la publication : Pierre Marienne. Contact : par le{" "}
            <Link prefetch={false} href="/contact">formulaire de contact</Link>. Conformément à l&apos;article 6 III 2 de la
            loi du 21 juin 2004 pour la confiance dans l&apos;économie numérique, l&apos;éditeur non
            professionnel a communiqué ses coordonnées complètes à l&apos;hébergeur.
          </p>
        </section>

        <section>
          <h2 className="eq-h2">Hébergement</h2>
          <p>
            Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis
            (<a href="https://vercel.com" rel="noopener noreferrer">vercel.com</a>).
          </p>
          <p>
            Les comptes, scores et progressions sont stockés chez Supabase Inc. (
            <a href="https://supabase.com" rel="noopener noreferrer">supabase.com</a>), sur des serveurs situés
            dans l&apos;Union européenne.
          </p>
        </section>

        <section>
          <h2 className="eq-h2">Publicité</h2>
          <p>
            English Quest ne diffuse pas de publicité dans ses leçons écrites, ses quiz ou ses jeux.
            Le <Link href="/confidentialite#videos" prefetch={false}>lecteur YouTube facultatif</Link>{" "}
            peut afficher des annonces après son activation.
          </p>
        </section>

        <section>
          <h2 className="eq-h2">Propriété intellectuelle</h2>
          <p>
            Les cours, les quiz, les textes et le code du site sont la propriété de leur auteur. Les cours
            peuvent être projetés et utilisés librement en classe ; leur reproduction sur un autre site ou
            dans une publication demande l&apos;accord préalable de l&apos;éditeur. Les marques citées
            appartiennent à leurs propriétaires.
          </p>
        </section>

        <section id="voix-atlas">
          <h2 className="eq-h2">Voix de l’Atlas</h2>
          <p>La prononciation américaine de « three » a été enregistrée par Dvortygirl. La version du jeu est convertie en MP3 avec un court silence autour du mot. <a href="https://commons.wikimedia.org/wiki/File:En-us-three.ogg">Enregistrement original</a> · <a rel="license" href="https://creativecommons.org/licenses/by-sa/3.0/">Licence CC BY-SA 3.0 de l’original et de cette version</a>.</p>
        </section>

        <section>
          <h2 className="eq-h2">Responsabilité</h2>
          <p>
            Le contenu est préparé avec soin par un enseignant, mais une coquille reste possible : signale-la
            par le formulaire de contact, elle sera corrigée. Le site peut être interrompu pour maintenance
            sans préavis.
          </p>
        </section>

        <p className="eq-muted text-sm">Dernière mise à jour le 15 décembre 2026.</p>
      </article>
      </div>
    </div>
  );
}
