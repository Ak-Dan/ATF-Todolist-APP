export default function Mascot({ size = 120 }) {
  return (
    <svg width={size} height={size * 1.08} viewBox="0 0 140 150" role="img" aria-label="Tasko mascot">
      <ellipse cx="70" cy="140" rx="30" ry="5" fill="#2b0f6b" opacity=".35" />
      <circle cx="30" cy="40" r="17" fill="#b9a4f7" />
      <circle cx="110" cy="40" r="17" fill="#b9a4f7" />
      <rect x="64" y="6" width="12" height="22" rx="6" fill="#fcd34d" />
      <circle cx="70" cy="10" r="10" fill="#fde047" />
      <rect x="22" y="24" width="96" height="108" rx="40" fill="#fff" />
      <rect x="31" y="33" width="78" height="90" rx="32" fill="#6d4ae0" />
      <ellipse cx="70" cy="104" rx="26" ry="17" fill="#b9a4f7" />
      <circle cx="53" cy="68" r="13" fill="#fff" /><circle cx="87" cy="68" r="13" fill="#fff" />
      <circle cx="54" cy="70" r="6" fill="#1b1535" /><circle cx="86" cy="70" r="6" fill="#1b1535" />
      <circle cx="39" cy="88" r="7" fill="#f9a8d4" /><circle cx="101" cy="88" r="7" fill="#f9a8d4" />
      <path d="M58 90 Q70 100 82 90" stroke="#2b0f6b" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  );
}
