import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { products, collections } from '../data/products';
import { ProductCard } from '../components/ProductCard';
gsap.registerPlugin(ScrollTrigger);
export function Home(){
 const root=useRef<HTMLDivElement>(null);
 const [newsletterStatus,setNewsletterStatus]=useState('');
 useLayoutEffect(()=>{
   const element=root.current;
   if(!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
   const ctx=gsap.context(()=>{
     // Hero: one composed entrance, with restrained image movement.
     const hero=gsap.timeline({defaults:{ease:'power3.out'}});
     hero.fromTo('.hero-photo img',{scale:1.13},{scale:1.05,duration:1.8,ease:'power2.out'},0)
       .fromTo('.hero-kicker',{y:14,autoAlpha:0},{y:0,autoAlpha:1,duration:.65},.18)
       .fromTo('.hero-title-line',{yPercent:115,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:1,stagger:.13},.28)
       .fromTo('.hero-copy,.hero-cta',{y:16,autoAlpha:0},{y:0,autoAlpha:1,duration:.65,stagger:.12},.88)
       .fromTo('.hero-side-note',{autoAlpha:0},{autoAlpha:1,duration:.6},1.05);

     // Editorial statement: gentle lift, never a large travel distance.
     gsap.fromTo('.intro-band p',{y:28,autoAlpha:0},{y:0,autoAlpha:1,duration:.9,ease:'power3.out',scrollTrigger:{trigger:'.intro-band',start:'top 78%',once:true}});
     gsap.fromTo('.intro-mark',{scale:.86,autoAlpha:0},{scale:1,autoAlpha:1,duration:.75,ease:'power2.out',scrollTrigger:{trigger:'.intro-band',start:'top 78%',once:true}});

     // Section headings and product cards enter in a single staggered rhythm.
     gsap.utils.toArray<HTMLElement>('.section-heading').forEach(heading=>{
       gsap.fromTo(heading,{y:24,autoAlpha:0},{y:0,autoAlpha:1,duration:.75,ease:'power3.out',scrollTrigger:{trigger:heading,start:'top 88%',once:true}});
     });
     gsap.utils.toArray<HTMLElement>('.product-grid').forEach(grid=>{
       const cards=grid.querySelectorAll<HTMLElement>('.product-card');
       gsap.fromTo(cards,{y:34,autoAlpha:0},{y:0,autoAlpha:1,duration:.72,stagger:.11,ease:'power3.out',clearProps:'transform,opacity,visibility',scrollTrigger:{trigger:grid,start:'top 86%',once:true}});
     });

     // Campaign: image settles while the copy arrives with a measured stagger.
     gsap.fromTo('.campaign-image img',{scale:1.1,autoAlpha:.72},{scale:1,autoAlpha:1,duration:1.25,ease:'power2.out',scrollTrigger:{trigger:'.campaign',start:'top 78%',once:true}});
     gsap.fromTo('.campaign-copy > *',{y:22,autoAlpha:0},{y:0,autoAlpha:1,duration:.7,stagger:.1,ease:'power3.out',scrollTrigger:{trigger:'.campaign-copy',start:'top 82%',once:true}});

     // Collection tiles reveal in sequence; image hover remains CSS-led and subtle.
     gsap.fromTo('.collection-tile',{y:30,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,stagger:.14,ease:'power3.out',scrollTrigger:{trigger:'.collection-grid',start:'top 82%',once:true}});
     gsap.fromTo('.ticker p',{y:12,autoAlpha:0},{y:0,autoAlpha:1,duration:.65,ease:'power2.out',scrollTrigger:{trigger:'.ticker',start:'top 92%',once:true}});
     gsap.fromTo('.newsletter > *',{y:24,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,stagger:.14,ease:'power3.out',scrollTrigger:{trigger:'.newsletter',start:'top 84%',once:true}});

     // A very light desktop-only hero drift adds depth without competing with type.
     if(window.matchMedia('(min-width: 900px)').matches){
       gsap.to('.hero-photo img',{yPercent:5,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.7}});
     }
     ScrollTrigger.refresh();
   },element);
   return ()=>ctx.revert();
 },[]);
 return <div ref={root} className="home-page"><section className="hero"><div className="hero-photo"><img src="/images/campaign-offcut.webp" alt="Three models in sculptural dark OFFCUT-inspired clothing" fetchPriority="high" decoding="async"/></div><div className="hero-shade"/><div className="hero-content"><p className="hero-kicker">INDEPENDENT CLOTHING</p><h1><span className="hero-title-line">WEAR</span><span className="hero-title-line italic">OUTSIDE THE</span><span className="hero-title-line">LINES.</span></h1><p className="hero-copy">A study in shape, texture and<br/>uncompromising silhouettes.</p><Link className="hero-cta" to="/shop">EXPLORE THE COLLECTION <ArrowUpRight size={17}/></Link></div><div className="hero-side-note">OFFCUT® — NEW FORM, SAME INSTINCT</div></section>
 <section className="intro-band"><p >WE DON'T DESIGN FOR THE ROOM.<br/><em>WE DESIGN FOR THE EXIT.</em></p><span className="intro-mark">O—C</span></section>
 <section className="section products-section"><div className="section-heading reveal"><div><span className="eyebrow">SELECTED PIECES</span><h2>New <em>perspectives.</em></h2></div><Link className="text-link" to="/shop">VIEW ALL PIECES <ArrowUpRight size={15}/></Link></div><div className="product-grid">{products.slice(0,4).map((p,i)=><ProductCard key={p.id} product={p} index={i}/>)}</div></section>
 <section className="campaign"><div className="campaign-image"><img src="/images/CollectionCampaign.webp" alt="Editorial portrait of a model in dark contemporary clothing" loading="lazy"/></div><div className="campaign-copy"><span className="eyebrow">THE OFFCUT POINT OF VIEW</span><h2>Less noise.<br/><em>More intent.</em></h2><p>Clothing is a language. We prefer the sentences that leave something unsaid. Considered materials, unusual proportions and pieces that earn their place.</p><Link className="text-link light" to="/about">READ OUR MANIFESTO <ArrowUpRight size={15}/></Link><span className="campaign-stamp">EST.<br/>2026</span></div></section>
 <section className="section collection-section"><div className="section-heading reveal"><div><span className="eyebrow">CURATED UNIFORMS</span><h2>Looks with <em>intent.</em></h2></div><Link className="text-link" to="/collections">ALL SETS <ArrowUpRight size={15}/></Link></div><div className="collection-grid">{collections.slice(0,3).map((c,i)=><Link to={`/collections/${c.slug}`} className={`collection-tile tile-${i+1}`} key={c.slug}><img src={`${c.source}`} alt={`${c.name} editorial styling`} loading="lazy"/><span className="tile-title">{c.name}</span><span className="tile-arrow"><ArrowUpRight/></span></Link>)}</div></section>
 <section className="ticker" aria-label="OFFCUT brand statement"><p>BUILT FROM CONTRAST <span>✳</span> CUT WITH INTENT <span>✳</span> MADE TO MOVE</p></section>
 <section className="section final-picks"><div className="section-heading reveal"><div><span className="eyebrow">THE EDIT</span><h2>Keep it <em>uncommon.</em></h2></div><Link className="text-link" to="/shop">SHOP THE EDIT <ArrowUpRight size={15}/></Link></div><div className="product-grid">{products.slice(8,12).map((p,i)=><ProductCard key={p.id} product={p} index={i}/>)}</div></section>
 <section className="newsletter"><div><span className="eyebrow">THE OFFCUT LETTER</span><h2>Occasional notes.<br/><em>Never noise.</em></h2></div><form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;if(!form.checkValidity()){setNewsletterStatus('Enter a valid email address to subscribe.');form.reportValidity();return;}setNewsletterStatus('This storefront is a demo. Newsletter sign-up is not connected yet.');}}><label htmlFor="newsletter-email">EMAIL ADDRESS</label><div><input id="newsletter-email" type="email" placeholder="you@example.com" required/><button aria-label="Subscribe"><ArrowUpRight/></button></div><small>By subscribing, you agree to receive occasional collection updates.</small>{newsletterStatus&&<p className="newsletter-feedback" role="status">{newsletterStatus}</p>}</form></section>
 </div>;
}
