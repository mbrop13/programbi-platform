export function SymbolMark({ slug, id }: { slug: string; id: string }) {
  if (slug === "power-bi") return (
    <svg viewBox="0 0 44 44" aria-hidden>
      <defs>
        <linearGradient id={id} x2="0" y2="1"><stop stopColor="#ffda3a"/><stop offset="1" stopColor="#f09600"/></linearGradient>
      </defs>
      <rect x="24" y="3" width="14" height="38" rx="3" fill="#eca005"/>
      <rect x="14" y="12" width="15" height="29" rx="3" fill={`url(#${id})`}/>
      <rect x="5" y="21" width="14" height="20" rx="3" fill="#ffda32"/>
    </svg>
  );
  if (slug === "python") return (
    <svg viewBox="0 0 44 44" aria-hidden>
      <defs>
        <path id={id} fillRule="evenodd" d="M22 2q-10 0-10 6v4h10v2H8q-6 0-6 9t6 9h3v-5q0-7 7-7h9q5 0 5-5V8q0-6-10-6Zm-5 4a2 2 0 1 1 0 4 2 2 0 1 1 0-4"/>
      </defs>
      <use href={"#" + id} fill="#2274ae"/><use href={"#" + id} fill="#ffc52c" transform="rotate(180 22 22)"/>
    </svg>
  );
  if (slug === "sql-server") return (
    <svg viewBox="0 0 44 44" aria-hidden>
      <defs>
        <linearGradient id={id}><stop stopColor="#4334c6"/><stop offset=".55" stopColor="#958aff"/><stop offset="1" stopColor="#5349e8"/></linearGradient>
      </defs>
      {[24,16,8].map(y => <path key={y} fill={`url(#${id})`} stroke="#d9d5ff" strokeWidth="1.2"
        d={`M6 ${y}a16 6 0 0 0 32 0v9a16 6 0 0 1-32 0Z`} />)}
      <ellipse cx="22" cy="8" rx="16" ry="6" fill="#988dff" />
    </svg>
  );
  return (
    <svg viewBox="0 0 44 44" aria-hidden>
      <rect x="12" y="4" width="29" height="36" rx="4" fill="#0a6842"/>
      <path d="M12 8q0-4 4-4h21q4 0 4 4v5H12" fill="#42c38b"/>
      <path d="M12 13h29v9H12" fill="#1aa86a"/><path d="M12 22h29v9H12" fill="#118452"/>
      <path d="M12 4h14v36H12" fill="#005437" opacity=".26"/>
      <rect x="2" y="11" width="22" height="22" rx="3" fill="#016d44"/>
      <path stroke="white" strokeWidth="3" d="m8.5 16 9 12m0-12-9 12"/>
    </svg>
  );
}
