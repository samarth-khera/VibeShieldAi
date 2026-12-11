"use client";

import { useEffect, useId, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { GithubDirectory, GithubRepositoryPage } from "@/lib/github-directory";
import { fetchGithubDirectory, fetchGithubRepositories, type GithubStatus } from "@/lib/scan-client";
import { GithubMark } from "./github-mark";

export function RepositoryPicker({
  status,
  disabled,
  onSelect,
}: {
  status: GithubStatus;
  disabled: boolean;
  onSelect: (url: string) => void;
}) {
  const id = useId();
  const [directory, setDirectory] = useState<GithubDirectory | null>(null);
  const [installation, setInstallation] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<{ installation: number; page: number; data: GithubRepositoryPage } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetchGithubDirectory().then((data) => {
      if (!active) return;
      setDirectory(data);
      setInstallation(data.installations[0]?.id ?? null);
    }).catch((error: unknown) => {
      if (active) setProblem(error instanceof Error ? error.message : "Could not load GitHub installations.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (installation === null) return;
    let active = true;
    void fetchGithubRepositories(installation, page).then((data) => {
      if (active) setResult({ installation, page, data });
    }).catch((error: unknown) => {
      if (active) setProblem(error instanceof Error ? error.message : "Could not load repositories.");
    });
    return () => { active = false; };
  }, [installation, page]);

  const data = result?.installation === installation && result?.page === page ? result.data : null;

  function selectPage(nextPage: number) {
    setProblem(null);
    setPage(nextPage);
  }

  return (
    <div className="release-picker">
      <div className="release-picker-account">
        <GithubMark size={18} /> Connected as <strong>{status.user?.login}</strong>
      </div>
      <a className="release-inline-link" href={status.links.install}>
        Manage repository access on GitHub <ArrowUpRight size={14} aria-hidden />
      </a>

      {problem ? (
        <p role="alert">{problem} <a className="release-inline-link" href={status.links.connect}>Reconnect GitHub</a></p>
      ) : !directory || (installation !== null && !data) ? (
        <p role="status">Loading authorized repositories…</p>
      ) : installation === null ? (
        <p>Choose <strong>Only select repositories</strong> on GitHub to make a repository available here.</p>
      ) : data && data.repositories.length === 0 ? (
        <p>GitHub returned no repositories for this installation. Use the access link to review the selection.</p>
      ) : null}

      {directory && directory.installations.length > 1 && (
        <label className="release-picker-field" htmlFor={`${id}-installation`}>
          GitHub account or organization
          <select
            disabled={disabled}
            id={`${id}-installation`}
            value={installation ?? ""}
            onChange={(e) => {
              setInstallation(Number(e.target.value));
              selectPage(1);
            }}
          >
            {directory.installations.map((item) => <option key={item.id} value={item.id}>{item.account}</option>)}
          </select>
        </label>
      )}

      {data && data.repositories.length > 0 && (
        <label className="release-picker-field" htmlFor={`${id}-repo`}>
          Use a connected repository
          <span className="release-select-shell">
            <select
              key={`${installation}:${page}`}
              disabled={disabled}
              id={`${id}-repo`}
              defaultValue=""
              onChange={(e) => {
                const repository = data.repositories.find((repo) => String(repo.id) === e.target.value);
                if (repository) onSelect(`https://github.com/${repository.fullName}`);
              }}
            >
              <option value="" disabled>Choose a repository</option>
              {data.repositories.map((repo) => (
                <option key={repo.id} value={repo.id}>{repo.fullName}{repo.private ? " (private)" : ""}</option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden />
          </span>
        </label>
      )}
      {(page > 1 || data?.nextPage) && (
        <div className="release-picker-pages">
          <button type="button" disabled={disabled || page === 1} onClick={() => selectPage(page - 1)}>Previous</button>
          <span>Page {page}</span>
          <button
            type="button"
            disabled={disabled || !data?.nextPage}
            onClick={() => { if (data?.nextPage) selectPage(data.nextPage); }}
          >Next</button>
        </div>
      )}
    </div>
  );
}
