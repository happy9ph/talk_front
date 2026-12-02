/** Marque : bulle de dialogue (« talk ») portant un triangle de lecture, en vert avec un point d'or. */
export default function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3be08b" /><stop offset="1" stopColor="#12935a" /></linearGradient>
      </defs>
      <path d="M6 3h20a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H15l-7 6v-6H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z" fill="url(#lg)" />
      <path d="M13 9.5v8l7-4Z" fill="#06150d" />
      <circle cx="26.5" cy="6.5" r="2.4" fill="#f4bf4f" />
    </svg>
  );
}
