"use client";

import { AdminShell } from "../AdminShell";
import { useToast } from "../../components/ToastProvider";
import { FEATURE_ROLES, FEATURES, setFeatureRoles, useFeatureRoles, type FeatureKey, type FeatureRole } from "@/lib/features";

function FeatureRow({ featureKey }: { featureKey: FeatureKey }) {
  const toast = useToast();
  const feature = FEATURES[featureKey];
  const active = useFeatureRoles(featureKey).split(",").filter(Boolean) as FeatureRole[];

  function toggle(role: FeatureRole) {
    const next = active.includes(role) ? active.filter(item => item !== role) : [...active, role];
    setFeatureRoles(featureKey, next);
    const label = FEATURE_ROLES.find(item => item.key === role)?.label ?? role;
    toast.success(`${feature.label}: ${label} için ${next.includes(role) ? "açıldı" : "kapatıldı"}.`);
  }

  return <li className="feature-row">
    <div className="fav-copy">
      <strong>{feature.label}</strong>
      <small>{feature.description}</small>
    </div>
    <div className="feature-roles">
      {FEATURE_ROLES.map(role => {
        const eligible = feature.eligible.includes(role.key);
        const locked = feature.locked.includes(role.key);
        const on = eligible && active.includes(role.key);
        const hint = !eligible ? "Bu rol için kullanılmıyor" : locked ? "Bu rol için her zaman açık" : undefined;
        return <label key={role.key} className="feature-role" title={hint}>
          <span>{role.label}</span>
          <button type="button" role="switch" aria-checked={on} aria-label={`${feature.label} – ${role.label}`} disabled={!eligible || locked} className={`role-switch${on ? " on" : ""}`} onClick={() => toggle(role.key)}><span /></button>
        </label>;
      })}
    </div>
  </li>;
}

export default function FeatureFlagsPage() {
  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Özellik bayrakları <span>{Object.keys(FEATURES).length}</span></h1>
            <p>Her özelliği rol bazında açın veya kapatın. Değişiklik ilgili rolün ekranlarına hemen yansır.</p>
          </div>
        </header>

        <section className="fav-card" aria-label="Özellik listesi">
          <ul className="fav-list feature-list">
            {(Object.keys(FEATURES) as FeatureKey[]).map(key => <FeatureRow key={key} featureKey={key} />)}
          </ul>
        </section>

        <p className="feature-note">Kilitli anahtarlar değiştirilemez: yönetici fiyatı her zaman görür, favoriler müşteri için kullanılmaz.
          Bayrak yalnızca arayüzü açar/kapatır; gerçek sistemde ayarın kalıcı olması ve fiyat verisinin kapalı rollere hiç gönderilmemesi backend tarafında sağlanmalıdır.</p>
      </div>
    </AdminShell>
  );
}
