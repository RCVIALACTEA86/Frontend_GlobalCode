function Logo({ className = "" }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="GlobalCode">
      <g fill="none" stroke="currentColor" strokeWidth="16">
        <circle cx="60" cy="60" r="46" />
        <circle cx="60" cy="60" r="22" />
      </g>
      <rect x="74" y="52" width="40" height="16" fill="currentColor" />
    </svg>
  );
}

export default Logo;
