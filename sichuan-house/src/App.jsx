import React, {useMemo, useState} from 'react';
import {ArrowRight, ShoppingBag, MessageCircle, Menu as MenuIcon, X, Plus, Minus, Check, MapPin, Clock3, Instagram, Utensils, Bike, Languages} from 'lucide-react';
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
  const t={...translations[lang],lang};
  const rtl=lang==='ar';
  const items=useMemo(()=>Object.entries(cart).map(([id,qty])=>({dish:dishes.find(d=>d.id===Number(id)),qty})).filter(x=>x.dish),[cart]);
  const total=items.reduce((sum,x)=>sum+x.dish.price*x.qty,0);
  const count=items.reduce((sum,x)=>sum+x.qty,0);
  const add=id=>setCart(c=>({...c,[id]:(c[id]||0)+1}));
  const change=(id,delta)=>setCart(c=>{const next={...c};next[id]=(next[id]||0)+delta;if(next[id]<=0)delete next[id];return next;});
  const order=()=>{
    if(!items.length)return;
    const lines=items.map(({dish,qty})=>`${qty} × ${lang==='zh'?dish.zh:lang==='ar'?dish.ar:dish.name} — ${money(dish.price*qty)}`).join('\n');
    const msg=lang==='zh'?`您好！我想下单：\n\n${lines}\n\n总计：${money(total)}\n\n请确认菜品供应情况及配送/自取详情。`:lang==='ar'?`مرحباً! أود تقديم الطلب:\n\n${lines}\n\nالمجموع: ${money(total)}\n\nيرجى تأكيد توفر الأطباق وتفاصيل التوصيل أو الاستلام。`:`Hello ${restaurant.name}! I'd like to place an order:\n\n${lines}\n\nTotal: ${money(total)}\n\nPlease confirm availability and delivery/takeaway details.`;
    window.open(`https://wa.me/${restaurant.whatsapp}?text=${encodeURIComponent(msg)}`,'_blank','noopener,noreferrer');
  };
  const go=p=>{setPage(p);setMobileOpen(false);window.scrollTo({top:0,behavior:'smooth'});};
  const featured=dishes.slice(2,6);
  const shown=dishes.filter(d=>activeCategory==='All'||d.category===activeCategory);
  return <div className={rtl?'app rtl':'app'} dir={rtl?'rtl':'ltr'}>
    <div className="topline"><span>{t.topline}</span><span className="topline-center">{t.city}</span><span>{t.services}</span></div>
    <header className="header">
      <button className="icon-btn mobile-toggle" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen?<X/>:<MenuIcon/>}</button>
      <button className="brand" onClick={()=>go('home')}><img className="brand-mark" src="/favicon.svg" alt="Sichuan House logo"/><span><b>SICHUAN HOUSE</b><small>川味小馆</small></span></button>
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
        <div className="hero-stamp"><img className="stamp-logo" src="/favicon.svg" alt="Sichuan House logo"/><small>{t.stamp}</small></div><div className="hero-bottom"><span>{t.heroFoot}</span><span>{t.scroll}</span></div>
      </section>
      <section className="intro section-wrap"><div className="section-kicker">{t.philosophyKicker}</div><div className="intro-grid"><h2>{t.storyTitle}</h2><div><p>{t.storyText}</p><button className="underlink" onClick={()=>go('story')}>{t.story} <ArrowRight size={16}/></button></div></div></section>
      <section className="feature-band"><div className="feature-copy"><div className="section-kicker light-kicker">{t.kitchenKicker}</div><h2>{t.featured}</h2><p>{t.featuredText}</p><button className="btn outline" onClick={()=>go('menu')}>{t.viewMenu}<ArrowRight size={16}/></button></div><div className="feature-photo"><img src={dishes[2].image} alt="Sichuan-inspired beef noodles"/></div><div className="feature-side">{t.flavourSide}</div></section>
      <section className="section-wrap dishes-section"><div className="section-heading"><div><div className="section-kicker">{t.favouritesKicker}</div><h2>{t.favouritesTitle}</h2></div><button className="underlink" onClick={()=>go('menu')}>{t.viewMenu}<ArrowRight size={16}/></button></div><div className="dish-grid">{featured.map(d=><Dish key={d.id} d={d} add={add} t={t}/>)}</div></section>
      <section className="delivery-section"><div className="delivery-symbol"><Bike size={46}/></div><div><div className="section-kicker light-kicker">{t.deliveryKicker}</div><h2>{t.delivery}</h2><p>{t.deliveryText}</p></div><button className="btn light" onClick={()=>setCartOpen(true)}>{t.order}<ArrowRight size={17}/></button></section>
      <LocationPreview t={t} go={go}/>
    </main>}

    {page==='menu'&&<main className="inner-page"><PageIntro kicker={t.menuKicker} title={t.menuTitle} italic={t.menuItalic} desc={t.menuDesc}/><div className="menu-note">{t.note}</div><div className="category-row">{categories.map(c=><button className={activeCategory===c?'category active':'category'} key={c} onClick={()=>setActiveCategory(c)}>{t['cat'+c.replace(/\s/g,'')]}</button>)}</div><div className="dish-grid menu-grid">{shown.map(d=><Dish key={d.id} d={d} add={add} t={t}/>)}</div></main>}
    {page==='story'&&<main className="inner-page"><PageIntro kicker={t.storyKicker} title={t.storyPageTitle} italic={t.storyPageItalic} desc={t.storyPageDesc}/><div className="story-layout"><img src={dishes[6].image} alt="Chinese-style chicken dish"/><div><div className="section-kicker">{t.distinctive}</div><h2>{t.storySubTitle}</h2><p>{t.storyParagraph}</p><p className="small-muted">{t.storyDisclaimer}</p></div></div></main>}
    {page==='location'&&<main className="inner-page"><PageIntro kicker={t.locationKicker} title={t.locationTitle} italic={t.locationItalic} desc={t.locationDesc}/><div className="location-card"><div className="location-icon"><MapPin size={30}/></div><div><h2>{t.findUs}</h2><p>{t.address}</p><p className="small-muted">{t.temporaryAddress}</p><div className="hours"><Clock3 size={17}/><span><b>{t.hours}</b><br/>{t.hoursText}</span></div></div></div></main>}
    {page==='contact'&&<main className="inner-page"><PageIntro kicker={t.contactKicker} title={t.contactTitle} italic={t.contactItalic} desc={t.contactDesc}/><div className="contact-card"><MessageCircle size={30}/><h2>{t.whatsapp}</h2><p>+212 617 543 162</p><a className="btn red" href={`https://wa.me/${restaurant.whatsapp}`} target="_blank" rel="noreferrer">{t.order}<ArrowRight size={16}/></a><p className="small-muted">{t.enquiries}</p></div></main>}
    <Footer t={t} go={go}/>
    {cartOpen&&<div className="drawer-backdrop" onClick={()=>setCartOpen(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><div className="section-kicker">{t.yourOrder}</div><h2>{t.cart}</h2></div><button className="icon-btn" onClick={()=>setCartOpen(false)}><X/></button></div>{!items.length?<div className="empty-cart"><ShoppingBag size={38}/><p>{t.empty}</p><button className="btn red" onClick={()=>{setCartOpen(false);go('menu')}}>{t.explore}</button></div>:<><div className="cart-items">{items.map(({dish,qty})=><div className="cart-line" key={dish.id}><img src={dish.image} alt=""/><div className="cart-line-info"><b>{lang==='zh'?dish.zh:lang==='ar'?dish.ar:dish.name}</b><small>{money(dish.price)} {t.each}</small><strong>{money(dish.price*qty)}</strong></div><div className="quantity"><button onClick={()=>change(dish.id,-1)}><Minus size={13}/></button><span>{qty}</span><button onClick={()=>change(dish.id,1)}><Plus size={13}/></button></div></div>)}</div><div className="cart-bottom"><div className="total-line"><span>{t.total}</span><b>{money(total)}</b></div><p>{t.checkoutNote}</p><button className="btn green full" onClick={order}><MessageCircle size={17}/>{t.send}</button></div></>}</aside></div>}
  </div>
}

function Dish({d,add,t}){const [added,setAdded]=useState(false);const [detailsOpen,setDetailsOpen]=useState(false);const name=t.lang==='zh'?d.zh:t.lang==='ar'?d.ar:d.name;const description=t.lang==='zh'?d.descriptionZh:t.lang==='ar'?d.descriptionAr:d.description;const category=t['cat'+d.category.replace(/\\s/g,'')];const handleAdd=()=>{add(d.id);setAdded(true);window.clearTimeout(handleAdd.timer);handleAdd.timer=window.setTimeout(()=>setAdded(false),1400);};return <><article className="dish-card"><div className="dish-image dish-image-clickable" role="button" tabIndex={0} onClick={()=>setDetailsOpen(true)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setDetailsOpen(true);}}} aria-label={(t.lang==='ar'?'عرض تفاصيل ':t.lang==='zh'?'查看菜品详情：':'View dish details: ')+name}><img src={d.image} alt={name}/>{d.tag&&<span className="dish-tag">{t.tags[d.tag]||d.tag}</span>}<span className="image-details-hint">{t.lang==='ar'?'التفاصيل':t.lang==='zh'?'查看详情':'View details'}</span></div><div className="dish-meta"><span>{category}</span><span>{t.lang==="zh"?d.name:d.zh}</span></div><div className="dish-title-row"><h3>{name}</h3><b>{money(d.price)}</b></div><p>{description}</p><button className={added?'add-link added-link':'add-link'} onClick={handleAdd}>{added?<><Check size={14}/>{t.added}</>:<>{t.add} <Plus size={14}/></>}</button></article>{detailsOpen&&<div className="dish-modal-backdrop" onClick={()=>setDetailsOpen(false)}><section className="dish-modal" role="dialog" aria-modal="true" aria-label={name} onClick={e=>e.stopPropagation()}><button className="dish-modal-close" onClick={()=>setDetailsOpen(false)} aria-label={t.lang==='ar'?'إغلاق':t.lang==='zh'?'关闭':'Close'}><X/></button><img className="dish-modal-photo" src={d.image} alt={name}/><div className="dish-modal-content"><div className="section-kicker">{category}</div><h2>{name}</h2><p>{description}</p><div className="dish-modal-footer"><strong>{money(d.price)}</strong><button className="btn red" onClick={()=>{handleAdd();setDetailsOpen(false);}}><Plus size={16}/>{t.add}</button></div><small>{t.lang==='ar'?'الوصف توضيحي؛ يرجى تأكيد المكونات والتوفر مع المطعم.':t.lang==='zh'?'菜品描述仅供参考；食材及供应情况请向餐厅确认。':'Description is illustrative; please confirm ingredients and availability with the restaurant.'}</small></div></section></div>}</>}
function PageIntro({kicker,title,italic,desc}){return <section className="page-intro"><div className="section-kicker">{kicker}</div><h1>{title} <em>{italic}</em></h1><p>{desc}</p></section>}
function LocationPreview({t,go}){return <section className="location-preview section-wrap"><div><div className="section-kicker">{t.locationPreviewKicker}</div><h2>{t.findUs}</h2><p>{t.address}</p><p className="small-muted">{t.hours}: {t.hoursText}</p><button className="underlink" onClick={()=>go('location')}>{t.locationDetails} <ArrowRight size={16}/></button></div><div className="map-placeholder"><MapPin size={36}/><span>{t.city}</span><small>{t.mapNote}</small></div></section>}
function Footer({t,go}){return <footer className="footer"><div className="footer-main"><div className="footer-brand"><img className="brand-mark" src="/favicon.svg" alt="Sichuan House logo"/><div><b>SICHUAN HOUSE</b><small>川味小馆</small></div><p>{t.footer}</p></div><div><h4>{t.exploreTitle}</h4>{['home','menu','story','location','contact'].map(p=><button key={p} onClick={()=>go(p)}>{t[p]}</button>)}</div><div><h4>{t.findUs}</h4><p>{t.address}</p><p>{t.hours}: {t.hoursText}</p><a href={`https://wa.me/${restaurant.whatsapp}`} target="_blank" rel="noreferrer">+212 617 543 162</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} SICHUAN HOUSE</span><span>川味小馆 · {t.city}</span><span>{t.topline}</span></div></footer>}
