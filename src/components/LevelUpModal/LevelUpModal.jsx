import LevelBadge from "../LevelBadge/LevelBadge";

import { useEffect } from "react";
import { Sparkles, Gift } from "lucide-react";
import styles from "./LevelUpModal.module.css";

export default function LevelUpModal({ level, onClose }) {
  useEffect(() => {
    const previousFocus = document.activeElement;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  if (!level) return null;

  return (
    <div className={styles.overlay}>
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="level-up-title"
      >
        <Sparkles className={styles.sparkle} size={32} />

        <h2 id="level-up-title">LEVEL UP!</h2>
        <p>You've reached a new milestone</p>

        <div className={styles.badgeStage}><LevelBadge level={level} size={176} /><div className={styles.pedestal} aria-hidden="true" /></div>

        <h3>{level.name}</h3>

        <div className={styles.rewardBox}>
          <Gift size={30} />
          <span>Demo Level Reward</span>
          <strong>{level.reward}</strong>
          <small>
            Preview only — no real reward has been issued.
          </small>
        </div>

        <p className={styles.message}>
          New challenges and more levels await!
        </p>

        <button
          type="button"
          onClick={onClose}
          className={styles.button}
          autoFocus
        >
          Continue
        </button>
      </section>
    </div>
  );
}