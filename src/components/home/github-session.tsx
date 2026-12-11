"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { ApiRequestError, disconnectGithub, fetchGithubStatus, type GithubStatus } from "@/lib/scan-client";
import { GithubMark } from "./github-mark";

const SCAN_RETURN_TO = "/scan";
const CONNECT_LINK = `/api/auth/github/start?returnTo=${encodeURIComponent(SCAN_RETURN_TO)}`;

const messages: Record<string, string> = {
  connected: "GitHub connected. Choose the repository you want to scan.",
  cancelled: "GitHub connection was cancelled.",
  installed: "GitHub installation confirmed. Choose a repository below.",
  installation_updated: "GitHub installation updated.",
  installation_not_verified: "GitHub could not confirm this installation for your account.",
  install_requested: "An organization owner needs to approve this installation on GitHub.",
  not_configured: "GitHub connection is unavailable on this deployment. You can scan public repositories below.",
  connect_first: "Connect GitHub to choose repositories.",
  authorization_expired: "Your authorization expired. Connect GitHub again.",
  error: "GitHub authorization could not be completed. Try connecting again.",
};

const Context = createContext<{
  status: GithubStatus | null;
  notice: string | null;
  disconnect: () => Promise<void>;
} | null>(null);

export function GithubSession({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<GithubStatus | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const url = new URL(window.location.href);
    const outcome = url.searchParams.get("github");
    if (outcome && url.pathname === SCAN_RETURN_TO) {
      const outcomeMessage = messages[outcome] ?? messages.error;
      window.history.replaceState(null, "", SCAN_RETURN_TO);
      window.queueMicrotask(() => { if (!cancelled) setNotice(outcomeMessage); });
    } else if (outcome || url.searchParams.get("view") === "repositories") {
      window.location.replace(outcome ? `${SCAN_RETURN_TO}?github=${encodeURIComponent(outcome)}` : SCAN_RETURN_TO);
      return;
    }
    void fetchGithubStatus(undefined, SCAN_RETURN_TO)
      .then((result) => { if (!cancelled) setStatus(result); })
      .catch(() => {
        if (!cancelled) setNotice("Could not check your GitHub connection. You can retry or scan a public repository.");
      });
    return () => { cancelled = true; };
  }, []);

  const disconnect = useCallback(async () => {
    try {
      const result = await disconnectGithub();
      setStatus((previous) => previous ? { ...previous, connected: false, user: undefined } : null);
      setNotice(result.revokedAtGitHub === false ? "Disconnected here. Review GitHub’s app settings to finish revoking access." : "GitHub disconnected.");
    } catch (error) {
      setNotice(error instanceof ApiRequestError ? error.message : "GitHub could not be disconnected. Try again.");
    }
  }, []);

  return <Context.Provider value={{ status, notice, disconnect }}>{children}</Context.Provider>;
}

export function useHomeGithub() {
  return useContext(Context);
}

export function GithubConnect({ compact = false }: { compact?: boolean }) {
  const status = useHomeGithub()?.status;
  const connected = status?.connected;
  return (
    <a
      className={`release-github-button${compact ? " release-github-compact" : ""}`}
      href={connected || status?.configured === false ? SCAN_RETURN_TO : CONNECT_LINK}
    >
      <GithubMark size={compact ? 18 : 21} />
      {connected ? "Open Scan" : "Connect GitHub"}
      {connected && <ArrowUpRight aria-hidden size={15} />}
    </a>
  );
}
