"use client";
/* eslint-disable @next/next/no-img-element -- local editorial images use art-directed CSS crops */

import { useEffect, useMemo, useState } from "react";
import { SushiScrollCanvas } from "./SushiScrollCanvas";

type Page = "home" | "menu" | "locations" | "reserve" | "checkout" | "confirmed";
type Item = { id: number; name: string; category: string; price: number; desc: string; tags: string[]; image: string };
type CartLine = Item & { qty: number };

const items: Item[] = [
  { id: 1, name: "Sushi Box", category: "Boxes", price: 70, desc: "16 pieces · California, spicy tuna, Philadelphia and crunchy spicy salmon.", tags: ["bestseller", "raw"], image: "/images/hero.jpg" },
  { id: 2, name: "Sushi Delicious Box", category: "Boxes", price: 115, desc: "28 pieces · Seven house rolls for the table—or one serious appetite.", tags: ["bestseller", "mixed"], image: "/images/table.jpg" },
  { id: 3, name: "New York Roll", category: "Maki", price: 66, desc: "Tempura prawn, cream cheese, avocado and salmon, finished with tobiko.", tags: ["cooked", "shellfish"], image: "/images/rolls.jpg" },
  { id: 4, name: "Crunchy Spicy Salmon", category: "Maki", price: 59, desc: "Salmon, cucumber, spicy mayo and crisp tanuki. 8 pieces.", tags: ["raw", "spicy"], image: "/images/salmon.jpg" },
  { id: 5, name: "Dynamite Prawn", category: "Starters", price: 49, desc: "Golden battered prawns coated in our creamy dynamite sauce.", tags: ["cooked", "shellfish"], image: "/images/chef.jpg" },
  { id: 6, name: "Fresh Tuna & Salmon Poke", category: "Poke", price: 60, desc: "Edamame, avocado, cucumber, mango and nori over seasoned sushi rice.", tags: ["raw", "fresh"], image: "/images/table.jpg" },
  { id: 7, name: "Chicken Miso Ramen", category: "Hot kitchen", price: 60, desc: "Miso broth, chicken, naruto and boiled egg.", tags: ["cooked", "warming"], image: "/images/chef.jpg" },
  { id: 8, name: "Tori Katsu Curry", category: "Hot kitchen", price: 59, desc: "Crisp chicken, Japanese curry sauce and steamed rice.", tags: ["cooked"], image: "/images/rolls.jpg" },
  { id: 9, name: "Veggie Poke", category: "Poke", price: 45, desc: "Mango, avocado, edamame, cucumber, chuka and yellow radish.", tags: ["vegetarian", "fresh"], image: "/images/salmon.jpg" },
];
const cats = ["All", "Boxes", "Maki", "Starters", "Poke", "Hot kitchen"];

export function SushiApp() {
  const [page, setPage] = useState<Page>("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [diet, setDiet] = useState("all");
  const [toast, setToast] = useState("");
  const [promo, setPromo] = useState("");
  const [discount, setDiscount] = useState(false);
  const [orderType, setOrderType] = useState<"delivery" | "collection">("delivery");
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("sushime-cart");
    if (!saved) return;
    try { const parsed = JSON.parse(saved) as CartLine[]; queueMicrotask(() => setCart(parsed)); } catch { /* ignore malformed local demo data */ }
  }, []);
  useEffect(() => { localStorage.setItem("sushime-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [page]);
  useEffect(() => { const timer = setTimeout(() => setIntro(false), 2000); return () => clearTimeout(timer); }, []);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-motion]"));
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    }), { threshold: .16, rootMargin: "0px 0px -7%" });
    nodes.forEach(node => reduced ? node.classList.add("is-visible") : observer.observe(node));

    let frame = 0;
    const paint = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      document.documentElement.style.setProperty("--sm-progress", String(window.scrollY / max));
      document.querySelectorAll<HTMLElement>("[data-depth]").forEach(node => {
        const rect = node.getBoundingClientRect();
        const phase = (window.innerHeight - rect.top) / (window.innerHeight + rect.height) - .5;
        node.style.setProperty("--depth-y", `${Math.max(-1, Math.min(1, phase)) * Number(node.dataset.depth || 36)}px`);
      });
      frame = 0;
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const pointer = (event: PointerEvent) => {
      document.documentElement.style.setProperty("--cursor-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${event.clientY}px`);
    };
    paint(); window.addEventListener("scroll", scroll, { passive: true }); window.addEventListener("pointermove", pointer, { passive: true });
    return () => { observer.disconnect(); if (frame) cancelAnimationFrame(frame); window.removeEventListener("scroll", scroll); window.removeEventListener("pointermove", pointer); };
  }, [page]);

  const add = (item: Item) => {
    setCart(c => c.some(x => x.id === item.id) ? c.map(x => x.id === item.id ? { ...x, qty: x.qty + 1 } : x) : [...c, { ...item, qty: 1 }]);
    setToast(`${item.name} added`); setTimeout(() => setToast(""), 2200);
  };
  const qty = (id: number, d: number) => setCart(c => c.map(x => x.id === id ? { ...x, qty: x.qty + d } : x).filter(x => x.qty > 0));
  const count = cart.reduce((n, x) => n + x.qty, 0);
  const subtotal = cart.reduce((n, x) => n + x.price * x.qty, 0);
  const filtered = useMemo(() => items.filter(x => (category === "All" || x.category === category) && (diet === "all" || x.tags.includes(diet)) && (x.name + x.desc).toLowerCase().includes(search.toLowerCase())), [category, diet, search]);
  const nav = (p: Page) => {
    setMenuOpen(false);
    if (p === page) {
      window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      return;
    }
    setPage(p);
  };

  return <div className={`site-shell ${page === "home" ? "home-active" : ""}`}>
    {intro && <div className="sm-intro" aria-hidden="true"><div className="sm-intro-grid"><span>SUSHI</span><i>ME</i></div><div className="sm-intro-jp">巻く · 切る · 届ける</div></div>}
    <div className="sm-progress" aria-hidden="true"/><div className="sm-cursor" aria-hidden="true"><span>すし</span></div>
    <header className="header">
      <button className="wordmark" onClick={() => nav("home")} aria-label="Sushi Me home"><span>SUSHI</span><i>ME</i><small>すし</small></button>
      <nav className={menuOpen ? "nav open" : "nav"} aria-label="Primary navigation">
        {[ ["Home","home"], ["Menu","menu"], ["Locations","locations"], ["Reserve","reserve"] ].map(([label,p]) => <button key={p} className={page === p ? "active" : ""} onClick={() => nav(p as Page)}>{label}</button>)}
      </nav>
      <div className="head-actions"><button className="text-btn desktop-order" onClick={() => nav("menu")}>Order online</button><button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Open basket with ${count} items`}>Bag <b>{count}</b></button><button className="hamb" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? "×" : "≡"}</button></div>
    </header>

    <main key={page} className="sm-page">
      {page === "home" && <Home nav={nav} add={add} />}
      {page === "menu" && <Menu filtered={filtered} category={category} setCategory={setCategory} search={search} setSearch={setSearch} diet={diet} setDiet={setDiet} add={add} />}
      {page === "locations" && <Locations nav={nav} />}
      {page === "reserve" && <Reserve nav={nav} setToast={setToast} />}
      {page === "checkout" && <Checkout cart={cart} qty={qty} subtotal={subtotal} discount={discount} promo={promo} setPromo={setPromo} setDiscount={setDiscount} orderType={orderType} setOrderType={setOrderType} nav={nav} setCart={setCart} />}
      {page === "confirmed" && <Confirmed nav={nav} orderType={orderType} />}
    </main>

    {page !== "checkout" && page !== "confirmed" && <Footer nav={nav} />}
    <div className={cartOpen ? "scrim show" : "scrim"} onClick={() => setCartOpen(false)} />
    <aside className={cartOpen ? "cart-drawer open" : "cart-drawer"} aria-hidden={!cartOpen}>
      <div className="drawer-head"><div><span className="eyebrow">Your order</span><h2>Bag <em>{count}</em></h2></div><button onClick={() => setCartOpen(false)} aria-label="Close basket">×</button></div>
      {cart.length === 0 ? <div className="empty"><span>○</span><h3>Your bag is waiting.</h3><p>Start with a box, add a hot plate, make it yours.</p><button className="primary" onClick={() => { setCartOpen(false); nav("menu"); }}>Explore the menu</button></div> : <>
        <div className="cart-lines">{cart.map(x => <div className="cart-line" key={x.id}><img src={x.image} alt=""/><div><h3>{x.name}</h3><small>AED {x.price}</small><div className="stepper"><button onClick={() => qty(x.id,-1)}>−</button><b>{x.qty}</b><button onClick={() => qty(x.id,1)}>+</button></div></div><strong>AED {x.price*x.qty}</strong></div>)}</div>
        <div className="drawer-total"><div><span>Subtotal</span><b>AED {subtotal}</b></div><small>Delivery fee calculated at checkout</small><button className="primary wide" onClick={() => { setCartOpen(false); nav("checkout"); }}>Checkout · AED {subtotal}</button></div>
      </>}
    </aside>
    {toast && <div className="toast" role="status">✓ {toast}</div>}
  </div>;
}

function Home({ nav, add }: { nav:(p:Page)=>void; add:(x:Item)=>void }) {
  return <>
    <SushiScrollCanvas onMenu={() => nav("menu")} onLocations={() => nav("locations")} />
    <section className="hero editorial-hero legacy-home-hero" hidden>
      <div className="hero-copy" data-depth="-22"><span className="kicker">Dubai · everyday Japanese</span><h1><span>Good rolls.</span><br/><i>No ceremony.</i></h1><p>Big boxes, fresh poke and the roll you always reorder. Japanese comfort food made for sharing—or keeping entirely to yourself.</p><div className="hero-actions"><button className="primary liquid-button" onClick={() => nav("menu")}><span>See the menu ↗</span></button><button className="circle-link orbit-link" onClick={() => nav("locations")}><span>Find us<br/>in Dubai</span></button></div></div>
      <div className="hero-visual" data-depth="40"><div className="hero-photo"><img src="/images/hero.jpg" alt="Colourful sushi assortment on a ceramic plate"/></div><div className="image-stamp"><b>28</b><span>pieces<br/>made to share</span></div><span className="vertical-jp">新鮮な毎日</span><div className="hero-crosshair"/></div>
      <div className="marquee"><span>SUSHI BOXES · MAKI · POKE · RAMEN · HOT PLATES · BENTO · </span><span>SUSHI BOXES · MAKI · POKE · RAMEN · HOT PLATES · BENTO · </span></div>
    </section>
    <section className="signature section-pad">
      <div className="section-intro" data-motion><span className="kicker">Most ordered</span><h2>Dubai has<br/>its favourites.</h2><p>These are the dishes people come back for, from a quick salmon fix to a full table spread.</p></div>
      <div className="featured-grid">{items.slice(0,3).map((x,i) => <article className={`feature f${i+1}`} data-motion key={x.id}><div className="photo"><div className="photo-curtain"/><img src={x.image} alt={x.name}/><span>0{i+1}</span></div><div className="dish-meta"><div><h3>{x.name}</h3><p>{x.desc}</p></div><button className="plus-orbit" onClick={() => add(x)} aria-label={`Add ${x.name}`}>+ <small>AED {x.price}</small></button></div></article>)}</div>
      <button className="underlink" onClick={() => nav("menu")}>View all 70+ dishes <span>→</span></button>
    </section>
    <section className="box-callout"><div className="box-image" data-depth="54"><img src="/images/table.jpg" alt="Sushi spread ready for sharing"/><div className="box-scanline"/></div><div className="box-copy" data-motion><span className="kicker light">The easy answer</span><h2>One box.<br/>Everyone happy.</h2><p>California, dragon, mango, New York, Oishi and more—our 28-piece Delicious Box covers the whole table.</p><div className="price-line"><span>AED</span><b>115</b><button className="light-button liquid-button" onClick={() => add(items[1])}><span>Add the box +</span></button></div></div></section>
    <section className="two-paths section-pad"><div data-motion><span className="kicker">However you’re eating</span><h2>Stay awhile.<br/>Or take it with you.</h2></div><button className="path dine" data-motion onClick={() => nav("reserve")}><span>01</span><h3>At our table</h3><p>Pick a branch, date and time. We’ll mock-hold the table for this prototype.</p><b>Reserve a table →</b><i/></button><button className="path deliver" data-motion onClick={() => nav("menu")}><span>02</span><h3>At your place</h3><p>Build a bag and try the complete simulated checkout flow.</p><b>Start an order →</b><i/></button></section>
  </>;
}

function Menu({filtered,category,setCategory,search,setSearch,diet,setDiet,add}:{filtered:Item[];category:string;setCategory:(s:string)=>void;search:string;setSearch:(s:string)=>void;diet:string;setDiet:(s:string)=>void;add:(x:Item)=>void}) {
  return <section className="menu-page"><div className="menu-title" data-motion><span className="kicker">Made when you order</span><h1>The full menu.</h1><p>Raw, cooked, crisp, warming. Find your thing.</p></div><div className="menu-tools" data-motion><label className="search"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search rolls, salmon, ramen…" aria-label="Search menu"/></label><select value={diet} onChange={e=>setDiet(e.target.value)} aria-label="Dietary filter"><option value="all">All dishes</option><option value="raw">Raw</option><option value="cooked">Cooked</option><option value="vegetarian">Vegetarian</option><option value="spicy">Spicy</option></select></div><div className="category-rail">{cats.map(x=><button className={category===x?"active":""} onClick={()=>setCategory(x)} key={x}>{x}</button>)}</div><div className="results-line"><span>{filtered.length} dishes</span><small>Prices shown in AED</small></div><div className="menu-grid">{filtered.map(x=><article className="menu-card" data-motion key={x.id}><div className="menu-photo"><div className="photo-curtain"/><img src={x.image} alt={x.name}/><span>{x.tags[0]}</span></div><div className="menu-card-copy"><div><small>{x.category}</small><h2>{x.name}</h2><p>{x.desc}</p></div><div className="card-bottom"><b>AED {x.price}</b><button onClick={()=>add(x)}>Add +</button></div></div></article>)}</div>{filtered.length===0&&<div className="no-results"><h2>No match on this plate.</h2><button onClick={()=>{setCategory("All");setSearch("");setDiet("all")}}>Clear filters</button></div>}</section>;
}

function Locations({nav}:{nav:(p:Page)=>void}) { return <section className="locations-page"><div className="locations-head" data-motion><span className="kicker">Two Dubai neighbourhoods</span><h1>Come find us.</h1></div><div className="location-list"><article data-motion><span>01</span><div><small>Sustainable City</small><h2>The Sustainable City</h2><p>Ground Floor, Block A<br/>Dubai, UAE</p></div><div className="loc-actions"><a href="https://www.google.com/maps/search/?api=1&query=Sushi+Me+The+Sustainable+City+Dubai" target="_blank" rel="noreferrer">Directions ↗</a><button onClick={()=>nav("reserve")}>Reserve</button></div></article><article data-motion><span>02</span><div><small>Dubai Silicon Oasis</small><h2>Silicon Oasis</h2><p>Dubai Silicon Oasis<br/>Dubai, UAE</p></div><div className="loc-actions"><a href="https://www.google.com/maps/search/?api=1&query=Sushi+Me+Dubai+Silicon+Oasis" target="_blank" rel="noreferrer">Directions ↗</a><button onClick={()=>nav("reserve")}>Reserve</button></div></article></div><div className="location-foot"><div className="location-foot-image" data-depth="45"><img src="/images/table.jpg" alt="Sushi Me table setting"/></div><div data-motion><span className="kicker light">Prefer the sofa?</span><h2>We come to you.</h2><p>Order from the public delivery partners, or try our presentation checkout.</p><a href="https://www.talabat.com/uae/sushi-me" target="_blank" rel="noreferrer">Open Talabat ↗</a></div></div></section> }

function Reserve({nav,setToast}:{nav:(p:Page)=>void;setToast:(s:string)=>void}) { const [done,setDone]=useState(false); const [form,setForm]=useState({name:"",phone:"",date:"",time:"19:30",guests:"2",branch:"Sustainable City"}); const submit=(e:React.FormEvent)=>{e.preventDefault();setDone(true);setToast("Table request confirmed")}; return <section className="reserve-page"><div className="reserve-art"><img src="/images/salmon.jpg" alt="Fresh salmon sushi"/><div><span className="kicker light">A seat for you</span><h1>Book the<br/>good table.</h1><p>This is a frontend demonstration. No reservation will be sent to the restaurant.</p></div></div>{done?<div className="reservation-success"><span>✓</span><small>Mock reservation confirmed</small><h2>See you at {form.time}.</h2><p>{form.guests} guests · {form.branch}<br/>{form.date}</p><button className="primary" onClick={()=>nav("menu")}>Plan what to order</button><button className="underlink" onClick={()=>setDone(false)}>Make another booking</button></div>:<form className="reserve-form" onSubmit={submit}><span className="kicker">Reservation details</span><h2>Tell us when.</h2><label>Branch<select value={form.branch} onChange={e=>setForm({...form,branch:e.target.value})}><option>Sustainable City</option><option>Dubai Silicon Oasis</option></select></label><div className="form-pair"><label>Date<input required min="2026-07-12" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Time<select value={form.time} onChange={e=>setForm({...form,time:e.target.value})}><option>12:30</option><option>13:30</option><option>18:30</option><option>19:30</option><option>20:30</option><option>21:30</option></select></label></div><label>Party size<select value={form.guests} onChange={e=>setForm({...form,guests:e.target.value})}>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label><label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Name for the table"/></label><label>Mobile number<input required pattern="[0-9+ ]{7,}" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+971 50 000 0000"/></label><button className="primary wide" type="submit">Request this table →</button><small>Demo only. Details stay in your browser and are not submitted.</small></form>}</section> }

function Checkout({cart,qty,subtotal,discount,promo,setPromo,setDiscount,orderType,setOrderType,nav,setCart}:{cart:CartLine[];qty:(id:number,d:number)=>void;subtotal:number;discount:boolean;promo:string;setPromo:(s:string)=>void;setDiscount:(b:boolean)=>void;orderType:"delivery"|"collection";setOrderType:(x:"delivery"|"collection")=>void;nav:(p:Page)=>void;setCart:(x:CartLine[])=>void}) { const [loading,setLoading]=useState(false); const total=Math.max(0,subtotal-(discount?15:0)+(orderType==="delivery"?7:0)); const submit=(e:React.FormEvent)=>{e.preventDefault();setLoading(true);setTimeout(()=>{setLoading(false);setCart([]);nav("confirmed")},1200)}; if(!cart.length)return <section className="checkout-empty"><span>○</span><h1>Your bag is empty.</h1><button className="primary" onClick={()=>nav("menu")}>Go to the menu</button></section>; return <section className="checkout-page"><button className="back" onClick={()=>nav("menu")}>← Keep browsing</button><div className="checkout-main"><div><span className="kicker">Mock checkout</span><h1>Almost yours.</h1><div className="order-toggle"><button className={orderType==="delivery"?"active":""} onClick={()=>setOrderType("delivery")}><b>Delivery</b><small>35–50 min · AED 7</small></button><button className={orderType==="collection"?"active":""} onClick={()=>setOrderType("collection")}><b>Collection</b><small>20–30 min · Free</small></button></div><form className="checkout-form" onSubmit={submit}><h2>{orderType==="delivery"?"Delivery details":"Collection details"}</h2><label>Full name<input required placeholder="Your name"/></label><label>Mobile number<input required pattern="[0-9+ ]{7,}" placeholder="+971 50 000 0000"/></label>{orderType==="delivery"&&<><label>Area<select><option>Dubai Silicon Oasis</option><option>Sustainable City</option><option>Arabian Ranches</option></select></label><label>Building and street<input required placeholder="Villa, building, street"/></label></>}<h2>Payment</h2><div className="demo-notice">Presentation mode · no payment is taken.</div><button className="primary wide" disabled={loading}>{loading?"Placing demo order…":`Place demo order · AED ${total}`}</button></form></div><aside className="order-summary"><h2>Your order</h2>{cart.map(x=><div className="summary-line" key={x.id}><img src={x.image} alt=""/><div><h3>{x.name}</h3><div className="stepper"><button onClick={()=>qty(x.id,-1)}>−</button><b>{x.qty}</b><button onClick={()=>qty(x.id,1)}>+</button></div></div><b>AED {x.price*x.qty}</b></div>)}<div className="promo"><input value={promo} onChange={e=>setPromo(e.target.value)} placeholder="Promo code"/><button onClick={()=>setDiscount(promo.trim().toUpperCase()==="ROLL15")}>Apply</button></div>{promo&& !discount&&<small className="promo-help">Try ROLL15 for this prototype.</small>}{discount&&<small className="promo-ok">✓ AED 15 demo discount applied</small>}<div className="totals"><div><span>Subtotal</span><b>AED {subtotal}</b></div>{discount&&<div><span>Discount</span><b>− AED 15</b></div>}<div><span>{orderType==="delivery"?"Delivery":"Collection"}</span><b>{orderType==="delivery"?"AED 7":"Free"}</b></div><div className="grand"><span>Total</span><b>AED {total}</b></div></div></aside></div></section> }

function Confirmed({nav,orderType}:{nav:(p:Page)=>void;orderType:string}) { return <section className="confirmed"><div className="conf-mark">✓</div><span className="kicker">Order SM-2847</span><h1>Rice is on.<br/>You’re all set.</h1><p>Your mock {orderType} order is confirmed. In a real build, tracking and restaurant contact would appear here.</p><div className="conf-track"><span className="done">Confirmed</span><span>Kitchen</span><span>{orderType==="delivery"?"On the way":"Ready"}</span></div><button className="primary" onClick={()=>nav("home")}>Back to home</button></section> }

function Footer({nav}:{nav:(p:Page)=>void}) { return <footer><div className="footer-top"><div className="footer-mark"><span>SUSHI</span><i>ME</i><small>Dubai</small></div><h2>What are you<br/>in the mood for?</h2><button className="primary coral" onClick={()=>nav("menu")}>Find your roll →</button></div><div className="footer-grid"><div><small>Visit</small><button onClick={()=>nav("locations")}>Sustainable City</button><button onClick={()=>nav("locations")}>Dubai Silicon Oasis</button></div><div><small>Explore</small><button onClick={()=>nav("home")}>Our point of view</button><button onClick={()=>nav("menu")}>Full menu</button><button onClick={()=>nav("reserve")}>Reservations</button></div><div><small>Elsewhere</small><a href="https://www.instagram.com/sushime.dubai/" target="_blank" rel="noreferrer">Instagram ↗</a><a href="https://www.talabat.com/uae/sushi-me" target="_blank" rel="noreferrer">Talabat ↗</a></div></div><div className="footer-bottom"><span>Frontend concept · no orders or reservations are transmitted.</span><span>© 2026 Sushi Me concept</span></div></footer> }
