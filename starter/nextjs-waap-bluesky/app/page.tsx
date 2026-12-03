'use client';

import { useState } from 'react';
import { useWaaP } from '../components/waap.context';

export default function Home() {
  const { isConnected, address, connect, logout, refreshBootstrap, status, error, bootstrap } = useWaaP();
  const [isTestdrive, setIsTestdrive] = useState(false);
  const isConnecting = status === 'connecting';
  const statusLabel = status === 'authenticated'
    ? 'Authenticated · wallet pending'
    : status;

  return (
    <div className="accounts-shell">
      <header className="accounts-header">
        <a className="accounts-brand" href="#" aria-label="Plasmmer Accounts home">
          <span className="accounts-brand-mark" aria-hidden="true">P</span>
          <span>Plasmmer <span style={{ fontWeight: 480 }}>Accounts</span></span>
        </a>
        <span className="accounts-header-note">One identity for the Plasmmer ecosystem</span>
      </header>

      <main className="accounts-main">
        <section className="accounts-card" aria-labelledby="accounts-title">
          <p className="accounts-eyebrow">Your digital identity</p>
          <h1 id="accounts-title">Welcome to Plasmmer</h1>
          <p className="accounts-intro">
            Connect your account securely with WaaP. Use Google or Bluesky to continue.
            WaaP manages whether this is your first visit or a returning session.
          </p>

          <div className="accounts-auth-actions">
            <button className="accounts-primary" onClick={connect} disabled={isConnecting}>
              {isConnecting ? 'Connecting…' : 'Log in'}
            </button>
            <a
              className="accounts-signup"
              href="https://waap.xyz/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Sign up <span aria-hidden="true">↗</span>
            </a>
            <button
              className="accounts-testdrive"
              type="button"
              onClick={() => setIsTestdrive((active) => !active)}
              aria-pressed={isTestdrive}
            >
              {isTestdrive ? 'Exit testdrive' : 'Testdrive login'}
              <span aria-hidden="true">⌁</span>
            </button>
          </div>
          <p className="accounts-provider-note">Google · Bluesky · Passkey · secured by WaaP</p>

          <div className="accounts-divider" />

          {isTestdrive ? (
            <section className="accounts-testdrive-panel" aria-label="Testdrive account preview">
              <div className="accounts-demo-heading">
                <div>
                  <strong>Welcome back, explorer!</strong>
                  <span>Testdrive preview · no wallet connected</span>
                </div>
                <span className="accounts-demo-badge">DEMO</span>
              </div>
              <div className="accounts-demo-wallet">
                <span className="accounts-demo-label">Ethereum address</span>
                <code>0x71C7656EC7ab88b098defB751B7401B5f6d8976F</code>
                <span className="accounts-demo-hint">Sample address for preview only</span>
              </div>
              <div className="accounts-demo-settings">
                <strong>Account settings</strong>
                <div><span>Wallet provider</span><b>WaaP</b></div>
                <div><span>Network</span><b>Ethereum Mainnet</b></div>
                <div><span>Profile visibility</span><b>Private</b></div>
                <div><span>Language</span><b>English</b></div>
              </div>
              <p className="accounts-demo-footnote">This is sample data. Testdrive does not authenticate, connect a wallet, or change your account.</p>
            </section>
          ) : null}

          {!isTestdrive ? <>
          <div className="accounts-status">
            <span>Account status</span>
            <strong>{statusLabel}</strong>
          </div>

          {error ? <p className="accounts-error" role="alert">{error}</p> : null}

          {isConnected && address ? (
            <div className="accounts-connected" aria-live="polite">
              <strong>Wallet connected</strong>
              <br />
              <code>{address}</code>
              {bootstrap?.metadata ? (
                <span> · {bootstrap.metadata.addressStatus === 'new' ? 'New local record' : 'Local record restored'}</span>
              ) : null}
            </div>
          ) : status === 'authenticated' ? (
            <div className="accounts-connected" aria-live="polite">
              <strong>WaaP authentication completed.</strong>
              <br />
              The wallet address has not yet been returned in a valid EVM format. Your social login is not being marked as failed.
            </div>
          ) : (
            <p className="accounts-disconnected" aria-live="polite">
              No wallet is currently connected.
            </p>
          )}

          <div className="accounts-actions">
            <button className="accounts-secondary" onClick={refreshBootstrap} disabled={isConnecting}>
              Refresh wallet
            </button>
            <button className="accounts-secondary" onClick={logout} disabled={!isConnected || isConnecting}>
              Disconnect
            </button>
          </div>

          </> : null}

          <p className="accounts-local-note">
            {isTestdrive
              ? 'You are exploring a simulated account. No wallet or WaaP session is connected.'
              : 'Your Plasmmer account record is currently stored in this browser. It is not yet a cloud-synced profile.'}
          </p>
        </section>
      </main>

      <footer className="accounts-footer">
        Plasmmer Accounts · Your identity, your connections.
      </footer>
    </div>
  );
}
