"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Play, X } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ProductPreview, type PreviewScene } from "@/components/home/product-preview";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const steps: {scene:PreviewScene; name:string; href:string}[] = [
  {scene:"scan", name:"Scan",href:"/scan"},
  {scene:"fix", name:"Review",href:"/demo-report"},
  {scene:"plan", name:"Plan tests",href:"/launch-tools?tool=checklist"},
  {scene:"test", name:"Release checks",href:"/testing"},
];

export function ProductTour() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active,setActive]=useState(0);
  return <div className="butter-wrap butter-stage" id="tour">
    <div className="butter-dashboard" aria-hidden="true"><aside><strong>VibeShield</strong>{steps.map(s=><span key={s.scene}>{s.name}</span>)}</aside><div>{steps.map(s=><ProductPreview key={s.scene} scene={s.scene}/>)}</div></div>
    <button className="butter-play" type="button" onClick={()=>dialog.current?.showModal()}><Play size={32} fill="var(--butter-yellow)" /> Take a product tour</button>
    <dialog ref={dialog} aria-labelledby="butter-tour-title" className="butter-dialog">
      <header><h2 id="butter-tour-title">VibeShield product tour</h2><form method="dialog"><button aria-label="Close tour"><X size={24}/></button></form></header>
      <div className="butter-tour-controls" aria-label="Tour steps">{steps.map((s,i)=><button key={s.scene} type="button" aria-pressed={active===i} onClick={()=>setActive(i)}>{s.name}</button>)}</div>
      <ProductPreview scene={steps[active].scene}/>
      <Link href={steps[active].href} className="butter-outline" onClick={()=>dialog.current?.close()}>Open {steps[active].name} <ArrowRight size={15}/></Link>
    </dialog>
  </div>;
}

export function PreviewMotion({children}:{children:ReactNode}) {
  const root=useRef<HTMLElement>(null);
  useGSAP(()=>{
    const media=gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)",()=>{
      for(const el of gsap.utils.toArray<HTMLElement>("[data-reveal]",root.current)){
        gsap.fromTo(el,{y:26,opacity:.72},{y:0,opacity:1,duration:.65,ease:"power3.out",immediateRender:false,scrollTrigger:{trigger:el,start:"top 91%",once:true}});
      }
      gsap.to("[data-orbit]",{rotate:62,ease:"none",scrollTrigger:{trigger:".butter-community",start:"top bottom",end:"bottom top",scrub:.6}});
    });
    return ()=>media.revert();
  },{scope:root});
  return <main ref={root} id="main-content" className="butter-preview">{children}</main>;
}
