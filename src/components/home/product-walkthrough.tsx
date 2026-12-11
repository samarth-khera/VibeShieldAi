"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, CircleDot, FileCode2, GitPullRequest, KeyRound, Package, ShieldCheck } from "lucide-react";

const steps = [
  {
    label: "Scan",
    title: "See what needs attention.",
    detail: "Find exposed credentials, risky code patterns, and dependencies with known vulnerabilities in one report.",
    link: "Open sample report",
    href: "/demo-report",
  },
  {
    label: "Review a fix",
    title: "See exactly what changes.",
    detail: "Fix the finding yourself or review the proposed AI patch. VibeShield reruns the security scanners before publishing an approved fix.",
    link: "Scan a repository",
    href: "#scan",
  },
  {
    label: "Choose tests",
    title: "Check what matters to your release.",
    detail: "Select the GitHub checks you want to review for the scanned commit, from build and unit tests to staging checks configured in your CI.",
    link: "Choose a repository",
    href: "#scan",
  },
] as const;

const scannerExamples = [
  { Icon: KeyRound, name: "Secrets", result: "1 finding" },
  { Icon: FileCode2, name: "Code patterns", result: "Complete" },
  { Icon: Package, name: "Dependencies", result: "1 finding" },
];

function SampleScan() {
  return (
    <div className="release-paper">
      <div className="release-paper-heading"><ShieldCheck aria-hidden size={21} /> Security report</div>
      {scannerExamples.map(({ Icon, name, result }) => (
        <div className="release-paper-row" key={name}>
          <Icon aria-hidden size={17} />
          <span>{name}</span>
          <span className="release-paper-result">{result}</span>
        </div>
      ))}
    </div>
  );
}

function SampleFix() {
  return (
    <div className="release-paper release-paper-fix">
      <div className="release-paper-heading"><GitPullRequest aria-hidden size={21} /> Update flagged dependency</div>
      <div className="release-file-label"><FileCode2 aria-hidden size={15} /> package.json</div>
      <div className="release-diff" aria-label="Example code change">
        <code className="release-diff-remove">− &quot;shared-library&quot;: &quot;1.2.0&quot;</code>
        <code className="release-diff-add">+ &quot;shared-library&quot;: &quot;1.2.1&quot;</code>
      </div>
      <div className="release-proof">
        <span><CircleDot size={15} aria-hidden /> Before <strong>Finding reported</strong></span>
        <span><Check size={15} aria-hidden /> After <strong>Finding cleared</strong></span>
      </div>
    </div>
  );
}

function SampleChecks() {
  const [checked, setChecked] = useState(["Build", "Unit tests"]);
  return (
    <fieldset className="release-paper release-checks">
      <legend className="sr-only">Sample release checks</legend>
      <div className="release-paper-heading"><Check aria-hidden size={20} /> Release checks</div>
      {["Build", "Unit tests", "Staging smoke test", "Load test"].map((name) => (
        <label className="release-paper-row" key={name}>
          <input
            type="checkbox"
            checked={checked.includes(name)}
            onChange={(e) => setChecked(e.target.checked ? [...checked, name] : checked.filter((item) => item !== name))}
          />
          <span>{name}</span>
          <span className="release-paper-result">{checked.includes(name) ? "Selected" : "Optional"}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function ProductWalkthrough() {
  const [active, setActive] = useState(1);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const step = steps[active];

  function onTabKey(event: React.KeyboardEvent, tab: number) {
    const next = {
      ArrowLeft: (tab + steps.length - 1) % steps.length,
      ArrowRight: (tab + 1) % steps.length,
      Home: 0,
      End: steps.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section id="how-it-works" className="release-story" aria-labelledby="walkthrough-title">
      <div className="release-shell">
        <h2 id="walkthrough-title" className="release-reveal">From finding to fix.</h2>
        <div className="release-tabs" role="tablist" aria-label="Product walkthrough">
          {steps.map(({ label }, index) => (
            <button
              key={label}
              ref={(node) => { tabs.current[index] = node; }}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-controls={`${id}-panel-${index}`}
              id={`${id}-tab-${index}`}
              tabIndex={index === active ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => onTabKey(event, index)}
            >
              {label}
            </button>
          ))}
        </div>
        {steps.map(({ label }, index) => (
          <div
            key={label}
            className="release-story-panel"
            role="tabpanel"
            id={`${id}-panel-${index}`}
            aria-labelledby={`${id}-tab-${index}`}
            hidden={index !== active}
          >
            {index === active && (
              <div className="release-story-stage">
                <div className="release-story-copy">
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                  <Link href={step.href}>{step.link} <ArrowUpRight size={15} aria-hidden /></Link>
                </div>
                <div className="release-exhibit">
                  <span className="release-example-label">Example</span>
                  {index === 0 ? <SampleScan /> : index === 1 ? <SampleFix /> : <SampleChecks />}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
