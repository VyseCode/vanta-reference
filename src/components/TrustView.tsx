"use client";

import { useState, type FormEvent } from "react";
import type { FrameworkReadiness, WorkspaceSettings } from "@/lib/domain";
import { Icon } from "./Icon";

export function TrustView({
  settings,
  readiness,
  busy,
  onSave,
}: {
  settings: WorkspaceSettings | null;
  readiness: FrameworkReadiness[];
  busy: boolean;
  onSave: (patch: Partial<WorkspaceSettings>) => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!settings) {
    return <div className="surface-card settings-empty">Workspace settings are loading.</div>;
  }

  const previewAddress = `127.0.0.1:4029/trust/${settings.trustCenterSlug}`;

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSave({
      companyName: String(formData.get("companyName") ?? ""),
      workspaceName: String(formData.get("workspaceName") ?? ""),
      trustCenterSlug: String(formData.get("trustCenterSlug") ?? ""),
      frameworkTargets: {
        "SOC 2": String(formData.get("socTarget") ?? ""),
        "ISO 27001": String(formData.get("isoTarget") ?? ""),
        GDPR: String(formData.get("gdprTarget") ?? ""),
      },
    });
  }

  async function copyPreview() {
    try {
      await navigator.clipboard.writeText(`http://${previewAddress}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="trust-disclaimer">
        <span className="notice-icon"><Icon name="lock" size={15} /></span>
        <span><strong>Private local preview.</strong> This is a fictional trust-center mockup. It does not publish information to the internet or represent a certification.</span>
      </div>
      <section className="trust-hero">
        <div className="trust-hero-copy">
          <div className="trust-kicker"><span className="live-dot" />TRUST CENTER PREVIEW</div>
          <h2>Make trust<br /><em>easy to see.</em></h2>
          <p>
            A polished home for the security story behind {settings.companyName}.
            Review the illustrative framework summary and workspace profile.
          </p>
          <div className="trust-hero-buttons">
            <button className="button button-light" onClick={copyPreview} type="button">
              <Icon name="external" size={15} />{copied ? "Preview address copied" : "Copy preview address"}
            </button>
            <span className="trust-address">{previewAddress}</span>
          </div>
        </div>
        <div className="trust-preview-window">
          <div className="preview-browser">
            <span /><span /><span />
            <div className="preview-address">trust.{settings.trustCenterSlug}.demo</div>
            <Icon name="lock" size={13} />
          </div>
          <div className="preview-body">
            <div className="preview-brand">
              <span className="preview-brand-mark">n</span>
              <strong>{settings.companyName}</strong>
              <span>Security</span>
            </div>
            <div className="preview-copy">
              <span>SECURITY &amp; TRUST</span>
              <h3>Trust, built<br />into every detail.</h3>
              <p>A fictional preview of security practices and framework readiness.</p>
            </div>
            <div className="preview-badges">
              <span><Icon name="shield" size={14} />SOC 2</span>
              <span><Icon name="shield" size={14} />ISO 27001</span>
              <span><Icon name="shield" size={14} />GDPR</span>
            </div>
            <div className="preview-art">
              <div className="preview-art-ring ring-a" />
              <div className="preview-art-ring ring-b" />
              <div className="preview-art-center"><Icon name="shield" size={27} /></div>
              <span className="preview-art-dot" />
            </div>
          </div>
        </div>
        <div className="trust-hero-note"><Icon name="spark" size={13} />Illustrative content · not externally published</div>
      </section>

      <div className="trust-layout">
        <section className="surface-card trust-settings-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">WORKSPACE PROFILE</span>
              <h2>Trust center details</h2>
            </div>
            <span className="settings-badge"><Icon name="lock" size={13} />Local demo</span>
          </div>
          <form className="settings-form" onSubmit={saveSettings}>
            <label className="form-field">
              <span>Company name</span>
              <input defaultValue={settings.companyName} maxLength={120} name="companyName" required />
            </label>
            <label className="form-field">
              <span>Workspace name</span>
              <input defaultValue={settings.workspaceName} maxLength={120} name="workspaceName" required />
            </label>
            <label className="form-field">
              <span>Preview slug</span>
              <div className="slug-input">
                <span>trust.demo/</span>
                <input
                  defaultValue={settings.trustCenterSlug}
                  maxLength={80}
                  name="trustCenterSlug"
                  pattern="[a-z0-9\-]+"
                  required
                />
              </div>
              <small>Lowercase letters, numbers, and hyphens only.</small>
            </label>
            <div className="form-divider" />
            <div className="target-heading">
              <div><strong>Illustrative framework targets</strong><small>Displayed only in this demo workspace.</small></div>
              <Icon name="clock" size={16} />
            </div>
            <div className="target-grid">
              <label className="form-field">
                <span>SOC 2</span>
                <input defaultValue={settings.frameworkTargets["SOC 2"]} name="socTarget" required />
              </label>
              <label className="form-field">
                <span>ISO 27001</span>
                <input defaultValue={settings.frameworkTargets["ISO 27001"]} name="isoTarget" required />
              </label>
              <label className="form-field target-full">
                <span>GDPR</span>
                <input defaultValue={settings.frameworkTargets.GDPR} name="gdprTarget" required />
              </label>
            </div>
            <div className="settings-form-footer">
              <span>Changes are saved to local MongoDB.</span>
              <button className="button button-dark button-small" disabled={busy} type="submit">
                {busy ? "Saving…" : "Save profile"}
              </button>
            </div>
          </form>
        </section>

        <div className="trust-side-column">
          <section className="surface-card trust-status-card">
            <div className="card-heading">
              <div><span className="eyebrow">PREVIEW VISIBILITY</span><h2>Trust center</h2></div>
              <button
                aria-checked={settings.trustCenterEnabled}
                aria-label={settings.trustCenterEnabled ? "Turn trust center preview off" : "Turn trust center preview on"}
                className={`switch ${settings.trustCenterEnabled ? "switch-on" : ""}`}
                disabled={busy}
                onClick={() => onSave({ trustCenterEnabled: !settings.trustCenterEnabled })}
                role="switch"
                type="button"
              ><span /></button>
            </div>
            <div className="trust-status-content">
              <span className={`trust-status-icon ${settings.trustCenterEnabled ? "trust-on" : "trust-off"}`}>
                <Icon name="shield" size={21} />
              </span>
              <div>
                <strong>{settings.trustCenterEnabled ? "Preview is on" : "Preview is paused"}</strong>
                <p>{settings.trustCenterEnabled ? "Visible in this local demo only." : "Turn on to show the preview card above."}</p>
              </div>
            </div>
            <div className="status-note"><Icon name="lock" size={13} />This switch does not publish any content.</div>
          </section>

          <section className="surface-card trust-framework-card">
            <div className="card-heading">
              <div><span className="eyebrow">FRAMEWORK SNAPSHOT</span><h2>Program overview</h2></div>
              <span className="illustrative-tag">Illustrative</span>
            </div>
            <div className="trust-framework-list">
              {readiness.map((framework) => (
                <div className="trust-framework-row" key={framework.key}>
                  <span className={`framework-mini-icon mini-${framework.tint}`}><Icon name="shield" size={14} /></span>
                  <div className="trust-framework-copy"><strong>{framework.name}</strong><small>{framework.ready} of {framework.total} controls ready</small></div>
                  <div className="trust-framework-progress">
                    <span><i style={{ width: `${framework.percent}%` }} /></span>
                    <b>{framework.percent}%</b>
                  </div>
                </div>
              ))}
            </div>
            <p className="trust-framework-foot">Readiness is derived from fictional control statuses; it is not an audit result.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
