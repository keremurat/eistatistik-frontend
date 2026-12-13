/**
 * Açılır menü oku: profil menüsündeki okla aynı çizim. Varsayılan aşağı bakar ve tetikleyici
 * `aria-expanded="true"` iken döner; `side` alt menü (yana açılan) için sağa bakar.
 */
export function NavCaret({ side = false }: { side?: boolean }) {
  return <span className={`nav-caret${side ? " side" : ""}`} aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="none"><path d="m4.5 6.25 3.5 3.5 3.5-3.5" /></svg>
  </span>;
}
