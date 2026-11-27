import React, {useMemo, useState} from 'react';
import {ArrowRight, ShoppingBag, MessageCircle, Menu as MenuIcon, X, Plus, Minus, MapPin, Clock3, Instagram, Utensils, Bike, Languages} from 'lucide-react';
import {restaurant} from './data/restaurant';
import {dishes, categories} from './data/menu';
import {translations} from './data/translations';

const money = n => `${n} DH`;

export default function App(){
  const [lang,setLang]=useState('en');
  const [page,setPage]=useState('home');
  const [activeCategory,setActiveCategory]=useState('All');
  const [cart,setCart]=useState({});
  const [cartOpen,setCartOpen]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const t=translations[lang];
  const rtl=lang==='ar';
  const items=useMemo(()=>Object.entries(cart).map(([id,qty])=>({dish:dishes.find(d=>d.id===Number(id)),qty})).filter(x=>x.dish),[cart]);
  const total=items.reduce((sum,x)=>sum+x.dish.price*x.qty,0);
  const count=items.reduce((sum,x)=>sum+x.qty,0);
  const add=id=>setCart(c=>({...c,[id]:(c[id]||0)+1}));
  const change=(id,delta)=>setCart(c=>{const next={...c};next[id]=(next[id]||0)+delta;if(next[id]<=0)delete next[id];return next;});
  const order=()=>{
    if(!items.length)return;
    const lines=items.map(({dish,qty})=>`${qty} x ${dish.name} — ${money(dish.price*qty)}`).join('\n');
    const msg=`Hello ${restaurant.name}! I'd like to place an order:\n\n${lines}\n\nTotal: ${money(total)}\n\nPlease confirm availability and delivery/takeaway details.`;
    window.open(`https://wa.me/${restaurant.whatsapp}?text=${encodeURIComponent(msg)}`,'_blank','noopener,noreferrer');
  };
  const go=p=>{setPage(p);setMobileOpen(false);window.scrollTo({top:0,behavior:'smooth'});};
  const featured=dishes.slice(2,6);
  const shown=dishes.filter(d=>activeCategory==='All'||d.category===activeCategory);
  return <div className={rtl?'app rtl':'app'} dir={rtl?'rtl':'ltr'}>
    <div className="topline"><span>HALAL CHINESE CUISINE</span><span className="topline-center">TÉTOUAN · MOROCCO</span><span>TAKEAWAY & DELIVERY</span></div>
    <header className="header">
      <button className="icon-btn mobile-toggle" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen?<X/>:<MenuIcon/>}</button>
      <button className="brand" onClick={()=>go('home')}><span className="brand-mark">川</span><span><b>SICHUAN HOUSE</b><small>川味小馆</small></span></button>
      <nav className={mobileOpen?'nav open':'nav'}>
        {['home','menu','story','location','contact'].map(p=><button key={p} className={page===p?'nav-link active':'nav-link'} onClick={()=>go(p)}>{t[p]}</button>)}
      </nav>
      <div className="header-actions">
        <div className="language"><Languages size={15}/><select value={lang} onChange={e=>setLang(e.target.value)} aria-label="Select language"><option value="en">EN</option><option value="ar">AR</option><option value="zh">中文</option></select></div>
        <button className="order-btn" onClick={()=>setCartOpen(true)}><ShoppingBag size={16}/><span>{t.order}</span>{count>0&&<i>{count}</i>}</button>
      </div>
    </header>

    {page==='home'&&<main>
      <section className="hero">
        <div className="hero-image"></div><div className="hero-shade"></div>
        <div className="hero-content"><div className="eyebrow"><span></span>{t.eyebrow}</div><h1>{t.hero.split('\n').map((x,i)=><React.Fragment key={i}>{x}{i===0&&<br/>}</React.Fragment>)}</h1><p>{t.intro}</p><div className="hero-actions"><button className="btn light" onClick={()=>go('menu')}>{t.explore}<ArrowRight size={17}/></button><button className="text-btn" onClick={()=>setCartOpen(true)}><MessageCircle size={17}/>{t.order}</button></div></div>
        <div className="hero-stamp"><span>川</span><small>THE ART OF<br/>SICHUAN FLAVOUR</small></div><div className="hero-bottom"><span>01 / A TASTE OF CHINA</span><span>SCROLL TO DISCOVER ↓</span></div>
      </section>
      <section className="intro section-wrap"><div className="section-kicker">01 — OUR PHILOSOPHY</div><div className="intro-grid"><h2>{t.storyTitle}</h2><div><p>{t.storyText}</p><button className="underlink" onClick={()=>go('story')}>{t.story} <ArrowRight size={16}/></button></div></div></section>
      <section className="feature-band"><div className="feature-copy"><div className="section-kicker light-kicker">02 — FROM OUR KITCHEN</div><h2>{t.featured}</h2><p>{t.featuredText}</p><button className="btn outline" onClick={()=>go('menu')}>{t.viewMenu}<ArrowRight size={16}/></button></div><div className="feature-photo"><img src={dishes[2].image} alt="Sichuan-inspired beef noodles"/></div><div className="feature-side">川味 · FLAVOUR WITH CHARACTER</div></section>
      <section className="section-wrap dishes-section"><div className="section-heading"><div><div className="section-kicker">03 — A FEW FAVOURITES</div><h2>Made to be <em>remembered.</em></h2></div><button className="underlink" onClick={()=>go('menu')}>{t.viewMenu}<ArrowRight size={16}/></button></div><div className="dish-grid">{featured.map(d=><Dish key={d.id} d={d} add={add} t={t}/>)}</div></section>
      <section className="delivery-section"><div className="delivery-symbol"><Bike size={46}/></div><div><div className="section-kicker light-kicker">04 — AT HOME OR ON THE GO</div><h2>{t.delivery}</h2><p>{t.deliveryText}</p></div><button className="btn light" onClick={()=>setCartOpen(true)}>{t.order}<ArrowRight size={17}/></button></section>
      <LocationPreview t={t} go={go}/>
    </main>}

    {page==='menu'&&<main className="inner-page"><PageIntro kicker="THE MENU · 菜单" title="A menu full of" italic="character." desc="Explore Chinese favourites and Sichuan-inspired flavours."/><div className="menu-note">{t.note}</div><div className="category-row">{categories.map(c=><button className={activeCategory===c?'category active':'category'} key={c} onClick={()=>setActiveCategory(c)}>{c}</button>)}</div><div className="dish-grid menu-grid">{shown.map(d=><Dish key={d.id} d={d} add={add} t={t}/>)}</div></main>}
    {page==='story'&&<main className="inner-page"><PageIntro kicker="OUR STORY · 关于我们" title="Rooted in flavour," italic="made to share." desc="Sichuan House brings together the distinctive character of Sichuan cooking and a wider selection of Chinese halal dishes."/><div className="story-layout"><img src={dishes[6].image} alt="Chinese-style chicken dish"/><div><div className="section-kicker">A DISTINCTIVE TABLE</div><h2>Chinese favourites.<br/><em>Sichuan spirit.</em></h2><p>From comforting noodles to wok-inspired favourites, our menu celebrates the variety and warmth of Chinese food. Our identity is inspired by Sichuan; our offering reaches beyond one region.</p><p className="small-muted">Restaurant story and ingredient details will be updated when confirmed by the restaurant.</p></div></div></main>}
    {page==='location'&&<main className="inner-page"><PageIntro kicker="VISIT / ORDER · 联系我们" title="Find your" italic="way to us." desc="Find us in Tétouan, Morocco."/><div className="location-card"><div className="location-icon"><MapPin size={30}/></div><div><h2>{t.findUs}</h2><p>{t.address}</p><p className="small-muted">Temporary address — verify before public launch.</p><div className="hours"><Clock3 size={17}/><span><b>{t.hours}</b><br/>{t.hoursText}</span></div></div></div></main>}
    {page==='contact'&&<main className="inner-page"><PageIntro kicker="SAY HELLO · 联系我们" title="Let's talk" italic="food." desc="Questions about the menu or your order? Reach our team directly."/><div className="contact-card"><MessageCircle size={30}/><h2>WhatsApp</h2><p>+212 617 543 162</p><a className="btn red" href={`https://wa.me/${restaurant.whatsapp}`} target="_blank" rel="noreferrer">{t.order}<ArrowRight size={16}/></a><p className="small-muted">Takeaway and delivery enquiries.</p></div></main>}
    <Footer t={t} go={go}/>
    {cartOpen&&<div className="drawer-backdrop" onClick={()=>setCartOpen(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><div className="section-kicker">SICHUAN HOUSE</div><h2>{t.cart}</h2></div><button className="icon-btn" onClick={()=>setCartOpen(false)}><X/></button></div>{!items.length?<div className="empty-cart"><ShoppingBag size={38}/><p>{t.empty}</p><button className="btn red" onClick={()=>{setCartOpen(false);go('menu')}}>{t.explore}</button></div>:<><div className="cart-items">{items.map(({dish,qty})=><div className="cart-line" key={dish.id}><img src={dish.image} alt=""/><div className="cart-line-info"><b>{dish.name}</b><small>{money(dish.price)} each</small><strong>{money(dish.price*qty)}</strong></div><div className="quantity"><button onClick={()=>change(dish.id,-1)}><Minus size={13}/></button><span>{qty}</span><button onClick={()=>change(dish.id,1)}><Plus size={13}/></button></div></div>)}</div><div className="cart-bottom"><div className="total-line"><span>{t.total}</span><b>{money(total)}</b></div><p>Delivery fees, availability and final details are confirmed on WhatsApp.</p><button className="btn green full" onClick={order}><MessageCircle size={17}/>{t.send}</button></div></>}</aside></div>}
  </div>
}

function Dish({d,add,t}){return <article className="dish-card"><div className="dish-image"><img src={d.image} alt={d.name}/>{d.tag&&<span className="dish-tag">{d.tag}</span>}<button className="quick-add" onClick={()=>add(d.id)} aria-label={`Add ${d.name}`}><Plus/></button></div><div className="dish-meta"><span>{d.category}</span><span>{d.zh}</span></div><div className="dish-title-row"><h3>{d.name}</h3><b>{money(d.price)}</b></div><p>{d.description}</p><button className="add-link" onClick={()=>add(d.id)}>{t.add} <Plus size={14}/></button></article>}
function PageIntro({kicker,title,italic,desc}){return <section className="page-intro"><div className="section-kicker">{kicker}</div><h1>{title} <em>{italic}</em></h1><p>{desc}</p></section>}
function LocationPreview({t,go}){return <section className="location-preview section-wrap"><div><div className="section-kicker">05 — FIND SICHUAN HOUSE</div><h2>{t.findUs}</h2><p>{t.address}</p><p className="small-muted">{t.hours}: {t.hoursText}</p><button className="underlink" onClick={()=>go('location')}>Location details <ArrowRight size={16}/></button></div><div className="map-placeholder"><MapPin size={36}/><span>TÉTOUAN · MOROCCO</span><small>Map pin to be added after address verification</small></div></section>}
function Footer({t,go}){return <footer className="footer"><div className="footer-main"><div className="footer-brand"><span className="brand-mark">川</span><div><b>SICHUAN HOUSE</b><small>川味小馆</small></div><p>{t.footer}</p></div><div><h4>EXPLORE</h4>{['home','menu','story','location','contact'].map(p=><button key={p} onClick={()=>go(p)}>{t[p]}</button>)}</div><div><h4>FIND US</h4><p>{t.address}</p><p>{restaurant.hours}</p><a href={`https://wa.me/${restaurant.whatsapp}`} target="_blank" rel="noreferrer">+212 617 543 162</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} SICHUAN HOUSE</span><span>川味小馆 · TÉTOUAN, MOROCCO</span><span>HALAL CHINESE CUISINE</span></div></footer>}
