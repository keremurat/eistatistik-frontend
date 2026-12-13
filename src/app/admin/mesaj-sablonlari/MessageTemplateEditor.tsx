"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { MESSAGE_VARIABLES, MessageTemplate, previewMessage } from "./messageTemplateData";
import { MenuIcon, type MenuIconName } from "../../components/MenuIcon";
import { FormPageTitle } from "../../components/FormPageTitle";

const ICONS = {
  back: "back",
  envelope: "mail",
} as const satisfies Record<string, MenuIconName>;

function Icon({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <MenuIcon name={ICONS[name]} size={size} />
  );
}

export function MessageTemplateEditor({
  initial,
  submitLabel,
  onSubmit,
  onDelete,
}: {
  initial?: MessageTemplate;
  submitLabel: string;
  onSubmit: (value: Omit<MessageTemplate, "id">) => void;
  onDelete?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [error, setError] = useState("");
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const previewTitle = title.trim() || "Mesaj başlığı";
  const preview = body.trim() ? previewMessage(body) : "Mesaj metni burada, örnek değerlerle görünecek.";

  function insertVariable(token: string) {
    const editor = editorRef.current;
    const start = editor?.selectionStart ?? body.length;
    const end = editor?.selectionEnd ?? start;
    setBody(`${body.slice(0, start)}${token}${body.slice(end)}`);
    setError("");
    requestAnimationFrame(() => {
      editor?.focus();
      editor?.setSelectionRange(start + token.length, start + token.length);
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle || !cleanBody) {
      setError("Başlık ve mesaj zorunludur.");
      return;
    }
    onSubmit({ title: cleanTitle, body });
  }

  return (
    <div className="fav-page stype-page">
      <Link className="fav-back" href="/admin/mesaj-sablonlari"><Icon name="back" size={16} />Mesaj şablonlarına dön</Link>
      <FormPageTitle create="Yeni mesaj şablonu" edit="Mesaj şablonunu düzenle" />
      <form className="stype-layout" onSubmit={handleSubmit}>
        <div className="stype-stack">
          <section className="fav-card stype-section">
            <header><span className="fav-mark"><Icon name="envelope" size={18} /></span><h2>Şablon</h2></header>
            <label className="stype-field">
              <span>Başlık</span>
              <input value={title} onChange={(event) => { setTitle(event.target.value); setError(""); }} placeholder="Mesaj şablonu başlığı" autoFocus />
            </label>
            <div className="stype-field">
              <span>Mesaj</span>
              <div className="mtpl-vars" aria-label="Mesaj değişkenleri">
                {MESSAGE_VARIABLES.map((variable) => (
                  <button key={variable.token} type="button" onClick={() => insertVariable(variable.token)}>{variable.label}</button>
                ))}
              </div>
              <textarea
                ref={editorRef}
                className="mtpl-body"
                value={body}
                onChange={(event) => { setBody(event.target.value); setError(""); }}
                placeholder={"Sayın {musteri_adi},\n\nMesajınızı buraya yazın.\n\nSaygılarımızla,\neistatistik Ekibi"}
              />
              <small>Değişkenler, mesaj gönderilirken müşteri ve sipariş bilgileriyle doldurulur.</small>
            </div>
          </section>

          <div className="fav-actions">
            {error && <p role="alert">{error}</p>}
            {onDelete && <button className="fav-delete" type="button" onClick={onDelete}>Şablonu sil</button>}
            <button className="fav-save" type="submit">{submitLabel}</button>
          </div>
        </div>

        <aside className="fav-card mtpl-preview" aria-label="Mesaj önizlemesi">
          <header><span className="fav-mark"><Icon name="envelope" size={18} /></span><h2>Önizleme</h2></header>
          <strong>{previewTitle}</strong>
          <p>{preview}</p>
          <small>Örnek değerlerle doldurulmuş hali. Gönderimde gerçek bilgiler yazılır.</small>
        </aside>
      </form>
    </div>
  );
}
