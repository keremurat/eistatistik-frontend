// İçerik yönetimi dosya/görsel yüklemeleri. Her kaynağın kendi yükleme ucu vardır (`POST /<kaynak>/uploads`,
// multipart `files[]`); cevap README'deki dosya nesneleridir ve kayıtta yalnızca `url` (görsel) ya da `{ name, url }`
// (belge) saklanır. Demo modda dosya sunucuya gitmez: görseller önizleme için data URL olarak, belgeler adıyla döner.

import { apiSend, isDemoMode } from "./client";

/** README › Dosya yükleme cevabı. */
export type UploadedFile = { id?: number; name: string; size?: number; contentType?: string; url: string; uploadedAt?: string };

/** Kayıtta saklanan belge bilgisi. */
export type ContentFile = { name: string; url: string };

function readDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error ?? new Error("Dosya okunamadı"));
    reader.readAsDataURL(file);
  });
}

/** Dosyaları kaynağın yükleme ucuna gönderir. `demoPreview` görsellerde demo modda data URL üretir. */
export async function uploadContentFiles(path: string, files: File[], options: { demoPreview?: boolean } = {}): Promise<UploadedFile[]> {
  if (isDemoMode) {
    return Promise.all(files.map(async file => ({ name: file.name, size: file.size, contentType: file.type, url: options.demoPreview ? await readDataUrl(file) : "" })));
  }
  const form = new FormData();
  files.forEach(file => form.append("files[]", file));
  return apiSend<UploadedFile[]>("POST", path, form);
}

/** Tek görsel yükler ve adresini döner. */
export async function uploadContentImage(path: string, file: File) {
  const [uploaded] = await uploadContentFiles(path, [file], { demoPreview: true });
  return uploaded?.url ?? "";
}

/** Tek belge yükler ve `{ name, url }` döner. */
export async function uploadContentDocument(path: string, file: File): Promise<ContentFile> {
  const [uploaded] = await uploadContentFiles(path, [file]);
  return { name: uploaded?.name ?? file.name, url: uploaded?.url ?? "" };
}
