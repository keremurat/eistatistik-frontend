"use client";

import Link from "next/link";
import { FormEvent, ReactNode } from "react";
import { SystemDropdown } from "../../components/SystemDropdown";
import { useToast } from "../../components/ToastProvider";
import { AdminShell } from "../AdminShell";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoHomeSettingsInitial, getHomeSettings, updateHomeSettings, type HomeSettings } from "@/lib/api/siteContent";

type IconName = "home" | "video" | "process" | "education" | "building" | "mail" | "eye" | "faq" | "message" | "save" | "plus" | "trash" | "services";
function Icon({ name,size=17 }:{ name:IconName;size?:number }) {
  const paths:Record<IconName,ReactNode> = {
    home:<><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
    video:<><rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-2v8l-4-2"/></>,
    process:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    education:<><path d="m3 10 9-5 9 5-9 5-9-5Z"/><path d="M7 12v5c3 2 7 2 10 0v-5"/></>,
    building:<><path d="M4 21V5l8-3 8 3v16M9 9h.01M15 9h.01M9 13h.01M15 13h.01M9 17h6"/></>,
    mail:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    eye:<><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
    faq:<><circle cx="12" cy="12" r="9"/><path d="M9.8 9a2.4 2.4 0 1 1 3.3 2.2c-.8.4-1.1.9-1.1 1.8M12 16h.01"/></>,
    message:<><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"/></>,
    save:<><path d="M5 3h12l4 4v14H3V3h2Z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/></>,
    plus:<path d="M12 5v14M5 12h14"/>,trash:<><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></>,
    services:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Section({ icon, title, hint, children }:{ icon:IconName; title:string; hint?:string; children:ReactNode }) {
  return <section className="fav-card stype-section"><header><span className="fav-mark"><Icon name={icon}/></span><span className="hs-section-title"><h2>{title}</h2>{hint && <small>{hint}</small>}</span></header>{children}</section>;
}
function Field({ label, hint, children }:{ label:string; hint?:string; children:ReactNode }) {
  return <label className="stype-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}
function Switch({ checked, label, onChange }:{ checked:boolean; label:string; onChange:(value:boolean)=>void }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`role-switch${checked ? " on" : ""}`} onClick={() => onChange(!checked)}><span/></button>;
}
function RemoveButton({ label, onClick }:{ label:string; onClick:()=>void }) {
  return <button type="button" className="hs-remove" onClick={onClick} aria-label={label} title="Kaldır"><Icon name="trash" size={16}/></button>;
}
const uid = (prefix:string) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const VISIBILITY = [["services","Hizmetler bölümü","Sipariş türleri ve eğitim kartları"],["blog","Blog ve duyurular bölümü","Aktif duyurular landingde gösterilir"],["faq","SSS bölümü","Sık sorulan sorular"],["reviews","Müşteri yorumları","Yıldızlı yorumlar ve videolar"]] as const;

export default function HomeSettingsPage() {
  const state = useResource(() => getHomeSettings(), [], { demoInitial: demoHomeSettingsInitial });
  const toast = useToast();
  if (!state.data) return <AdminShell><div className="fav-page"><header className="fav-head"><div><h1>Anasayfa Ayarları</h1></div></header><ResourceStatus state={state} label="Anasayfa ayarları" /></div></AdminShell>;
  return <HomeSettingsForm settings={state.data} setSettings={state.setData} onSave={async value => {
    try { await updateHomeSettings(value); } catch (reason) { toast.error(reason instanceof Error ? reason.message : "Anasayfa ayarları kaydedilemedi."); return; }
    toast.success("Anasayfa ayarları kaydedildi.");
  }}/>;
}

type SettingsUpdate = (update:(current:HomeSettings)=>HomeSettings) => void;

function HomeSettingsForm({ settings, setSettings: setResource, onSave }:{ settings:HomeSettings; setSettings:(update:(current:HomeSettings|undefined)=>HomeSettings)=>void; onSave:(value:HomeSettings)=>void }) {
  const setSettings:SettingsUpdate = update => setResource(current => update(current ?? settings));
  function commit(event:FormEvent) { event.preventDefault(); onSave(settings); }
  const setHero = (key:keyof HomeSettings["hero"],value:string) => setSettings(current => ({...current,hero:{...current.hero,[key]:value}}));
  const setContact = (key:keyof HomeSettings["contact"],value:string) => setSettings(current => ({...current,contact:{...current.contact,[key]:value}}));
  const setCorporate = (key:keyof HomeSettings["corporate"],value:string) => setSettings(current => ({...current,corporate:{...current.corporate,[key]:value}}));
  const setStep = (id:string,patch:Partial<HomeSettings["process"]["steps"][number]>) => setSettings(s=>({...s,process:{...s.process,steps:s.process.steps.map(x=>x.id===id?{...x,...patch}:x)}}));
  const setEducation = (id:string,patch:Partial<HomeSettings["educations"][number]>) => setSettings(s=>({...s,educations:s.educations.map(x=>x.id===id?{...x,...patch}:x)}));
  const setReview = (id:string,patch:Partial<HomeSettings["reviews"][number]>) => setSettings(s=>({...s,reviews:s.reviews.map(x=>x.id===id?{...x,...patch}:x)}));
  const setFaq = (id:string,patch:Partial<HomeSettings["faqs"][number]>) => setSettings(s=>({...s,faqs:s.faqs.map(x=>x.id===id?{...x,...patch}:x)}));
  const visibleCount = Object.values(settings.visibility).filter(Boolean).length;

  return <AdminShell><div className="fav-page">
    <header className="fav-head"><div><h1>Anasayfa Ayarları</h1></div></header>
    <form className="stype-layout" onSubmit={commit}>
      <div className="stype-stack">
        <Section icon="home" title="Hero bölümü" hint="Ziyaretçinin ilk gördüğü başlık ve butonlar">
          <div className="stype-grid two">
            <Field label="Üst başlık / badge"><input value={settings.hero.badge} onChange={e=>setHero("badge",e.target.value)}/></Field>
            <Field label="Ana başlık"><input value={settings.hero.title} onChange={e=>setHero("title",e.target.value)}/></Field>
          </div>
          <Field label="Alt başlık / açıklama"><textarea value={settings.hero.description} onChange={e=>setHero("description",e.target.value)}/></Field>
          <div className="stype-grid two">
            <Field label="Birincil buton metni"><input value={settings.hero.primaryText} onChange={e=>setHero("primaryText",e.target.value)}/></Field>
            <Field label="Birincil buton URL"><input value={settings.hero.primaryUrl} onChange={e=>setHero("primaryUrl",e.target.value)}/></Field>
            <Field label="İkincil buton metni"><input value={settings.hero.secondaryText} onChange={e=>setHero("secondaryText",e.target.value)}/></Field>
            <Field label="İkincil buton URL"><input value={settings.hero.secondaryUrl} onChange={e=>setHero("secondaryUrl",e.target.value)}/></Field>
          </div>
        </Section>

        <Section icon="video" title="Tanıtım videosu">
          <Field label="YouTube bağlantısı" hint="YouTube watch, shorts veya embed bağlantısı kullanabilirsiniz."><input value={settings.introVideoUrl} onChange={e=>setSettings(s=>({...s,introVideoUrl:e.target.value}))} placeholder="https://www.youtube.com/watch?v=..."/></Field>
        </Section>

        <Section icon="process" title="Nasıl çalışır" hint={`${settings.process.steps.length} adım`}>
          <div className="stype-grid two">
            <Field label="Bölüm başlığı"><input value={settings.process.title} onChange={e=>setSettings(s=>({...s,process:{...s.process,title:e.target.value}}))}/></Field>
            <Field label="Bölüm giriş paragrafı"><input value={settings.process.intro} onChange={e=>setSettings(s=>({...s,process:{...s.process,intro:e.target.value}}))}/></Field>
          </div>
          <ol className="hs-items">{settings.process.steps.map((step,index)=><li className="hs-item" key={step.id}>
            <header><span className="stype-code">{String(index+1).padStart(2,"0")}</span><strong>{step.title || "Adsız adım"}</strong><RemoveButton label={`${step.title} adımını kaldır`} onClick={()=>setSettings(s=>({...s,process:{...s.process,steps:s.process.steps.filter(x=>x.id!==step.id)}}))}/></header>
            <div className="stype-grid three">
              <Field label="İkon"><input value={step.icon} onChange={e=>setStep(step.id,{icon:e.target.value})}/></Field>
              <Field label="Adım başlığı"><input value={step.title} onChange={e=>setStep(step.id,{title:e.target.value})}/></Field>
              <Field label="Video URL"><input value={step.videoUrl} placeholder="Opsiyonel" onChange={e=>setStep(step.id,{videoUrl:e.target.value})}/></Field>
            </div>
            <Field label="Açıklama"><textarea className="hs-short" value={step.description} onChange={e=>setStep(step.id,{description:e.target.value})}/></Field>
          </li>)}</ol>
          <button className="stype-add" type="button" onClick={()=>setSettings(s=>({...s,process:{...s.process,steps:[...s.process.steps,{id:uid("step"),icon:"circle",title:"Yeni adım",description:"",videoUrl:""}]}}))}><Icon name="plus" size={16}/>Adım ekle</button>
        </Section>

        <Section icon="services" title="Hizmetler">
          <div className="role-option"><span><strong>Hizmet kartları merkezi olarak yönetiliyor</strong><small>Başlık, açıklama, görsel, teslimat ve fiyat ayarları Sipariş Türleri ekranında tutulur.</small></span><Link className="user-cancel hs-link" href="/admin/siparis-turleri">Sipariş türlerine git</Link></div>
        </Section>

        <Section icon="education" title="Bireysel eğitimler" hint={`${settings.educations.length} eğitim`}>
          <ol className="hs-items">{settings.educations.map((item,index)=><li className="hs-item" key={item.id}>
            <header><span className="stype-code">{index+1}</span><strong>{item.title || "Adsız eğitim"}</strong><RemoveButton label="Eğitimi kaldır" onClick={()=>setSettings(s=>({...s,educations:s.educations.filter(x=>x.id!==item.id)}))}/></header>
            <div className="stype-grid two">
              <Field label="Eğitim adı"><input value={item.title} onChange={e=>setEducation(item.id,{title:e.target.value})}/></Field>
              <Field label="Format"><SystemDropdown value={item.format} onChange={value=>setEducation(item.id,{format:value})} options={[{value:"online",label:"Online"},{value:"yuz-yuze",label:"Yüz yüze"},{value:"hibrit",label:"Hibrit"}]}/></Field>
              <Field label="Süre"><input value={item.duration} onChange={e=>setEducation(item.id,{duration:e.target.value})}/></Field>
              <Field label="Düzey"><input value={item.level} onChange={e=>setEducation(item.id,{level:e.target.value})}/></Field>
              <Field label="Ücret"><input value={item.price} onChange={e=>setEducation(item.id,{price:e.target.value})}/></Field>
              <Field label="Kapak görseli URL"><input value={item.coverUrl} onChange={e=>setEducation(item.id,{coverUrl:e.target.value})}/></Field>
            </div>
            <Field label="Açıklama"><textarea className="hs-short" value={item.description} onChange={e=>setEducation(item.id,{description:e.target.value})}/></Field>
          </li>)}</ol>
          <button className="stype-add" type="button" onClick={()=>setSettings(s=>({...s,educations:[...s.educations,{id:uid("education"),title:"Yeni eğitim",format:"online",duration:"",price:"",level:"",coverUrl:"",description:""}]}))}><Icon name="plus" size={16}/>Eğitim ekle</button>
        </Section>

        <Section icon="building" title="Kurumsal eğitim sayfası">
          <Field label="Sayfa başlığı"><input value={settings.corporate.title} onChange={e=>setCorporate("title",e.target.value)}/></Field>
          <Field label="Alt başlık / açıklama"><textarea className="hs-short" value={settings.corporate.description} onChange={e=>setCorporate("description",e.target.value)}/></Field>
          <Field label="Avantajlar" hint="Her satır ayrı bir madde olarak gösterilir."><textarea value={settings.corporate.benefits} onChange={e=>setCorporate("benefits",e.target.value)}/></Field>
          <div className="stype-grid two">
            <Field label="Teklif butonu metni"><input value={settings.corporate.buttonText} onChange={e=>setCorporate("buttonText",e.target.value)}/></Field>
            <Field label="Teklif e-posta adresi"><input type="email" value={settings.corporate.email} onChange={e=>setCorporate("email",e.target.value)}/></Field>
          </div>
        </Section>

        <Section icon="mail" title="İletişim bilgileri">
          <div className="stype-grid two">
            <Field label="E-posta"><input type="email" value={settings.contact.email} onChange={e=>setContact("email",e.target.value)}/></Field>
            <Field label="Telefon"><input value={settings.contact.phone} onChange={e=>setContact("phone",e.target.value)}/></Field>
          </div>
          <Field label="Adres"><input value={settings.contact.address} onChange={e=>setContact("address",e.target.value)}/></Field>
          <div className="stype-grid two">
            <Field label="Instagram"><input value={settings.contact.instagram} onChange={e=>setContact("instagram",e.target.value)}/></Field>
            <Field label="LinkedIn"><input value={settings.contact.linkedin} onChange={e=>setContact("linkedin",e.target.value)}/></Field>
            <Field label="Twitter / X"><input value={settings.contact.x} onChange={e=>setContact("x",e.target.value)}/></Field>
            <Field label="Facebook"><input value={settings.contact.facebook} onChange={e=>setContact("facebook",e.target.value)}/></Field>
          </div>
          <Field label="Google Business yorum linki"><input value={settings.contact.googleReview} onChange={e=>setContact("googleReview",e.target.value)}/></Field>
        </Section>

        <Section icon="eye" title="Bölüm görünürlüğü" hint={`${visibleCount} / ${VISIBILITY.length} bölüm açık`}>
          <div>{VISIBILITY.map(([key,title,desc])=><div className="role-option" key={key}><span><strong>{title}</strong><small>{desc}</small></span><Switch checked={settings.visibility[key]} label={title} onChange={value=>setSettings(s=>({...s,visibility:{...s.visibility,[key]:value}}))}/></div>)}</div>
        </Section>

        <Section icon="faq" title="Sık sorulan sorular" hint={`${settings.faqs.length} soru`}>
          <ol className="hs-items">{settings.faqs.map((faq,index)=><li className="hs-item" key={faq.id}>
            <header><span className="stype-code">{index+1}</span><strong>{faq.question || "Yeni soru"}</strong><RemoveButton label="Soruyu kaldır" onClick={()=>setSettings(s=>({...s,faqs:s.faqs.filter(x=>x.id!==faq.id)}))}/></header>
            <Field label="Soru"><input value={faq.question} onChange={e=>setFaq(faq.id,{question:e.target.value})}/></Field>
            <Field label="Cevap"><textarea className="hs-short" value={faq.answer} onChange={e=>setFaq(faq.id,{answer:e.target.value})}/></Field>
          </li>)}</ol>
          <button className="stype-add" type="button" onClick={()=>setSettings(s=>({...s,faqs:[...s.faqs,{id:uid("faq"),question:"",answer:""}]}))}><Icon name="plus" size={16}/>Soru ekle</button>
        </Section>

        <Section icon="video" title="Yorum videoları" hint="YouTube Shorts bağlantıları">
          <div className="stype-option-rows">{settings.videos.map((video,index)=><div className="hs-video-row" key={`video-${index}`}>
            <span className="stype-code quiet">{index+1}</span>
            <input value={video} aria-label={`${index+1}. yorum videosu`} placeholder="https://youtube.com/shorts/..." onChange={e=>setSettings(s=>({...s,videos:s.videos.map((x,i)=>i===index?e.target.value:x)}))}/>
            <RemoveButton label="Videoyu kaldır" onClick={()=>setSettings(s=>({...s,videos:s.videos.filter((_,i)=>i!==index)}))}/>
          </div>)}</div>
          <button className="stype-add" type="button" onClick={()=>setSettings(s=>({...s,videos:[...s.videos,""]}))}><Icon name="plus" size={16}/>Video ekle</button>
        </Section>

        <Section icon="message" title="Müşteri yorumları" hint={`${settings.reviews.length} yorum`}>
          <ol className="hs-items">{settings.reviews.map((review,index)=><li className="hs-item" key={review.id}>
            <header><span className="stype-code">{index+1}</span><strong>{review.name || "Yeni yorum"}</strong><RemoveButton label="Yorumu kaldır" onClick={()=>setSettings(s=>({...s,reviews:s.reviews.filter(x=>x.id!==review.id)}))}/></header>
            <div className="stype-grid two">
              <Field label="Ad soyad"><input value={review.name} onChange={e=>setReview(review.id,{name:e.target.value})}/></Field>
              <Field label="Rol"><input value={review.role} onChange={e=>setReview(review.id,{role:e.target.value})}/></Field>
              <Field label="Kurum"><input value={review.institution} onChange={e=>setReview(review.id,{institution:e.target.value})}/></Field>
              <Field label="Puan"><SystemDropdown value={review.rating} onChange={value=>setReview(review.id,{rating:value})} options={[1,2,3,4,5].map(value=>({value:String(value),label:`${value} yıldız`}))}/></Field>
            </div>
            <Field label="Yorum"><textarea className="hs-short" value={review.quote} onChange={e=>setReview(review.id,{quote:e.target.value})}/></Field>
            <Field label="Avatar URL" hint="Opsiyonel. Boş bırakılırsa baş harfler gösterilir."><input value={review.avatarUrl} onChange={e=>setReview(review.id,{avatarUrl:e.target.value})}/></Field>
          </li>)}</ol>
          <button className="stype-add" type="button" onClick={()=>setSettings(s=>({...s,reviews:[...s.reviews,{id:uid("review"),name:"",role:"",institution:"",quote:"",rating:"5",avatarUrl:""}]}))}><Icon name="plus" size={16}/>Yorum ekle</button>
        </Section>
      </div>

      <aside className="fav-card acct-summary" aria-label="Kaydet ve önizle">
        <header><span className="fav-mark"><Icon name="save"/></span><h2>Kaydet ve önizle</h2></header>
        <dl className="acct-rows">
          <div><dt>Süreç adımı</dt><dd>{settings.process.steps.length}</dd></div>
          <div><dt>Bireysel eğitim</dt><dd>{settings.educations.length}</dd></div>
          <div><dt>SSS sorusu</dt><dd>{settings.faqs.length}</dd></div>
          <div><dt>Müşteri yorumu</dt><dd>{settings.reviews.length}</dd></div>
          <div><dt>Yorum videosu</dt><dd>{settings.videos.length}</dd></div>
          <div><dt>Açık bölüm</dt><dd>{visibleCount} / {VISIBILITY.length}</dd></div>
        </dl>
        <p className="llist-empty">Değişiklikleri kaydettikten sonra landing sayfasını yeni sekmede önizleyebilirsiniz.</p>
        <button className="fav-save" type="submit">Kaydet</button>
        <a className="user-cancel hs-link" href="/" target="_blank" rel="noopener noreferrer"><Icon name="eye" size={16}/>Önizle</a>
      </aside>
    </form>
  </div></AdminShell>;
}
