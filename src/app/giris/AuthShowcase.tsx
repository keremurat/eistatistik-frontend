import { ServiceMock, type ServiceMockKind } from "../components/home/ServiceMock";

/** Giriş/kayıt sol paneli: eğik düzlemde zıt yönlere kayan ürün ekranları (landing'in ServiceMock önizlemeleri). */
const rows: ServiceMockKind[][] = [
  ["analysis", "power", "mentor", "scale"],
  ["figure", "proforma", "analysis", "power"],
  ["scale", "mentor", "figure", "proforma"],
  ["power", "analysis", "proforma", "mentor"],
];

export function AuthShowcase() {
  return (
    <div className="signin-plane" aria-hidden="true">
      {rows.map((row, rowIndex) => (
        <div className={`signin-row signin-row-${rowIndex}`} key={rowIndex}>
          {/* Dikişsiz döngü için satır iki kez çizilir. */}
          {[...row, ...row].map((kind, index) => (
            <div className="signin-card" key={`${kind}-${index}`}><ServiceMock kind={kind} /></div>
          ))}
        </div>
      ))}
    </div>
  );
}
