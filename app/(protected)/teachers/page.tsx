import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginForCurrentPage } from "@/lib/navigation/login-return";
import { PageHead } from "@/components/comic/page-head";
import { CreateClassForm } from "@/components/classes/create-class-form";
import { TeacherOnlyNotice } from "@/components/classes/teacher-only-notice";
import { formatClassCode, isTeacherRole } from "@/lib/classes/classes";
import { getTeacherClasses, getViewer, type TeacherClassSummary } from "@/lib/classes/classes-data";

export const metadata: Metadata = { title: "Espace professeur" };

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

function pupilCountLabel(count: number) {
  if (count === 0) return "Aucun élève";
  return `${count} élève${count > 1 ? "s" : ""}`;
}

function ClassCard({ item, showOwner }: { item: TeacherClassSummary; showOwner: boolean }) {
  return (
    <article className="eq-card eq-teach-class">
      <div className="eq-teach-class-head">
        <h3 className="eq-h3">
          <Link prefetch={false} href={`/teachers/classe/${item.id}`}>{item.name}</Link>
        </h3>
        <span className={`eq-chip ${item.pupilCount > 0 ? "eq-chip-cyan" : "eq-chip-muted"}`}>{pupilCountLabel(item.pupilCount)}</span>
      </div>
      {showOwner && !item.isOwn ? <p className="eq-muted text-sm">Classe de {item.teacherName ?? "un autre professeur"}</p> : null}
      <div>
        <p className="eq-teach-code-label">Code de la classe</p>
        <p className="eq-teach-code" aria-label={`Code : ${item.code.split("").join(" ")}`}>
          {formatClassCode(item.code)}
        </p>
      </div>
      <div className="eq-home-actions mt-auto">
        <Link prefetch={false} href={`/teachers/classe/${item.id}`} className="eq-btn eq-btn-primary eq-btn-sm">
          Ouvrir la classe
        </Link>
        <Link href={`/teachers/classe/${item.id}/direct`} prefetch={false} className="eq-btn eq-btn-gold eq-btn-sm">
          Séance en direct
        </Link>
        <Link prefetch={false} href={`/teachers/classe/${item.id}/code`} className="eq-btn eq-btn-ghost eq-btn-sm">
          Afficher le code en grand
        </Link>
      </div>
    </article>
  );
}

export default async function TeachersPage() {
  const viewer = await getViewer();
  if (!viewer) {
    redirect(await loginForCurrentPage("/teachers"));
  }
  if (!isTeacherRole(viewer.role)) {
    return <TeacherOnlyNotice />;
  }

  let classes: TeacherClassSummary[] = [];
  let loadError = false;
  try {
    classes = await getTeacherClasses(viewer);
  } catch (error) {
    console.error("TeachersPage", error);
    loadError = true;
  }

  const isAdmin = viewer.role === "admin";
  const active = classes.filter((item) => !item.archivedAt);
  const archived = classes.filter((item) => item.archivedAt);
  const totalPupils = active.reduce((sum, item) => sum + item.pupilCount, 0);

  return (
    <div>
      <PageHead caption="Espace professeur" title="Vos classes">
        Retrouvez vos classes, préparez une séance de jeux ou de cours et suivez les devoirs de vos élèves.
      </PageHead>

      <div className="eq-container eq-section eq-teach">
        <div className="eq-teach-top">
          <section className="eq-card eq-teach-panel" aria-labelledby="teach-create">
            <h2 id="teach-create" className="eq-h3">
              Créer une classe
            </h2>
            <p className="eq-muted text-sm">Le code à six caractères est créé tout de suite. Vous pourrez le changer plus tard.</p>
            <CreateClassForm />
          </section>

          <section className="eq-card eq-teach-panel" aria-labelledby="teach-how">
            <h2 id="teach-how" className="eq-h3">
              En classe, en trois étapes
            </h2>
            <ol className="eq-teach-steps">
              <li>
                <span>
                  <b>Ouvrez « Séance en direct »</b> sur la carte de votre classe. Choisissez les activités et leur durée.
                </span>
              </li>
              <li>
                <span>
                  <b>Ouvrez la salle d&apos;attente et projetez le code.</b> Les élèves entrent un pseudo sur /rejoindre, sans inscription. Vous pouvez aussi leur demander un prénom.
                </span>
              </li>
              <li>
                <span>
                  <b>Donnez le départ</b> quand la classe est prête. Après le podium, vous pouvez revoir les résultats de la séance pendant dix jours.
                </span>
              </li>
            </ol>
          </section>
        </div>

        <section className="eq-teach-block eq-section-divider" aria-labelledby="teach-classes">
          <div className="eq-section-head">
            <h2 id="teach-classes" className="eq-h2">
              {isAdmin ? "Toutes les classes" : "Classes actives"}
            </h2>
            {active.length > 0 ? (
              <span className="eq-muted text-sm">
                {active.length} classe{active.length > 1 ? "s" : ""} · {pupilCountLabel(totalPupils).toLowerCase()}
              </span>
            ) : null}
          </div>

          {loadError ? (
            <p role="alert" className="eq-class-feedback is-error">
              Impossible de charger vos classes pour le moment. Actualisez la page dans un instant.
            </p>
          ) : active.length === 0 ? (
            <div className="eq-card eq-teach-empty">
              <p className="eq-h3">Aucune classe pour l&apos;instant</p>
              <p className="eq-muted">
                Donnez-lui le nom que vous utilisez déjà (« 4e B », « 1re spé AMC »). Le code apparaît ici dès sa
                création.
              </p>
            </div>
          ) : (
            <div className="eq-teach-grid">
              {active.map((item) => (
                <ClassCard key={item.id} item={item} showOwner={isAdmin} />
              ))}
            </div>
          )}
        </section>

        {archived.length > 0 ? (
          <details className="eq-class-details eq-teach-archived">
            <summary>
              Classes archivées ({archived.length})
            </summary>
            <ul className="eq-class-status-list">
              {archived.map((item) => (
                <li key={item.id}>
                  <Link prefetch={false} href={`/teachers/classe/${item.id}`}>{item.name}</Link>
                  <span className="eq-muted text-sm">
                    {pupilCountLabel(item.pupilCount)}
                    {isAdmin && !item.isOwn && item.teacherName ? ` · ${item.teacherName}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    </div>
  );
}
