import {
  House,
  History,
  Trophy,
  Wallet,
  UserRound
} from "lucide-react";

const items = [
  { id: "dashboard", label: "Home", icon: House },
  { id: "activity", label: "Activity", icon: History },
  { id: "levels", label: "Levels", icon: Trophy },
  { id: "wallet", label: "Wallet", icon: Wallet, disabled: true },
  { id: "profile", label: "Profile", icon: UserRound, disabled: true }
];

export default function BottomNav({ page, onNavigate }) {
  return (
    <nav className="signature-dock" aria-label="Main navigation">
      {items.map(({ id, label, icon: Icon, disabled }) => (
        <button
          key={id}
          type="button"
          className={`dock-tab ${page === id ? "active" : ""}`}
          aria-current={page === id ? "page" : undefined}
          aria-label={disabled ? `${label} - coming soon` : label}
          onClick={() => onNavigate(id)}
          disabled={disabled}
        >
          <Icon size={19} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
