import { notFound } from "next/navigation";
import Link from "next/link";
import { calculateFrameworkReadiness, type Control, type WorkspaceSettings } from "@/lib/domain";
import { getSettings, listRecords } from "@/lib/services";
import { Icon } from "@/components/Icon";

export const instant = false;

export default async function TrustCenterPreview({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const settings = (await getSettings()) as unknown as WorkspaceSettings;
  if (!settings.trustCenterEnabled || settings.trustCenterSlug !== slug) notFound();

  const controls = (await listRecords("controls")) as unknown as Control[];
  const frameworks = calculateFrameworkReadiness(
    controls,
    settings.frameworkTargets,
  );

  return (
    <main className="public-trust-page">
      <header className="public-trust-nav">
        <Link className="public-trust-brand" href="/">
          <span className="public-brand-mark">n</span>
          <strong>{settings.companyName}</strong>
          <span>Security &amp; trust</span>
        </Link>
        <span className="public-demo-badge"><span />LOCAL DEMO PREVIEW</span>
      </header>
      <section className="public-trust-hero">
        <div className="public-trust-hero-copy">
          <span className="public-eyebrow"><Icon name="shield" size={14} />SECURITY &amp; TRUST</span>
          <h1>Trust is built<br /><em>in the details.</em></h1>
          <p>
            Explore an illustrative overview of how {settings.companyName} thinks
            about security, privacy, and responsible operations.
          </p>
          <a className="public-scroll-link" href="#frameworks">Explore the overview <span>↓</span></a>
        </div>
        <div className="public-trust-art" aria-hidden="true">
          <div className="public-orbit orbit-public-a" />
          <div className="public-orbit orbit-public-b" />
          <div className="public-orbit orbit-public-c" />
          <div className="public-shield"><Icon name="shield" size={48} /></div>
          <span className="public-orbit-star public-star-a">✳</span>
          <span className="public-orbit-star public-star-b">✦</span>
          <span className="public-orbit-dot public-dot-a" />
          <span className="public-orbit-dot public-dot-b" />
        </div>
      </section>

      <div className="public-demo-warning">
        <Icon name="lock" size={15} />
        <span><strong>Illustrative demo only.</strong> This page shows synthetic records and does not indicate certification, compliance, or independent assurance.</span>
      </div>

      <section className="public-framework-section" id="frameworks">
        <div className="public-section-intro">
          <span className="public-eyebrow">PROGRAM OVERVIEW</span>
          <h2>Our approach to security</h2>
          <p>These example framework statuses are calculated from fictional control records in a local demo database.</p>
        </div>
        <div className="public-framework-grid">
          {frameworks.map((framework) => (
            <article className="public-framework-card" key={framework.key}>
              <span className={`public-framework-icon public-${framework.tint}`}><Icon name="shield" size={18} /></span>
              <span className="public-framework-target">Illustrative · {framework.target}</span>
              <h3>{framework.name}</h3>
              <p>{framework.description}</p>
              <div className="public-progress-row"><span><i style={{ width: `${framework.percent}%` }} /></span><strong>{framework.percent}%</strong></div>
              <div className="public-framework-foot">{framework.ready} of {framework.total} controls marked ready</div>
            </article>
          ))}
        </div>
      </section>

      <section className="public-principles">
        <div><span className="public-principle-mark"><Icon name="lock" size={18} /></span><h3>Data protection</h3><p>Example safeguards are described for product exploration only.</p></div>
        <div><span className="public-principle-mark"><Icon name="users" size={18} /></span><h3>Responsible teams</h3><p>Fictional owners make security work visible and actionable.</p></div>
        <div><span className="public-principle-mark"><Icon name="activity" size={18} /></span><h3>Continuous review</h3><p>Illustrative workflows show how a team may track its program.</p></div>
      </section>

      <footer className="public-trust-footer">
        <div className="public-trust-brand"><span className="public-brand-mark">n</span><strong>{settings.companyName}</strong></div>
        <span>Private local reference preview · No real assurance or certification is represented.</span>
        <Link href="/">Return to workspace <Icon name="arrow" size={14} /></Link>
      </footer>
    </main>
  );
}
