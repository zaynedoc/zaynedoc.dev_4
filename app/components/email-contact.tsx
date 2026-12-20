"use client";

import { useEffect, useState } from "react";
import styles from "./email-contact.module.css";

const label = "zayne[at]zaynedoc.dev";

export function EmailContact({ className = "" }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // Only reconstruct the address when someone chooses an action.
  function getAddress() {
    return label.replace("[at]", "@");
  }

  async function copyEmail() {
    const address = getAddress();
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      window.prompt("Copy email address", address);
    }
  }

  return (
    <div className={`${styles.email} ${className}`}>
      <button
        type="button"
        className="email-link"
        title="Open email app"
        onClick={() => { window.location.href = `mailto:${getAddress()}`; }}
      >
        {label}
      </button>
      <button
        type="button"
        className={styles.copyEmail}
        aria-label="Copy email address"
        title={copied ? "Copied!" : "Copy email address"}
        onClick={copyEmail}
      >
        <svg
          aria-hidden="true"
          width="0.95em"
          height="0.95em"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {copied ? (
            <path d="m4 12 5 5L20 6" />
          ) : (
            <>
              <rect x="8" y="8" width="13" height="13" rx="2" />
              <path d="M16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2" />
            </>
          )}
        </svg>
      </button>
      <span role="status" className="sr-only">{copied && "Email address copied"}</span>
    </div>
  );
}
