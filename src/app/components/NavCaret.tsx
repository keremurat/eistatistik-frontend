/** Üst bar açılır menü oku: profil menüsündeki okla aynı çizim; tetikleyici `aria-expanded="true"` iken döner. */
export function NavCaret() {
  return <span className="nav-caret" aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="none"><path d="m4.5 6.25 3.5 3.5 3.5-3.5" /></svg>
  </span>;
}
