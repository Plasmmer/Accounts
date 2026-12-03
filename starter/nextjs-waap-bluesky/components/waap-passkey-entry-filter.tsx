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
    const hidePasskeyEntry = (root: ParentNode) => {
      const candidates = root.querySelectorAll<HTMLElement>('button, [role="button"]');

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

    hidePasskeyEntry(document);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            if (node.matches('button, [role="button"]')) {
              hidePasskeyEntry(node.parentElement || document);
            } else {
              hidePasskeyEntry(node);
            }
          }
        });
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return null;
}
