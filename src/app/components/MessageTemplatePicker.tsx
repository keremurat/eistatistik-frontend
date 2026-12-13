"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cssRect, cssViewport } from "../../lib/uiZoom";
import { demoQuickReplyList, listQuickReplies, type QuickReplyScope } from "@/lib/api/messageTemplates";
import { useResource } from "@/lib/api/useResource";

type TemplateScope = QuickReplyScope;

export function MessageTemplatePicker({ scope = "order", onSelect }: { scope?: TemplateScope; onSelect: (content: string) => void }) {
  const [open, setOpen] = useState(false);
  const repliesState = useResource(() => listQuickReplies(scope), [scope], { demoInitial: () => demoQuickReplyList(scope) });
  const replies = repliesState.data ?? [];
  const [position, setPosition] = useState({ top: 0, left: 0, width: 310 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const rect = (buttonRef.current ? cssRect(buttonRef.current) : undefined);
      if (!rect) return;
      const width = Math.min(340, cssViewport().width - 24);
      const menuHeight = menuRef.current?.offsetHeight ?? 280;
      const top = cssViewport().height - rect.bottom < menuHeight ? Math.max(12, rect.top - menuHeight - 6) : rect.bottom + 6;
      const left = Math.min(Math.max(12, rect.right - width), cssViewport().width - width - 12);
      setPosition({ top, left, width });
    };
    const close = (event: MouseEvent) => {
      const node = event.target as Node;
      if (!buttonRef.current?.contains(node) && !menuRef.current?.contains(node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => { window.removeEventListener("scroll", update, true); window.removeEventListener("resize", update); document.removeEventListener("mousedown", close); document.removeEventListener("keydown", escape); };
  }, [open]);

  return <>
    <button ref={buttonRef} className={`message-template-trigger${open ? " active" : ""}`} type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-haspopup="menu">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 12h7M9 16h5"/></svg>
      Mesaj şablonları
    </button>
    {open && typeof document !== "undefined" && createPortal(<div ref={menuRef} className="message-template-menu message-template-menu-positioned" role="menu" aria-label="Mesaj şablonları" style={{ top: position.top, left: position.left, width: position.width }}>
      <header><div><span>HAZIR YANITLAR</span><strong>Mesaj şablonları</strong></div><small>{replies.length} şablon</small></header>
      <div>{repliesState.error && <p role="alert">{repliesState.error.message}</p>}{replies.map(template => <button key={template.id} type="button" role="menuitem" onClick={() => { onSelect(template.content); setOpen(false); }}><span>{template.category}</span><strong>{template.title}</strong><p>{template.content}</p></button>)}</div>
      <footer>Şablonu seçtikten sonra metni düzenleyebilirsiniz.</footer>
    </div>, document.body)}
  </>;
}
