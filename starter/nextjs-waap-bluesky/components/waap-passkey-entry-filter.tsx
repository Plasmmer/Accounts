'use client';

import { useEffect } from 'react';

/**
 * Temporary compatibility filter for the current WaaP modal.
 *
 * WaaP confirmed that production Passkey is currently a second factor, while
 * the visible "Sign in with a passkey" entry is misleading for users without
 * an enrolled credential. Hide only that exact entry point. Do not suppress
 * other passkey wording, which may belong to a legitimate second-factor step.
 *
 * Remove this workaround when WaaP exposes a supported configuration option
 * to hide the standalone passkey sign-in entry.
 */
export function WaaPPasskeyEntryFilter() {
  useEffect(() => {
    const hidePasskeyEntry = () => {
      const candidates = document.querySelectorAll<HTMLElement>('button, [role="button"]');

      candidates.forEach((element) => {
        const label = (element.getAttribute('aria-label') || element.textContent || '')
          .replace(/\s+/g, ' ')
          .trim()
          .toLowerCase();

        if (label === 'sign in with a passkey') {
          element.style.setProperty('display', 'none', 'important');
          element.setAttribute('aria-hidden', 'true');
          element.setAttribute('tabindex', '-1');
        }
      });
    };

    hidePasskeyEntry();

    // WaaP mounts its modal dynamically, so keep the narrow filter active
    // when the dialog appears or updates its accessible button labels.
    const observer = new MutationObserver(hidePasskeyEntry);
    observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
