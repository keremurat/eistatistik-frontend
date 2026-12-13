/** Büyük harfle girilmiş kişi adlarını Türkçe kurallarla okunur başlık düzenine çevirir. */
export function kisiAdi(value = "") {
  return value.toLocaleLowerCase("tr-TR").replace(/(^|[\s-])(\S)/g, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase("tr-TR"));
}

/** Ad soyadın ilk iki harfini rozet için döndürür. */
export function basHarf(value = "") {
  return value.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toLocaleUpperCase("tr-TR")).join("");
}
