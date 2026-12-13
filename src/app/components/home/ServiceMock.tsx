import styles from "./mocks.module.css";

export type ServiceMockKind = "analysis" | "power" | "mentor" | "figure" | "scale" | "proforma" | "app";

/** Gerçek araç çıktılarını andıran, kodla çizilmiş hizmet önizlemesi. Kartta küçük, hero'da büyük ölçeklenir. */
export function ServiceMock({ kind, size = "card" }: { kind: ServiceMockKind; size?: "card" | "hero" }) {
  return (
    <div className={`${styles.mock} ${size === "hero" ? styles.hero : styles.card}`} aria-hidden="true">
      {kind === "analysis" && <Analysis />}
      {kind === "power" && <Power />}
      {kind === "mentor" && <Mentor />}
      {kind === "figure" && <Figure />}
      {kind === "scale" && <Scale />}
      {kind === "proforma" && <Proforma />}
      {kind === "app" && <MobileApp />}
    </div>
  );
}

function Window({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  return (
    <div className={styles.window}>
      <div className={styles.bar}><i /><i /><i /><b>{title}</b>{badge && <em>{badge}</em>}</div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}

function Analysis() {
  const rows = [
    ["(Sabit)", "1.82", ".41", "—", "<.001", false],
    ["Yaş", ".04", ".02", ".11", ".214", false],
    ["Ölçek skoru", ".58", ".09", ".46", "<.001", true],
    ["Kalış süresi", ".03", ".02", ".09", ".132", false],
  ] as const;
  return (
    <Window title="Çıktı · Doğrusal regresyon" badge="SPSS">
      <p className={styles.caption}>Tablo 2. Katsayılar<sup>a</sup></p>
      <table className={styles.table}>
        <thead><tr><th>Model</th><th>B</th><th>SH</th><th>β</th><th>p</th></tr></thead>
        <tbody>{rows.map(([name, b, se, beta, p, hit]) => <tr key={name} className={hit ? styles.hit : undefined}><td>{name}</td><td>{b}</td><td>{se}</td><td>{beta}</td><td>{p}</td></tr>)}</tbody>
      </table>
      <div className={styles.chips}><span>R² = .41</span><span>F(3, 186) = 42.6</span><span className={styles.ok}>p &lt; .001</span></div>
    </Window>
  );
}

function Power() {
  return (
    <Window title="Örneklem hesabı · a priori" badge="G*Power">
      <div className={styles.split}>
        <dl className={styles.params}>
          <div><dt>Test</dt><dd>t-testi, iki grup</dd></div>
          <div><dt>Etki büyüklüğü d</dt><dd>0.50</dd></div>
          <div><dt>α hata olasılığı</dt><dd>0.05</dd></div>
          <div><dt>Güç (1−β)</dt><dd>0.80</dd></div>
        </dl>
        <div className={styles.result}><small>Toplam örneklem</small><strong>128</strong><span>64 / 64 · güç %80.1</span></div>
      </div>
      <svg className={styles.curves} viewBox="0 0 300 70" preserveAspectRatio="none">
        <path className={styles.curveA} d="M0 66 C60 66 70 8 105 8 C140 8 150 66 210 66" />
        <path className={styles.curveB} d="M90 66 C150 66 160 8 195 8 C230 8 240 66 300 66" />
        <line x1="150" y1="4" x2="150" y2="68" />
      </svg>
    </Window>
  );
}

function Mentor() {
  return (
    <Window title="Görüntülü görüşme" badge="● 24:18">
      <div className={styles.call}>
        <div className={styles.tileMain}><span>NM</span><small><i />Naci Yılmaz</small></div>
        <div className={styles.tileSide}>
          <div className={styles.tileSelf}><span>SİZ</span></div>
          <div className={styles.note}><b>Paylaşılan</b>Bulgular_v3.docx</div>
        </div>
      </div>
      <div className={styles.controls}><i /><i /><i /><b /></div>
    </Window>
  );
}

function Figure() {
  return (
    <Window title="Graphical abstract · taslak" badge="300 dpi">
      <div className={styles.poster}>
        <div><span>Yöntem</span><b>n = 240</b><small>Kesitsel anket</small></div>
        <i>→</i>
        <div><span>Analiz</span><em className={styles.bars}><u style={{ height: "45%" }} /><u style={{ height: "70%" }} /><u style={{ height: "58%" }} /><u style={{ height: "90%" }} /></em></div>
        <i>→</i>
        <div className={styles.posterKey}><span>Sonuç</span><b>%32 ↑</b><small>Uyum artışı</small></div>
      </div>
      <p className={styles.finding}>Ana bulgu: müdahale grubunda öz-bakım skorları anlamlı biçimde yükseldi.</p>
    </Window>
  );
}

function Scale() {
  const items = [["M1", .82], ["M2", .76], ["M3", .71], ["M4", .68], ["M5", .54]] as const;
  return (
    <Window title="Güvenilirlik · Ölçek A" badge="AMOS">
      <div className={styles.split}>
        <div className={styles.ring}><svg viewBox="0 0 36 36"><g transform="rotate(-90 18 18)"><circle cx="18" cy="18" r="15" /><circle className={styles.ringValue} data-anim="arc" cx="18" cy="18" r="15" pathLength="100" strokeDasharray="89 100" /></g></svg><div><strong>.89</strong><small>Cronbach α</small></div></div>
        <div className={styles.loadings}>
          <small>Faktör yükleri</small>
          {items.map(([name, value], index) => <div key={name}><span>{name}</span><i><u data-anim="bar" style={{ width: `${value * 100}%`, animationDelay: `${index * 70}ms` }} /></i><b>{value.toFixed(2).slice(1)}</b></div>)}
        </div>
      </div>
      <div className={styles.chips}><span>KMO = .87</span><span>CFI = .96</span><span className={styles.ok}>RMSEA = .048</span></div>
    </Window>
  );
}

function Proforma() {
  return (
    <div className={styles.invoice}>
      <header><div><b>PROFORMA FATURA</b><small>No: PF-2026-0142</small></div><span>eistatistik</span></header>
      <dl className={styles.invoiceMeta}><div><dt>Proje</dt><dd>TÜBİTAK 1001 · Veri analizi</dd></div><div><dt>Tarih</dt><dd>14.08.2026</dd></div></dl>
      <table className={styles.table}>
        <thead><tr><th>Hizmet</th><th>Tutar</th></tr></thead>
        <tbody><tr><td>İstatistiksel veri analizi</td><td>Teklife özel</td></tr><tr><td>Raporlama ve yorum</td><td>Teklife özel</td></tr><tr><td>KDV</td><td>Muaf</td></tr></tbody>
      </table>
      <footer><span>Toplam</span><strong>PDF teklif</strong><em>e-fatura</em></footer>
    </div>
  );
}

function MobileApp() {
  const options = ["Hiç katılmıyorum", "Katılmıyorum", "Kararsızım", "Katılıyorum", "Tamamen katılıyorum"];
  const bars = [38, 52, 46, 70, 64, 88, 76];
  return (
    <div className={styles.devices}>
      <div className={`${styles.device} ${styles.deviceBack}`}>
        <div className={styles.screen}>
          <div className={styles.status}><b>09:41</b><i /></div>
          <p className={styles.appTitle}>Çalışma paneli</p>
          <div className={styles.appStat}><small>Katılımcı</small><strong>240</strong><span>Hedef 256 · %94</span></div>
          <div className={styles.appBars} aria-hidden="true">{bars.map((height, index) => <u key={index} style={{ height: `${height}%` }} />)}</div>
          <small className={styles.appCaption}>Son 7 gün · günlük yanıt</small>
          <span className={styles.appSync}>● Veriler senkronize</span>
        </div>
      </div>
      <div className={`${styles.device} ${styles.deviceFront}`}>
        <div className={styles.screen}>
          <div className={styles.status}><b>09:41</b><i /></div>
          <div className={styles.appHead}><span>‹</span><b>Öz-bakım ölçeği</b><em>3/12</em></div>
          <div className={styles.appProgress}><u /></div>
          <p className={styles.appQuestion}>Günlük ilaç saatlerimi kendim takip edebiliyorum.</p>
          <div className={styles.appOptions}>{options.map((option, index) => <span key={option} className={index === 3 ? styles.appOptionOn : undefined}><i />{option}</span>)}</div>
          <span className={styles.appButton}>Devam</span>
        </div>
      </div>
    </div>
  );
}
