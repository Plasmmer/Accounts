'use client';

import { useState } from 'react';
import { useWaaP } from '../components/waap.context';
import AccountDashboard from '../components/account-dashboard';

export default function Home() {
  const { isConnected, address, connect, logout, refreshBootstrap, status, error, bootstrap } = useWaaP();
  const [isTestdrive, setIsTestdrive] = useState(false);
  const isConnecting = status === 'connecting';
  const hasAuthenticatedSession = status === 'authenticated' || isConnected;

  return (
    <div className="accounts-shell">
      <header className="accounts-header">
        <a className="accounts-brand" href="/" aria-label="Plasmmer Accounts home">
          <span className="accounts-brand-mark" aria-hidden="true">P</span>
          <span>Plasmmer <span style={{ fontWeight: 480 }}>Accounts</span></span>
        </a>
        <span className="accounts-header-note">One identity for the Plasmmer ecosystem</span>
      </header>

      <main className={isTestdrive || hasAuthenticatedSession ? "accounts-main accounts-main-dashboard" : "accounts-main"}>
        {isTestdrive ? (
          <AccountDashboard mode="testdrive" onExit={() => setIsTestdrive(false)} />
        ) : hasAuthenticatedSession ? (
          <AccountDashboard mode="authenticated" address={address} onExit={() => void logout()} />
        ) : (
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
              <a className="accounts-signup" href="https://waap.xyz/" target="_blank" rel="noopener noreferrer">
                Sign up <span aria-hidden="true">↗</span>
              </a>
              <button className="accounts-testdrive" type="button" onClick={() => setIsTestdrive(true)}>
                Testdrive login <span aria-hidden="true">⌁</span>
              </button>
            </div>
            <p className="accounts-provider-note">Google · Bluesky · Passkey · secured by WaaP</p>
            <div className="accounts-divider" />

            <div className="accounts-status">
              <span>Account status</span>
              <strong>{status === 'authenticated' ? 'Authenticated · wallet pending' : status}</strong>
            </div>
            {error ? <p className="accounts-error" role="alert">{error}</p> : null}
            {isConnected && address ? (
              <div className="accounts-connected" aria-live="polite">
                <strong>Wallet connected</strong><br /><code>{address}</code>
                {bootstrap?.metadata ? <span> · {bootstrap.metadata.addressStatus === 'new' ? 'New local record' : 'Local record restored'}</span> : null}
              </div>
            ) : (
              <p className="accounts-disconnected" aria-live="polite">No wallet is currently connected.</p>
            )}
            <div className="accounts-actions">
              <button className="accounts-secondary" onClick={refreshBootstrap} disabled={isConnecting}>Refresh wallet</button>
              <button className="accounts-secondary" onClick={logout} disabled={!isConnected || isConnecting}>Disconnect</button>
            </div>
            <p className="accounts-local-note">Your Plasmmer account record is currently stored in this browser. It is not yet a cloud-synced profile.</p>
          </section>
        )}
      </main>

      <footer className="accounts-footer">Plasmmer Accounts · Your identity, your connections.</footer>
    </div>
  );
}
