import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Brackets, Check, ClipboardCheck, FileSearch, GitBranch, Play, ShieldCheck, Terminal } from "lucide-react";
import { ProductPreview, type PreviewScene } from "@/components/home/product-preview";
import { GithubMark } from "@/components/home/github-mark";
import { PreviewMotion, ProductTour } from "./preview-motion";
import "../home.css";
import "./preview.css";

export const metadata: Metadata = {title:"VibeShield AI | Homepage preview", robots:{ index:false, follow:false }};
const cards: {title:string; text:string; scene:PreviewScene; href:string; action:string}[] = [
  {title:"Find what needs attention", text:"Scan a GitHub repository for exposed secrets, risky code patterns, and known dependency vulnerabilities. Every report is tied to the commit we checked.",scene:"scan",href:"/scan",action:"Scan a repository"},
  {title:"See exactly what would change",text:"Review a proposed patch for a supported finding. Approve the exact diff for a rescan, then decide whether to open a pull request.",scene:"fix",href:"/product#fixes",action:"Explore fix review"},
  {title:"Know what to test next",text:"Open a completed scan you started and describe a feature. VibeShield can use AI to select and order practical tests for you to run.",scene:"plan",href:"/launch-tools?tool=checklist",action:"Explore Launch Tools"},
  {title:"Keep the release checks in view",text:"Run smoke checks against a deployed page and inspect the results GitHub CI published for the commit you scanned.",scene:"test",href:"/testing",action:"Open Testing"},
  {title:"One report for the whole release",text:"Reopen a report, review scanner coverage, and use the same GitHub commit across Testing and Launch Tools.",scene:"scan",href:"/reports",action:"Browse reports"},
];
const evidence = [
  [FileSearch,"Scanner coverage","See which scanners finished and which files or dependencies they could check."],
  [GitBranch,"The checked commit","Find the commit SHA behind your scan and use it to match the report to your release."],
  [ShieldCheck,"A finding with evidence","See the affected file, severity, and the redacted evidence behind a finding."],
  [Brackets,"The proposed diff","Inspect the lines an AI-assisted fix would update before approving verification."],
  [ClipboardCheck,"A practical test plan","Turn a feature description into ordered checks you can run and track."],
  [Terminal,"GitHub CI results","View the checks that GitHub published for the scanned commit."],
  [Check,"Browser smoke checks","Check a deployed page for an HTTPS response, HTML, timing, and visible headers."],
] as const;
const faq = [
 ["What does VibeShield check?", "It scans a GitHub commit for exposed secrets, risky code patterns, and known dependency vulnerabilities. Each report shows scanner coverage."],
 ["Can I scan a public repository?", "Yes. Paste its GitHub URL on the Scan page to get started."],
 ["Can I scan a private repository?", "Connect GitHub and authorize the VibeShield GitHub App to access the repository."],
 ["Does VibeShield change my code automatically?", "You review an AI-assisted patch and approve the exact change for verification. Opening a pull request is a separate action."],
 ["How do I generate an AI checklist?", "Open a completed report you started, describe the feature you want to test, and choose Generate AI checklist."],
 ["What website tests can I run?", "Select checks for HTTPS, HTML, browser-visible security headers, or response time."],
 ["Can I see my CI results?", "Yes. Repository CI shows the check results GitHub published for the scanned commit."],
 ["Where can I find a previous scan?", "Open Reports in the browser that started the scan, or open a saved report link."],
];
const footer = [
  ["Product", [["Overview","/product"],["How it works","/how-it-works"],["Sample report","/demo-report"]]],
  ["Workspace", [["Scan","/scan"],["Reports","/reports"],["Testing","/testing"],["Launch Tools","/launch-tools"]]],
  ["VibeShield", [["About","/about"],["GitHub repository","https://github.com/samarth-khera/VibeShieldAi"]]],
] as const;

function Feature({number}: {number:number}) {
  const {title,text,scene,href,action}=cards[number];
  return <div className="butter-feature-inner" data-reveal>
    <div className="butter-copy"><h3>{title}</h3><p>{text}</p><Link href={href} className="butter-outline">{action}</Link></div>
    <div className="butter-illustration"><ProductPreview scene={scene}/></div>
  </div>;
}
export default function ButterPreview() {
  return <PreviewMotion>
    <header className="butter-hero">
      <nav className="butter-wrap butter-nav" aria-label="Primary">
        <Link className="butter-logo" href="/"><ShieldCheck size={23} /> VibeShield</Link>
        <div><a href="#features">Features</a><Link href="/how-it-works">How it works</Link><Link href="/testing">Testing</Link><Link href="/launch-tools">Launch Tools</Link></div>
        <div><Link href="/demo-report">Sample report</Link><Link className="butter-nav-cta" href="/scan">Start a scan</Link></div>
      </nav>
      <div className="butter-wrap butter-intro">
        <h1>Find what’s broken.<br/>Ship with confidence.</h1>
        <p>Scan your GitHub repository, review fixes with evidence, and plan the tests you need before deploying.</p>
        <div className="butter-actions"><Link className="butter-button butter-ink" href="/api/auth/github/start?returnTo=%2Fscan"><GithubMark size={20}/> Connect GitHub</Link><Link className="butter-button butter-white" href="/scan">Scan a public repo</Link></div>
      </div>
      <ProductTour/>
    </header>
    <div className="butter-marquee" aria-label="Tools used by VibeShield"><div>{[0,1].map(i=><div key={i} aria-hidden={i===1}><span>GitHub</span><span>Gitleaks</span><span>Semgrep</span><span>OSV-Scanner</span><span>GitHub Actions</span></div>)}</div></div>
    <section className="butter-wrap butter-statement" data-reveal><p><strong>Your code checks, findings, and release tests in one place.</strong> See what needs attention, review the exact fix, and know <mark>what to test</mark> before you deploy.</p></section>
    <div id="features" className="butter-wrap butter-features">
      <section className="butter-feature butter-scan"><h2>Scan.</h2><Feature number={0}/></section>
      <section className="butter-feature butter-review"><h2>Review.</h2><Feature number={1}/><Feature number={2}/></section>
      <section className="butter-feature butter-test"><h2>Test.</h2><Feature number={3}/></section>
      <section className="butter-feature butter-ship"><h2>Ship.</h2><Feature number={4}/></section>
    </div>
    <section className="butter-wrap butter-evidence">
      <h2 data-reveal>See what backs up a release</h2>
      <div className="butter-wall">{evidence.map(([Icon,title,body])=><article key={title} data-reveal><Icon size={25}/><h3>{title}</h3><p>{body}</p></article>)}</div>
      <Link className="butter-outline" href="/demo-report">Open a sample report</Link>
    </section>
    <section className="butter-wrap butter-community">
      <div className="butter-orbit" data-orbit aria-hidden="true">{Array.from("VIBESHIELD").map((l,i)=><span key={i} style={{"--angle":`${i*36}deg`} as React.CSSProperties}>{l}</span>)}</div>
      <Link className="butter-orbit-play" href="/how-it-works" aria-label="See how VibeShield works"><Play size={43}/></Link>
      <p className="butter-statement" data-reveal><strong>Built for developers who want to know what they’re shipping.</strong> Start with a commit, follow the findings, and carry the evidence through to release.</p>
      <Link className="butter-outline" href="/how-it-works">Explore the workflow</Link>
    </section>
    <section className="butter-wrap butter-faq" id="faq">
      <h2 data-reveal>What.<br/>The.<br/>FAQ?</h2>
      {faq.map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}
    </section>
    <footer className="butter-footer">
      <div className="butter-wrap">
        <section className="butter-footer-card" aria-labelledby="butter-footer-title">
          <div>
            <h2 id="butter-footer-title">Check your next release.</h2>
            <p>Paste a public GitHub URL or connect GitHub to choose a repository.</p>
          </div>
          <Link href="/scan" className="butter-button butter-ink butter-footer-action">
            <GithubMark size={20}/> Open Scan <ArrowUpRight size={17} aria-hidden/>
          </Link>
        </section>
        <nav className="butter-footer-grid" aria-label="Footer">
          <Link href="/" className="butter-logo"><ShieldCheck size={23}/> VibeShield</Link>
          {footer.map(([title,links])=><div key={title}><h2>{title}</h2>{links.map(([label,href])=><Link key={href} href={href}>{label}{href.startsWith("https")&&<ArrowUpRight size={12}/>}</Link>)}</div>)}
        </nav>
      </div>
    </footer>
  </PreviewMotion>;
}
