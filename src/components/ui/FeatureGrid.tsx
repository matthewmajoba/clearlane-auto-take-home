import type { ComponentType } from "react";
import type { IconProps } from "./Icons";
import styles from "./FeatureGrid.module.css";

export type Feature = { Icon: ComponentType<IconProps>; title: string; body: string };

/**
 * Icon cards for short reasons ("Why compare?", "Why ClearLane"). On phones,
 * and always with `columns={1}`, each card is a compact row (icon left).
 */
export function FeatureGrid({ items, columns = 3 }: { items: Feature[]; columns?: 1 | 3 | 4 }) {
  return (
    <ul className={styles.grid} data-columns={columns}>
      {items.map(({ Icon, title, body }) => (
        <li key={title} className={styles.card}>
          <span className={styles.icon} aria-hidden="true">
            <Icon size={22} />
          </span>
          <h3 className={styles.name}>{title}</h3>
          <p className={styles.body}>{body}</p>
        </li>
      ))}
    </ul>
  );
}
