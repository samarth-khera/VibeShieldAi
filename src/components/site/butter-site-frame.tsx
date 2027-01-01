import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import "./butter-site.css";

const pages = [
  ["/product","Product"],["/how-it-works","How it works"],["/scan","Scan"],
  ["/testing","Testing"],["/reports","Reports"],["/launch-tools","Launch Tools"],
] as const;

export function ButterSiteFrame({route,children}:{route:string;children:React.ReactNode}) {
  return <div className="butter-site" data-route={route}>
    <header className="bb-header">
      <nav className="bb-width bb-nav" aria-label="Primary">
        <Link className="bb-brand" href="/butter-preview"><ShieldCheck size={22} aria-hidden/>VibeShield</Link>
        <ul>{pages.map(([href,label])=><li key={href}><Link href={href} aria-current={route===href?"page":undefined}>{label}</Link></li>)}</ul>
        <Link className="bb-pill bb-dark" href="/demo-report">Sample report <ArrowRight size={16} aria-hidden/></Link>
      </nav>
    </header>
    {children}
    <footer className="bb-footer">
      <div className="bb-width">
        <strong>Ready to check your next release?</strong>
        <Link href="/scan" className="bb-footer-cta">Scan a repository <ArrowRight size={25} aria-hidden/></Link>
        <nav aria-label="Footer">
          <Link className="bb-brand" href="/butter-preview"><ShieldCheck size={22} aria-hidden/>VibeShield</Link>
          <div><Link href="/product">Product</Link><Link href="/how-it-works">How it works</Link><Link href="/about">About</Link></div>
          <div><Link href="/scan">Scan</Link><Link href="/testing">Testing</Link><Link href="/reports">Reports</Link></div>
          <div><Link href="/launch-tools">Launch Tools</Link><Link href="/demo-report">Sample report</Link></div>
        </nav>
      </div>
    </footer>
  </div>;
}
