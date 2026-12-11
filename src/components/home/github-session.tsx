"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { ApiRequestError, disconnectGithub, fetchGithubStatus, type GithubStatus } from "@/lib/scan-client";
import { GithubMark } from "./github-mark";

const HOME_RETURN_TO = "/?view=repositories";
const CONNECT_LINK = `/api/auth/github/start?returnTo=${encodeURIComponent(HOME_RETURN_TO)}`;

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
    const returning = url.searchParams.get("view") === "repositories" || Boolean(outcome);
    if (returning) {
      const outcomeMessage = outcome ? messages[outcome] ?? messages.error : null;
      window.history.replaceState(null, "", "/#scan");
      window.requestAnimationFrame(() => document.getElementById("scan")?.scrollIntoView({ behavior: "instant" }));
      if (outcomeMessage) window.queueMicrotask(() => { if (!cancelled) setNotice(outcomeMessage); });
    }
    void fetchGithubStatus(undefined, HOME_RETURN_TO)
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
      href={connected || status?.configured === false ? "#scan" : CONNECT_LINK}
    >
      <GithubMark size={compact ? 18 : 21} />
      {connected ? "Choose a repo" : "Connect GitHub"}
      {connected && <ArrowUpRight aria-hidden size={15} />}
    </a>
  );
}
