import { publicPageMetadata } from "@/lib/site/metadata";
import Link from "next/link";
import { PageHead } from "@/components/comic/page-head";

export const metadata = publicPageMetadata({
  path: "/confidentialite",
  title: "Confidentialité",
  description: "Quelles données English Quest conserve, pourquoi, combien de temps, et comment les consulter ou les supprimer.",
});

export default function PrivacyPage() {
  return (
    <div>
      <PageHead caption="Tes données" title="Politique de confidentialité">
        Retrouve ici ce qui est gardé quand tu joues en solo, participes avec ta classe ou utilises ton compte.
      </PageHead>

      <div className="eq-container eq-section">
        <article className="eq-legal mx-auto max-w-3xl">
          <section className="mt-0 pt-0 border-t-0">
            <h2 className="eq-h2">Sans compte</h2>
          <p>
            Tu peux lire les cours et jouer en invité. Tes scores de jeu restent sur l’écran de fin de partie.
            Quand tu réussis un quiz de cours, ton navigateur garde le numéro de la mission et ta meilleure note
            pendant 180 jours au maximum. Le résultat du test de niveau peut également y rester jusqu’à 14 jours
            pour que la carte et la bibliothèque te proposent le cours conseillé.
          </p>
          <p>
            Ces résultats restent associés à ce navigateur. Quand tu crées un compte ou t’y connectes sur cet appareil,
            English Quest les vérifie, les rattache à ton parcours et efface leur copie locale après le transfert.
            Tu peux aussi les effacer dans les réglages de ton navigateur, en supprimant les données du site.
          </p>
          <p>
            Dans l’aventure BD, ce navigateur garde ta case en cours et ton brouillon. Un cookie conserve
            tes étapes validées pendant 180 jours au maximum. Si tu te connectes sur un appareil partagé,
            tu peux choisir de rattacher à ton compte les étapes que tu as jouées en invité.
          </p>
          <p>
            Hors des espaces de classe, le site compte les pages consultées à partir d’une empreinte du réseau.
            Le journal conserve temporairement la page, l’heure, le navigateur déclaré et la provenance disponible.
            Au-delà des dix dernières journées complètes, il ne reste que les totaux quotidiens de pages et de réseaux
            et les nombres d’ouvertures par jeu. L’ancien journal est regroupé progressivement. L’adresse IP en clair ne figure pas dans ce journal.
          </p>
          <p>
            Un compteur par jeu et par jour indique aussi combien de parties libres les invités ont commencées et terminées.
            Il ne recueille ni ton score, ni tes réponses, ni un identifiant de joueur.
          </p>
          <p>
            Si tu écris depuis la page Contact, ton nom ou pseudo, ton adresse e-mail et les messages sont conservés
            pour cet échange. Un lien privé te permet de lire les réponses et d’écrire à nouveau. Garde-le pour toi.
            Si tu choisis de l’enregistrer sur ton appareil, tu peux le retirer depuis la page Contact.
          </p>
        </section>

        <section id="classe-invite">
          <h2 className="eq-h2">Participer en classe sans compte</h2>
          <p>Du collège au lycée, tu peux entrer avec le code de ton prof et un pseudo. Si ton prof te le demande, un prénom suffit.
            Tu n’as pas à donner ton nom de famille, une adresse e-mail, un mot de passe ou ta date de naissance.</p>
          <p>Ton professeur et les administrateurs habilités peuvent voir ton pseudo et tes résultats. La classe peut voir les pseudos au podium.
            Pour les exercices, le serveur vérifie ta réponse et garde le numéro de la question et le résultat de la correction.
            Les parties invitées de classe restent en dehors du classement public.</p>
          <p>Sur cet appareil, un cookie privé te permet de reprendre pendant quatre heures. « Quitter cet appareil » ferme cet accès.
            Ton pseudo et le bilan invité des devoirs restent consultables dix jours après ton entrée. Le bilan d’une séance en direct
            reste consultable dix jours après sa fin. Les données arrivées à échéance sont effacées au passage horaire suivant dans la base active.</p>
          <p>Ton professeur peut effacer ta participation plus tôt. Pour demander une correction ou un effacement, adresse-toi à ton professeur
            ou utilise le <Link prefetch={false} href="/contact">formulaire de contact</Link>. Si tu choisis de créer un compte, le suivi durable commence avec ce compte.</p>
          <p>Pour un usage scolaire, l’enseignant informe son chef d’établissement et se rapproche du délégué à la protection des données de son académie
            pour les conditions de traitement, l’information des familles et l’exercice des droits.{" "}
            <a href="https://www.education.gouv.fr/les-enjeux-de-la-protection-des-donnees-au-sein-de-l-education-455253">Repères du ministère de l’Éducation nationale</a>.</p>
        </section>
        <section>
          <h2 className="eq-h2">Avec un compte</h2>
          <p>Quand tu crées un compte, le site enregistre :</p>
          <ul>
            <li>ton pseudo et ton mot de passe (chiffré, personne ne peut le lire, pas même l&apos;éditeur) ;</li>
            <li>ton adresse e-mail, uniquement si tu en donnes une. Elle sert à retrouver ton mot de passe. Un
              compte sans adresse e-mail fonctionne aussi ;</li>
            <li>tes scores aux jeux, ta progression sur la carte d&apos;aventure, tes points d&apos;expérience,
              ton or et les objets que tu as choisis pour ton profil ;</li>
            <li>les échanges avec l’équipe dans « Mes messages ». Avec ou sans compte, si tu cliques sur
              « Confirmer ma lecture », l’équipe voit la date de ta confirmation.</li>
            <li>dans l’aventure BD, tes étapes validées, ta case en cours et tes réponses en cours de rédaction
              pour reprendre sur un autre appareil.</li>
            <li>les classes que tu rejoins avec le code de ton professeur. Ton professeur voit alors ton
              pseudo et ta progression (missions, expérience, résultats aux quiz), jamais ton adresse
              e-mail. Tu peux quitter une classe à tout moment depuis ton profil.</li>
          </ul>
          <p>Dans « Mon suivi », tu retrouves tes parties avec un score, les cours où tu as atteint le quiz,
            tes notes aux quiz et tes étapes d’aventure. Pour chaque nouvel essai de quiz, le site conserve le cours,
            la date et la note. Le gestionnaire du site peut consulter ce bilan. Dans la fiche de ta classe,
            ton professeur voit les résultats datés depuis ton entrée et les sauvegardes d’aventure actualisées depuis cette date.
            Si tu quittes la classe, son accès à ta fiche s’arrête.</p>
          <p>Les conseils associent tes résultats aux activités du site, par exemple un quiz à revoir à une partie de Grammar Rush.
            Ils sont calculés sur English Quest. Tu peux copier un bilan sans pseudo pour en discuter avec la personne de ton choix.</p>
          <p>
            En séance de classe, ton professeur voit les pseudos présents, les réponses comptabilisées et les résultats
            de chaque manche. Les participants voient le podium de leur séance. Le site garde tes réponses aux
            exercices pour reprendre après une coupure. Quitter la classe efface ta participation et tes résultats
            de ses séances. Le bilan collectif expire dix jours après la fin de la séance. Tes résultats personnels enregistrés en solo,
            tes cours et tes récompenses restent sur ton compte. Ton professeur peut aussi consulter le nombre de parties libres et de missions validées
            pendant les sept derniers jours, à partir de ton entrée dans la classe.
          </p>
          <p>
            Rien d&apos;autre : pas de nom réel, pas d&apos;établissement, pas de date de
            naissance. Ton pseudo et tes meilleurs scores apparaissent dans les classements, visibles par les
            autres joueurs connectés. Choisis un pseudo qui ne te désigne pas si tu préfères rester discret.
          </p>
        </section>

        <section>
          <h2 className="eq-h2">Pourquoi, et sur quelle base</h2>
          <p>
            Ces données servent à faire fonctionner le jeu : retenir où tu en es, calculer tes récompenses,
            afficher les classements. Elles sont traitées parce que c&apos;est nécessaire au service que tu
            demandes en créant un compte (article 6.1.b du RGPD). Elles ne sont ni vendues, ni transmises à
            des fins de prospection.
          </p>
        </section>

        <section>
          <h2 className="eq-h2">Combien de temps</h2>
          <p>
            Les données du compte sont conservées tant que ton compte existe. Un compte inactif depuis trois ans peut être supprimé par
            l&apos;éditeur. Les messages de contact sont effacés au plus tard un an après la réponse.
          </p>
        </section>

        <section>
          <h2 className="eq-h2">Où</h2>
          <p>
            Les comptes et les scores sont stockés chez Supabase, sur des serveurs situés dans l&apos;Union
            européenne. Le site lui-même est servi par Vercel, qui peut utiliser des serveurs hors de
            l&apos;Union pour accélérer l&apos;affichage ; aucune donnée de compte n&apos;y est conservée.
          </p>
        </section>

        <section>
          <h2 className="eq-h2">Cookies</h2>
          <p>
            Les cookies de connexion te gardent connecté. D’autres cookies servent à retrouver ton point de départ
            et tes quiz réussis quand tu joues en invité. Si ton navigateur bloque la sauvegarde, tu peux toujours
            ouvrir le cours conseillé et poursuivre ton parcours. English Quest ne dépose aucun cookie publicitaire.
          </p>
        </section>

        <section>
          <h2 className="eq-h2" id="videos">Vidéos YouTube</h2>
          <p>
            Les couvertures sont hébergées par English Quest. Tu peux consulter les chapitres, lire
            la leçon et faire le quiz sans charger le lecteur YouTube. Seul le bouton « Activer YouTube »
            active le lecteur intégré de Google, en mode de confidentialité avancé, pour la vidéo choisie.
          </p>
          <p>
            Google reçoit alors des informations de connexion, comme ton adresse IP, et peut utiliser
            des traceurs pour mesurer les vues et afficher des publicités. Ferme le lecteur pour le
            désactiver. Ton choix ne sera pas mémorisé. Si tu ouvres un lien vers YouTube, tu quittes
            le site. Tu peux consulter les{" "}
            <a href="https://policies.google.com/privacy?hl=fr" rel="noopener noreferrer">
              règles de confidentialité de Google
            </a>.
          </p>
        </section>

        <section>
          <h2 className="eq-h2">Tes droits</h2>
          <p>
            Tu peux consulter, corriger ou effacer tes données à tout moment. Pour effacer, va sur ta page{" "}
            <Link prefetch={false} href="/profile">Profil</Link>, section Compte, bouton « Supprimer mon compte » : tout part
            immédiatement, scores compris, et ce n&apos;est pas réversible. Pour le reste (une correction, une
            copie de tes données), écris par le <Link prefetch={false} href="/contact">formulaire de contact</Link> depuis ton
            compte ; réponse sous un mois au plus.
          </p>
          <p>
            Si tu estimes que tes droits ne sont pas respectés, tu peux saisir la CNIL (
            <a href="https://www.cnil.fr" rel="noopener noreferrer">cnil.fr</a>).
          </p>
        </section>

        <section>
          <h2 className="eq-h2">Si tu as moins de 15 ans</h2>
          <p>
            Tu peux lire les cours et jouer sans compte. Si tu en crées un, tu peux utiliser un pseudo.
            Tes parents peuvent demander la suppression de ton compte par le formulaire de contact, en indiquant ce pseudo.
          </p>
        </section>

        <section>
          <h2 className="eq-h2">Responsable du traitement</h2>
          <p>
            Pierre Marienne, éditeur du site (voir les <Link prefetch={false} href="/mentions-legales">mentions légales</Link>).
          </p>
        </section>

        <p className="eq-muted text-sm">Dernière mise à jour le 15 décembre 2026.</p>
      </article>
      </div>
    </div>
  );
}
