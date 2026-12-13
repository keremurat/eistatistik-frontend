"use client";

import { useFlags } from "@/lib/features";

/**
 * Sayfaların üst barında satır içi çizilen kabuk parçaları (ör. İstabot bağlantısı) için bayrak: kapalıysa
 * bütün sayfalarda gizlenir (design.md §0.8). Bileşen içinde kontrol edilebilen menüler bunu kullanmaz.
 */
export function FlagStyles() {
  const on = useFlags();
  return on("tools.istabot") ? null : <style>{".istabot-link{display:none!important}"}</style>;
}
