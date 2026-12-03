'use client';

import { useState, type ReactNode } from 'react';

type AccountDashboardProps = {
  mode: 'authenticated' | 'testdrive';
  address?: string | null;
  onExit: () => void;
};

const demoAddress = '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
const sections = [
  ['overview', 'Dashboard'],
  ['settings', 'Settings'],
  ['additions', 'Subscriptions & integrations'],
  ['passport', 'Human Passport'],
  ['agents', 'OpenClawd agents'],
  ['access', 'App access'],
  ['family', 'Family & dependants'],
] as const;

type Section = (typeof sections)[number][0];

function Source({ kind, children }: { kind: 'REAL' | 'MOCK' | 'PARTIAL'; children?: ReactNode }) {
  return <span className={`account-source account-source-${kind.toLowerCase()}`} title={kind === 'REAL' ? 'Read from the current WaaP session' : kind === 'MOCK' ? 'Demonstration data; not connected to a live service' : 'A mix of live session data and demonstration content'}>{kind}{children ? ` · ${children}` : ''}</span>;
}

export default function AccountDashboard({ mode, address, onExit }: AccountDashboardProps) {
  const [section, setSection] = useState<Section>('overview');
  const demo = mode === 'testdrive';
  const wallet = demo ? demoAddress : address;
  const shortAddress = wallet ? `${wallet.slice(0, 8)}…${wallet.slice(-6)}` : 'Not returned by WaaP';
  const title = sections.find(([key]) => key === section)?.[1] ?? 'Dashboard';

  return (
    <div className="account-dashboard">
      <div className="account-dashboard-top">
        <div>
          <p className="account-dashboard-kicker">{demo ? 'TESTDRIVE SESSION' : 'PLASMMER ACCOUNT'}</p>
          <h2>{title}</h2>
          <p>{demo ? 'You are exploring a simulated account. No wallet or WaaP session is connected.' : 'Your WaaP session is active. Sections marked MOCK are previews, not live account features.'}</p>
        </div>
        <div className="account-dashboard-top-actions">
          <Source kind={demo ? 'MOCK' : 'REAL'}>{demo ? 'simulated session' : 'WaaP session'}</Source>
          <button type="button" className="account-exit" onClick={onExit}>{demo ? 'Exit testdrive' : 'Log out'}</button>
        </div>
      </div>

      <nav className="account-dashboard-nav" aria-label="Account sections">
        {sections.map(([key, label]) => <button key={key} type="button" className={section === key ? 'active' : ''} onClick={() => setSection(key)}>{label}</button>)}
      </nav>

      {section === 'overview' && <>
        <section className="account-panel">
          <div className="account-panel-heading"><h3>Identity</h3><Source kind={demo ? 'MOCK' : 'PARTIAL'} /></div>
          <div className="account-data-row"><span>Display name</span><strong>{demo ? 'Demo Explorer' : 'Not provided by current identity adapter'}</strong><Source kind={demo ? 'MOCK' : 'PARTIAL'} /></div>
          <div className="account-data-row"><span>Bluesky handle</span><strong>{demo ? '@explorer.example' : 'Not connected'}</strong><Source kind="MOCK">profile integration pending</Source></div>
          <div className="account-data-row"><span>Ethereum wallet</span><strong><code>{shortAddress}</code></strong><Source kind={demo ? 'MOCK' : wallet ? 'REAL' : 'PARTIAL'} /></div>
          <div className="account-data-row"><span>Authentication</span><strong>{demo ? 'Simulated only' : 'WaaP authenticated'}</strong><Source kind={demo ? 'MOCK' : 'REAL'} /></div>
        </section>
        <section className="account-panel">
          <div className="account-panel-heading"><h3>Account at a glance</h3><Source kind="MOCK">illustrative content</Source></div>
          <div className="account-card-grid">
            <article><span>Subscriptions</span><strong>2 examples</strong><small>Not linked to billing</small></article>
            <article><span>Integrations</span><strong>3 examples</strong><small>Not connected</small></article>
            <article><span>Human Passport</span><strong>Preview</strong><small>No attestation lookup</small></article>
          </div>
        </section>
      </>}

      {section === 'settings' && <section className="account-panel">
        <div className="account-panel-heading"><h3>Account settings</h3><Source kind="MOCK">not persisted</Source></div>
        <div className="account-data-row"><span>Wallet provider</span><strong>WaaP</strong><Source kind={demo ? 'MOCK' : 'REAL'} /></div>
        <div className="account-data-row"><span>Network</span><strong>Ethereum Mainnet</strong><Source kind="MOCK">example preference</Source></div>
        <div className="account-data-row"><span>Profile visibility</span><strong>Private</strong><Source kind="MOCK">example preference</Source></div>
        <div className="account-data-row"><span>Language</span><strong>English</strong><Source kind="MOCK">example preference</Source></div>
        <div className="account-data-row"><span>Two-factor authentication</span><strong>Not verified here</strong><Source kind="MOCK" /></div>
        <p className="account-disclaimer">These controls are presentation-only. Changing them does not update your account.</p>
      </section>}

      {section === 'additions' && <section className="account-panel">
        <div className="account-panel-heading"><h3>Subscriptions</h3><Source kind="MOCK" /></div>
        {['Floflis Pro · Active (example)', 'Plasmmer Network · Renewal example: 2026-03-01', 'Shatty Days · Expired (example)'].map(x => <div className="account-data-row" key={x}><strong>{x}</strong><Source kind="MOCK" /></div>)}
        <div className="account-panel-heading"><h3>DAO integrations</h3><Source kind="MOCK" /></div>
        <div className="account-data-row"><span>Connected integrations</span><strong>3 examples</strong><Source kind="MOCK" /></div>
        <div className="account-data-row"><span>Wallet networks</span><strong>Ethereum, Base, Arbitrum</strong><Source kind="MOCK" /></div>
      </section>}

      {section === 'passport' && <section className="account-panel">
        <div className="account-panel-heading"><h3>Human Passport</h3><Source kind="MOCK">integration not implemented</Source></div>
        <p>This is the February 2026 concept preview. No Human Passport API or attestation is queried, and none of these values represent a real verification.</p>
        {['Human score · 93 / 100 (example)', 'Verified uniqueness · example only', 'Sybil risk · Low (example)', 'Issuing authority · human.tech (illustrative)'].map(x => <div className="account-data-row" key={x}><strong>{x}</strong><Source kind="MOCK" /></div>)}
      </section>}

      {section === 'agents' && <section className="account-panel">
        <div className="account-panel-heading"><h3>OpenClawd AI agents</h3><Source kind="MOCK">catalog preview only</Source></div>
        {[['OpenClawd Sentinel', 'Identity guardian', 'openclawd://sentinel-v3', 'Example status: Online'], ['OpenClawd Treasury Witch', 'DAO budget and grant reviewer', 'openclawd://treasury-v1', 'Example status: Monitoring'], ['OpenClawd Moderation Relay', 'Safety triage + community escalations', 'openclawd://relay-v2', 'Example status: Idle']].map(([name, role, model, status]) => <article className="account-agent" key={name}><div><strong>{name}</strong><p>{role}</p><code>{model}</code></div><Source kind="MOCK">{status}</Source></article>)}
      </section>}

      {section === 'access' && <section className="account-panel">
        <div className="account-panel-heading"><h3>App access request</h3><Source kind="MOCK">consent flow preview</Source></div>
        <div className="account-data-row"><span>Requesting app</span><strong>OpenClawd Questboard</strong></div>
        <div className="account-data-row"><span>Developer</span><strong>Plasmmer Labs DAO</strong></div>
        <div className="account-data-row"><span>Requested scopes</span><strong>name · email · avatar</strong></div>
        <p className="account-disclaimer">No app has requested access. Allow and Deny are not wired to an authorization service; this preview grants no permissions.</p>
        <div className="account-inline-actions"><button type="button" disabled>Deny · preview</button><button type="button" disabled>Allow access · preview</button></div>
      </section>}

      {section === 'family' && <section className="account-panel">
        <div className="account-panel-heading"><h3>Family & dependants</h3><Source kind="MOCK">design preview only</Source></div>
        <p>Historical concept for guardian-managed accounts. No real family relationships, age attestations, wallets, or safeguards are stored or enforced.</p>
        {[['Lia M.', 'Daughter · age band 13-15 · sample profile'], ['Noah M.', 'Stepchild · age band 16-17 · sample profile']].map(([name, detail]) => <div className="account-data-row" key={name}><strong>{name}</strong><span>{detail}</span><Source kind="MOCK" /></div>)}
        <p className="account-disclaimer">Create, save, and consent actions from the original mock are intentionally disabled until a secure backend and legal safeguards exist.</p>
      </section>}

      <footer className="account-dashboard-footer"><span><Source kind={demo ? 'MOCK' : 'REAL'} /> {demo ? 'Entire session is fictional.' : 'Only the WaaP authentication state and returned wallet address are live in this build.'}</span><button type="button" onClick={() => setSection('overview')}>Back to dashboard ↑</button></footer>
    </div>
  );
}
