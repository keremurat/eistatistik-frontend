// Demo görev verisi (backend bağlanınca kullanılmaz). Alan adları API sözleşmesiyle aynıdır (docs/api/tasks.md).
// Görev listesi, kart panosu ve arşiv aynı demo koleksiyonunu paylaşır; değişiklikler tarayıcıda saklanır.
import { demoCollection } from "../client";
import type { AssigneeRole, Task, TaskBoard, TaskLabel } from "../tasks";
import { readOrderTasks } from "@/app/admin/orderActionData";

/** Görev atanabilen ve görevlerde adı geçen kişiler (`GET /tasks/assignees` yalnız `assignable` olanları döner). */
export const demoAssignees: { id: number; name: string; role: AssigneeRole; assignable: boolean }[] = [
  { id: 9005, name: "KEREM MURAT", role: "admin", assignable: true },
  { id: 9002, name: "NACİ YILMAZ", role: "analyzer", assignable: true },
  { id: 301, name: "SÜMEYYE İNAN", role: "analyzer", assignable: true },
  { id: 302, name: "MEHMET MEŞE", role: "analyzer", assignable: true },
  { id: 303, name: "ALİHSAN ŞÜKÜR", role: "analyzer", assignable: true },
  { id: 304, name: "eistatistik ANALİZÖR", role: "analyzer", assignable: true },
  { id: 305, name: "EMRE KAYA", role: "asistan", assignable: true },
  { id: 306, name: "DİLARA YILMAZ", role: "asistan", assignable: true },
  { id: 307, name: "RABİA AKTAŞ", role: "analyzer", assignable: false },
  { id: 308, name: "ESRA ÖZTÜRK", role: "analyzer", assignable: false },
  { id: 309, name: "KAAN KARAKAYA", role: "analyzer", assignable: false },
  { id: 310, name: "FATİH AKAR", role: "analyzer", assignable: false },
];

const BOARD_SEED: TaskBoard[] = [
  { key: "yapilacaklar", title: "Yapılacaklar", position: 1 },
  { key: "yapiliyor", title: "Yapılıyor", position: 2 },
  { key: "yapildi", title: "Yapıldı", position: 3 },
];
const boards = demoCollection<TaskBoard & { id: string }>("task_boards", BOARD_SEED.map(board => ({ id: board.key, ...board })));
export const demoBoards = { ...boards, seed: BOARD_SEED };

/* Kısa yazım yardımcıları: `03.07.2026 15:26` → ISO, ad → kişi. */
const at = (text: string) => { const [d, t] = text.split(" "); const [day, month, year] = d.split("."); return `${year}-${month}-${day}T${t}:00+03:00`; };
const who = (name: string) => { const person = demoAssignees.find(item => item.name === name); return person ? { id: person.id, name: person.name } : null; };
type Row = { id: number; title: string; board: string; label: TaskLabel; due: string; order?: string; customer?: string; phone?: string; description: string; assignee: string; archived?: string };
const task = (row: Row): Task => ({
  id: row.id, title: row.title, boardKey: row.board, label: row.label, dueAt: at(row.due), orderCode: row.order ?? null,
  customer: row.customer ? { name: row.customer, phone: row.phone } : null, description: row.description, assignee: who(row.assignee),
  checklist: [], archivedAt: row.archived ? at(row.archived) : null, createdAt: at(row.due),
});

/** Tohum: görev listesi + kart panosu + arşiv kayıtları. */
export const demoTaskSeed: Task[] = ([
  { id: 1, title: "EĞİTİM", board: "yapilacaklar", label: "reminder", due: "03.07.2026 15:26", description: "Hocam müsait olduğunuzda MODÜL 17 ve 18 eğitimleri offline olarak sisteme yükleyebilir misiniz?", assignee: "NACİ YILMAZ" },
  { id: 2, title: "BİLGİLENDİRME", board: "yapilacaklar", label: "urgent", due: "13.07.2026 16:30", order: "SA251007010", customer: "PELİN UYSAL", phone: "555 957 52 88", description: "Ek analiz ödemeyini yapınca yazışması kapandı, geldiğinde bakabilir misiniz? ***TESLİMAT TARİHİ 4 AĞUSTOS SALI", assignee: "MEHMET MEŞE" },
  { id: 3, title: "Teslimat", board: "yapilacaklar", label: "urgent", due: "21.07.2026 16:57", order: "SA260708001", customer: "KAAN NALBANT", phone: "555 830 01 23", description: "Teslimat tarihi 31 Temmuz cuma, pazartesi online görüşme ile birlikte teslim edilecek.", assignee: "ALİHSAN ŞÜKÜR" },
  { id: 16, title: "Rapor Güncelleme", board: "yapilacaklar", label: "important", due: "28.07.2026 11:10", order: "SA260715003", customer: "EREN SAYGIN", phone: "555 006 99 17", description: "Müşteri raporda tablo düzenlemesi istiyor, geri bildirim beklenecek.", assignee: "SÜMEYYE İNAN" },
  { id: 4, title: "Ek analiz teslim", board: "yapilacaklar", label: "urgent", due: "30.07.2026 10:28", order: "SA260715003", customer: "CEREN AKIN", phone: "555 092 55 34", description: "İlave istatistik raporu hazırlanacak.", assignee: "ALİHSAN ŞÜKÜR" },
  { id: 5, title: "Ek analiz teslim", board: "yapilacaklar", label: "urgent", due: "30.07.2026 11:48", order: "SA260718002", customer: "YAĞMUR DEMİRTAŞ", phone: "555 280 11 37", description: "Teslim zamanı yaklaşıyor, kontrol edilecek.", assignee: "RABİA AKTAŞ" },
  { id: 6, title: "Teslimat", board: "yapilacaklar", label: "urgent", due: "30.07.2026 17:40", order: "SA260720001", customer: "NAZLI NALBANT", phone: "555 936 85 46", description: "", assignee: "ESRA ÖZTÜRK" },
  { id: 7, title: "ANALİZ TESLİMİ", board: "yapilacaklar", label: "urgent", due: "31.07.2026 09:56", order: "SA260722003", customer: "MELİS DUMAN", phone: "555 827 28 66", description: "", assignee: "NACİ YILMAZ" },
  { id: 8, title: "İNCELEME", board: "yapilacaklar", label: "urgent", due: "31.07.2026 10:04", order: "SA260723001", customer: "KORAY PINAR", phone: "555 956 08 67", description: "Rapor verisi kontrol edilecek.", assignee: "NACİ YILMAZ" },
  { id: 9, title: "HATIRLATMA", board: "yapiliyor", label: "call_request", due: "08.06.2026 16:45", customer: "OZAN RONA", phone: "555 850 29 88", description: "DÜZCE ÜNİ. Tıbbi Biyokimya Eylül başında webinar için aranacak.", assignee: "SÜMEYYE İNAN" },
  { id: 10, title: "Ek Analiz Ücreti Verilecek", board: "yapiliyor", label: "important", due: "31.07.2026 09:28", order: "SA260301001", customer: "TOLGA UYSAL", phone: "555 981 40 77", description: "Ek analiz ücret bilgisi verildi 9600 TL.", assignee: "NACİ YILMAZ" },
  { id: 11, title: "Rapor teslim", board: "yapildi", label: "urgent", due: "27.07.2026 14:27", order: "SA260720005", customer: "ECE MERTER", phone: "555 701 49 27", description: "", assignee: "KAAN KARAKAYA" },
  { id: 12, title: "Hatırlatma", board: "yapildi", label: "reminder", due: "28.07.2026 11:10", customer: "CEREN ŞAHİN", phone: "555 964 67 14", description: "Cumartesi görüşme yapıldı.", assignee: "FATİH AKAR" },
  { id: 13, title: "IDP ek analiz teslim", board: "yapildi", label: "urgent", due: "30.07.2026 14:11", order: "SA260728001", customer: "DORUK COŞKUN", phone: "555 453 55 47", description: "", assignee: "RABİA AKTAŞ" },
  { id: 14, title: "Sipariş Teslimi", board: "yapildi", label: "urgent", due: "31.07.2026 18:13", order: "SA260730002", customer: "SENA RONA", phone: "555 690 81 78", description: "Hocam ödeme gelince teslim yapılacak.", assignee: "NACİ YILMAZ" },
  { id: 15, title: "EK ANALİZ YAPILACAK", board: "yapildi", label: "low", due: "01.08.2026 09:28", order: "SA260801001", customer: "SİNAN BİLGİN", phone: "555 235 50 41", description: "", assignee: "NACİ YILMAZ" },
  { id: 17, title: "BORA RONA", board: "yapildi", label: "reminder", due: "01.08.2026 18:00", order: "TR260731004", customer: "BORA RONA", phone: "555 392 05 83", description: "Ücret belirlendiği halde müşteri ödeme yapmadı. Siparişinin ücretlendirildiği hatırlatılacak!", assignee: "eistatistik ANALİZÖR" },
  { id: 18, title: "Eğitim", board: "yapildi", label: "urgent", due: "01.08.2026 12:38", order: "TR260716007", customer: "OĞUZ KARACA", phone: "555 770 31 76", description: "Tekrar aradım, tel kullanılmamakta, ödeme yapmadı. Sistemden yazmıştım dönüş yok, iptal ediyorum.", assignee: "SÜMEYYE İNAN" },
  { id: 19, title: "Eğitim", board: "yapildi", label: "urgent", due: "01.08.2026 12:43", order: "TR260723004", customer: "MERT HIZIR", phone: "555 354 81 05", description: "Henüz düşünme aşamasındayım dedi. Salı günü tekrar arayacağım, netleşmiş olacak.", assignee: "SÜMEYYE İNAN" },
  { id: 20, title: "Bilgilendirme", board: "yapildi", label: "low", due: "28.07.2026 10:15", order: "SA260722001", customer: "NEHİR ÖZKAN", phone: "555 764 99 54", description: "Analiz tamamlandı, müşteriye bildirim gönderildi.", assignee: "NACİ YILMAZ" },
  // Arşiv
  { id: 901, title: "HATIRLATMA", board: "yapildi", label: "reminder", due: "15.06.2026 09:00", archived: "20.07.2026 14:32", customer: "NEHİR EKİNCİ", phone: "555 381 32 93", description: "Hocaya ödeme hatırlatması yapıldı.", assignee: "SÜMEYYE İNAN" },
  { id: 902, title: "Ek Analiz Talebi", board: "yapildi", label: "important", due: "22.06.2026 11:15", archived: "18.07.2026 10:05", order: "SA260622001", description: "Ek analiz talebi karşılandı ve teslim edildi.", assignee: "NACİ YILMAZ" },
  { id: 903, title: "BİLGİLENDİRME", board: "yapildi", label: "urgent", due: "01.07.2026 16:40", archived: "15.07.2026 09:20", order: "SA260701003", customer: "LALE TEKİN", phone: "555 600 72 95", description: "Müşteri bilgilendirildi ve süreç kapandı.", assignee: "MEHMET MEŞE" },
  { id: 904, title: "Rapor Teslimi", board: "yapildi", label: "call_request", due: "28.06.2026 14:00", archived: "10.07.2026 16:55", order: "SA260628002", description: "Rapor teslim edildi, müşteri onayladı.", assignee: "ALİHSAN ŞÜKÜR" },
  { id: 905, title: "EĞİTİM TAKİBİ", board: "yapiliyor", label: "low", due: "10.07.2026 10:30", archived: "01.08.2026 11:00", description: "Eğitim takibi tamamlandı.", assignee: "DİLARA YILMAZ" },
  { id: 906, title: "Teslimat Onayı", board: "yapildi", label: "urgent", due: "05.07.2026 08:45", archived: "28.07.2026 17:30", order: "SA260705004", customer: "Ada Rona", phone: "555 188 20 12", description: "Teslimat müşteri tarafından onaylandı.", assignee: "ESRA ÖZTÜRK" },
  { id: 907, title: "ARAMA TAKİBİ", board: "yapilacaklar", label: "call_request", due: "18.07.2026 13:20", archived: "31.07.2026 09:10", customer: "NAZLI AYDEMİR", phone: "555 193 95 03", description: "Müşteri arandı, mesaj bırakıldı.", assignee: "SÜMEYYE İNAN" },
] satisfies Row[]).map(task);

export const demoTasks = demoCollection<Task>("tasks", demoTaskSeed);

const IMPORTED_KEY = "eistatistik_demo_task_order_imports";

/**
 * Sipariş detayındaki "Görev ata" (demo: `orderActionData`) kayıtlarını görev koleksiyonuna bir kez aktarır.
 * Gerçek modda sipariş detayı doğrudan `POST /tasks` çağırmalıdır.
 */
export function syncDemoOrderTasks() {
  if (typeof window === "undefined") return;
  let imported: string[] = [];
  try { imported = JSON.parse(localStorage.getItem(IMPORTED_KEY) ?? "[]") as string[]; } catch { imported = []; }
  const fresh = readOrderTasks().filter(record => !imported.includes(record.id));
  if (!fresh.length) return;
  let nextId = demoTasks.all().reduce((max, item) => Math.max(max, item.id), 0);
  [...fresh].reverse().forEach(record => {
    const [day, month, year] = record.dueDate.split(" ")[0].split(".");
    const dueAt = year ? `${year}-${month}-${day}` : null;
    const person = demoAssignees.find(item => item.name === record.assignee);
    demoTasks.create({
      id: ++nextId, title: record.title, boardKey: "yapilacaklar", label: "important", dueAt, orderCode: record.orderCode, customer: null,
      description: record.description, assignee: { id: person?.id ?? 0, name: person?.name ?? record.assignee }, checklist: [], archivedAt: null, createdAt: record.createdAt,
    });
  });
  localStorage.setItem(IMPORTED_KEY, JSON.stringify([...imported, ...fresh.map(record => record.id)]));
}
