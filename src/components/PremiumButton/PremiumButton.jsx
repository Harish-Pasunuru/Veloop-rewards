
import styles from "./PremiumButton.module.css";

export default function PremiumButton({
  children,
  onClick,
  variant = "gold",
  disabled = false,
  type = "button",
  className = ""
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${styles.button} ${styles[variant]} ${className}`}
    >
      <span className={styles.content}>{children}</span>
    </button>
  );
}
