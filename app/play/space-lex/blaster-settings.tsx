import Image from "next/image";
import Link from "next/link";
import { useId, type SyntheticEvent } from "react";
import { LaunchChoices } from "@/components/play/launch-choices";
import { LaunchDialog } from "@/components/play/launch-dialog";
import { focusLabels, groupsAt, type SortieFocus } from "@/lib/games/blaster-family-flight";
import type { SalvoLevel } from "@/lib/games/blaster-levels";
import { patrolArt, patrolShip, type BlasterShip } from "@/lib/games/blaster-patrol-art";
import styles from "./blaster-launch.module.css";

const modes = [
  {
    value: "salves",
    name: "Patrouille orbitale",
    description: <>Pilote et tire sur les mots du groupe. Pour les transports, vise <i lang="en">bus</i> et <i lang="en">train</i>.</>,
    art: <>
      <Image unoptimized className={styles.orbit} src={patrolArt.sky} width={1254} height={1254} alt="" />
      <Image unoptimized className={styles.courier} src={patrolArt.courier} width={225} height={81} alt="" />
    </>,
  },
  {
    value: "arcade",
    name: "Arcade classique",
    description: "La consigne change à chaque vague. Touche les bons mots ou clique dessus.",
    art: <Image unoptimized className={styles.fighter} src={patrolArt.ship} width={230} height={229} alt="" />,
  },
] as const;

export type BlasterMode = (typeof modes)[number]["value"];

export function BlasterModePicker({ value, onChange }: { value: BlasterMode; onChange: (mode: BlasterMode) => void }) {
  const id = useId();
  return (
    <>
      <h2 id={id}>Choisis ton mode de jeu</h2>
      <div role="radiogroup" aria-labelledby={id} className={styles.modeList}>
        {modes.map(mode => (
          <label key={mode.value} className={styles.modeCard}>
            <span className={styles.modeArt} aria-hidden="true">{mode.art}</span>
            <span className={styles.modeCopy}>
              <strong id={`${id}-${mode.value}`}>{mode.name}</strong>
              <span id={`${id}-${mode.value}-goal`}>{mode.description}</span>
            </span>
            <input type="radio" name={id} value={mode.value} checked={value === mode.value}
              aria-labelledby={`${id}-${mode.value}`} aria-describedby={`${id}-${mode.value}-goal`}
              onChange={() => onChange(mode.value)} />
          </label>
        ))}
      </div>
    </>
  );
}

function showFallbackShip(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  if (image.getAttribute("src") !== patrolShip.image) image.src = patrolShip.image;
}

export function BlasterShipPicker({ ships, selected, onChange, isLoggedIn }: {
  ships: BlasterShip[];
  selected: BlasterShip;
  onChange: (id: string) => void;
  isLoggedIn: boolean;
}) {
  return (
    <div className={styles.shipPicker}>
      <LaunchDialog label={`Changer de vaisseau, ${selected.name}`} title="Choisis ton vaisseau" trigger={<>
        <Image unoptimized src={selected.image} alt="" width={50} height={48} onError={showFallbackShip} />
        <span className={styles.shipName}><small>Vaisseau</small><strong>{selected.name}</strong></span>
        <span className={styles.changeShip}>Changer</span>
      </>}>
        <form method="dialog" className={styles.hangar}>
          {ships.map(ship => (
            <button type="submit" className="launch-choice" key={ship.id} aria-pressed={selected.id === ship.id}
              onClick={() => onChange(ship.id)}>
              <Image unoptimized src={ship.image} alt="" width={112} height={64} onError={showFallbackShip} />
              <strong>{ship.name}</strong>
              {selected.id === ship.id && <span className={styles.chosenMark} aria-hidden="true">✓</span>}
            </button>
          ))}
        </form>
        {isLoggedIn && <Link className="launch-text-action" href="/recompenses?categorie=vaisseaux">Tous les vaisseaux</Link>}
      </LaunchDialog>
    </div>
  );
}

export function PatrolTraining({ level, focus, onFocusChange, firstGroup, onGroupChange }: {
  level: SalvoLevel;
  focus: SortieFocus;
  onFocusChange: (value: SortieFocus) => void;
  firstGroup: string;
  onGroupChange: (value: string) => void;
}) {
  const groups = groupsAt(level, focus);
  const selected = groups.find(group => group.id === firstGroup);
  const label = selected ? `Groupe de départ · ${selected.titleFr}` : focus === "mix" ? "Groupes de mots" : focusLabels[focus];
  return (
    <LaunchDialog label={label} title="Entraînement de la patrouille">
      <LaunchChoices title="Type de vocabulaire" value={focus} onChange={onFocusChange}
        options={(Object.keys(focusLabels) as SortieFocus[]).map(value => ({ value, label: focusLabels[value] }))} />
      <label className={styles.levelField}>
        <span>Premier groupe</span>
        <select value={firstGroup} onChange={event => onGroupChange(event.currentTarget.value)}>
          <option value="">Au hasard</option>
          {groups.map(group => <option value={group.id} key={group.id}>{group.titleFr}</option>)}
        </select>
      </label>
    </LaunchDialog>
  );
}
