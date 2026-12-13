// Kök yakınlaştırması (design.md §3.1, tokens.css `--ui-zoom`). `getBoundingClientRect()` ve `window.inner*`
// ekran pikseli döndürür; yakınlaştırılmış kökte `position:fixed` bir öğeye yazılan CSS pikseli ise bu oranla
// çarpılarak çizilir. Ekrandan ölçülüp stile yazılan her konum önce `toCssPx` ile çevrilmelidir.

export function uiZoom(): number {
  if (typeof document === "undefined") return 1;
  const zoom = parseFloat(getComputedStyle(document.documentElement).zoom);
  return Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
}

/** Ekran pikselini yakınlaştırılmış kökteki CSS pikseline çevirir. */
export function toCssPx(screenPx: number): number {
  return screenPx / uiZoom();
}

/** `getBoundingClientRect()` sonucunu CSS pikseline çevirir (konum hesabında ekran pikseli yerine kullanılır). */
export function cssRect(element: Element) {
  const zoom = uiZoom();
  const rect = element.getBoundingClientRect();
  return { top: rect.top / zoom, bottom: rect.bottom / zoom, left: rect.left / zoom, right: rect.right / zoom, width: rect.width / zoom, height: rect.height / zoom };
}

/** Görünür alanın CSS pikseli cinsinden boyutu (konum hesabı için; kırılım kontrolü için kullanılmaz). */
export function cssViewport() {
  const zoom = uiZoom();
  return { width: window.innerWidth / zoom, height: window.innerHeight / zoom };
}
