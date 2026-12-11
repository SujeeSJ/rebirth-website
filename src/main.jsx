import React,{useEffect,useRef,useState,createContext,useContext} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Link,NavLink,Routes,Route,useLocation,useNavigate,useParams,useSearchParams} from 'react-router-dom';
import {articles,categories} from '../catalog.js';
import {api} from './api.js';
import {Admin} from './admin.jsx';
import {editorial,faq,requests} from './content.js';
import {Bundle,SiteDirectory,StudioPage,studioPageIds} from './studio-pages.jsx';
import '../style.css';

const shop=createContext(null);
const useShop=()=>useContext(shop);
const money=amount=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(amount);
const asset=name=>'/assets/'+name+'.webp';
const picture=index=>asset('object-'+index);
const productUrl=p=>'/products/'+p.id;
const collectionUrl=id=>'/collections/'+id;
function load(key,fallback){
  try{return JSON.parse(localStorage.getItem('rebirth:'+key))??fallback;}
  catch{return fallback;}
}
function useStored(key,fallback){
  const [state,setState]=useState(()=>load(key,fallback));
  useEffect(()=>localStorage.setItem('rebirth:'+key,JSON.stringify(state)),[key,state]);
  return [state,setState];
}
const iconPaths={
  search:'M16 16l4 4M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
  heart:'M12 20s-8.5-4.7-8.5-10.4a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2C20.5 15.3 12 20 12 20Z',
  bag:'M5 8h14l1 13H4L5 8ZM9 9V6a3 3 0 0 1 6 0v3',
  user:'M5 21v-2a7 7 0 0 1 14 0v2M15.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
  arrow:'M3 12h17m-6-6 6 6-6 6',
  close:'m6 6 12 12M6 18 18 6',
  menu:'M4 7h16M4 12h16M4 17h16',
  chevron:'m6 9 6 6 6-6',
};
function Icon({name}){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={iconPaths[name]}/></svg>;}
function Action({to,children,variant=''}){return <Link className={'button '+variant} to={to}>{children}<Icon name="arrow"/></Link>;}
function IconButton({name,label,className='',...props}){return <button type="button" className={'icon '+className} aria-label={label} {...props}><Icon name={name}/></button>;}
function Brand(){return <Link className="brand" to="/" aria-label="Re Birth Creators home"><img src={asset('logo')} alt=""/><b>RE BIRTH</b><small>CREATORS</small></Link>;}

const discovery=['divine','icons','monuments','floating','dashboard','heritage','decor','mindful'];
const selectCategory=id=>categories.find(c=>c.id===id);
const studioLinks=[['Visit the studio','/pages/stores'],['Projects','/pages/projects'],['Events','/pages/events'],['Careers','/pages/careers'],['Sculpture care','/pages/care'],['Customer stories','/pages/customer-stories'],['Intellectual property','/pages/intellectual-property']];
const servicesLinks=[['Build a bundle','/pages/build-your-bundle'],['Rewards & referrals','/pages/rewards'],['Site directory','/pages/sitemap']];
const menuLinks=[['New Arrivals','/collections/new-arrivals'],['Best Sellers','/collections/bestsellers'],['Gifting','/pages/gifting'],['Custom Sculpture','/pages/commissions'],['Studio & Projects','/pages/studio']];
function Header(){
  const {open,count}=useShop();
  const [menu,setMenu]=useState(false);
  const {key}=useLocation();
  useEffect(()=>setMenu(false),[key]);
  return <header>
    <div className="announcement"><div className="wrap utility"><Link to="/pages/track-order">Track order</Link><span>Sculpture &amp; objects inspired by India</span><Link to="/pages/contact">Help &amp; enquiries</Link></div></div>
    <div className="masthead wrap">
      <div className="actions"><IconButton name="menu" label="Open navigation" className="mobile" onClick={()=>open('menu')}/><Link className="studio-link" to="/pages/our-story">The Re Birth Studio</Link></div>
      <Brand/>
      <div className="actions">
        <IconButton name="search" label="Search sculptures" onClick={()=>open('search')}/>
        <Link className="icon desktop" to="/wishlist" aria-label="Wishlist"><Icon name="heart"/></Link>
        <Link className="icon desktop" to="/account" aria-label="Account"><Icon name="user"/></Link>
        <IconButton name="bag" label={'Open shopping bag, '+count+' items'} onClick={()=>open('bag')}/>
        <span className="header-count" aria-hidden="true">{count}</span>
      </div>
    </div>
    <div className="navigation" onMouseLeave={()=>setMenu(false)} onKeyDown={event=>{if(event.key==='Escape')setMenu(false);}}>
      <nav className="nav" aria-label="Main navigation">
        <button type="button" className="nav-toggle" aria-expanded={menu} aria-controls="shop-menu" onClick={()=>setMenu(!menu)}>Shop sculptures <Icon name="chevron"/></button>
        {[['New Arrivals','/collections/new-arrivals'],['Divine Forms','/collections/divine'],['Monuments','/collections/monuments'],['Leaders & Icons','/collections/icons'],['Best Sellers','/collections/bestsellers'],['Gifting','/pages/gifting'],['Studio','/pages/studio']].map(([title,to])=><NavLink key={to} to={to}>{title}</NavLink>)}
      </nav>
      {menu&&<div className="mega" id="shop-menu"><div className="wrap mega-inner"><div className="mega-links">{discovery.map(id=><Link key={id} to={collectionUrl(id)}>{selectCategory(id).title}</Link>)}</div><Link to={collectionUrl('divine')} className="mega-image"><img src={picture(2)} alt=""/><span>Explore Divine Forms <Icon name="arrow"/></span></Link><Link className="line-link" to="/collections">View all collections →</Link></div></div>}
    </div>
  </header>;
}
function PageTitle({label,title,children}){return <div className="page-title">{label&&<p className="eyebrow">{label}</p>}<h1>{title}</h1>{children&&<p className="muted">{children}</p>}</div>;}
function Heading({label,title,to,link}){return <div className="heading"><div>{label&&<p className="eyebrow">{label}</p>}<h2>{title}</h2></div>{to&&<Link className="line-link" to={to}>{link} →</Link>}</div>;}
function Crumbs({title,collection=false}){return <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span>{collection&&<><Link to="/collections">Collections</Link><span>/</span></>}<span>{title}</span></nav>;}
function CategoryGrid({ids=discovery}){
  return <div className="category-grid">{ids.map(id=>{const c=selectCategory(id);return <Link className="category" key={id} to={collectionUrl(id)}><img src={picture(c.image)} alt="" loading="lazy"/><span>{c.title}<Icon name="arrow"/></span></Link>;})}</div>;
}
function SaveButton({product,detail=false}){
  const {saved,toggle}=useShop();
  const active=saved.includes(product.id);
  return <IconButton name="heart" label={'Save '+product.title+' to wishlist'} aria-pressed={active} className={(detail?'button outline':'save')+(active?' active':'')} onClick={()=>toggle(product.id)}/>;
}
function ProductGrid({selection}){
  const {open,add}=useShop();
  return <div className="product-grid">{selection.map(p=><article className="product" key={p.id}>
    <Link className="product-image" to={productUrl(p)}><img src={picture(p.image)} alt={p.title} loading="lazy"/></Link>
    <SaveButton product={p}/>
    <button className="quick-view" type="button" onClick={()=>open('quick',p)}>Quick view</button>
    <div className="product-info"><p className="product-material">{p.finish}</p><h3><Link to={productUrl(p)}>{p.title}</Link></h3><p className="product-price">{money(p.price)}</p></div>
    <button className="card-add" type="button" disabled={!p.stock} aria-label={'Add '+p.title+' to bag'} onClick={()=>add(p.id,1)}>{p.stock?'Add to bag':'Out of stock'} {p.stock>0&&<span aria-hidden="true">+</span>}</button>
  </article>)}</div>;
}

const slides=[
  {className:'hero-gallery',label:'The Re Birth collection',first:'Sculpture with',second:'a story.',description:'Sacred figures, architectural studies, and objects shaped by Indian heritage.',to:'/collections',action:'Shop all sculptures',caption:'Nataraja, Ganesha & Temple Studies'},
  {className:'hero-workshop',label:'The Re Birth Studio',first:'The art of',second:'making.',description:'Explore the details that give a sculpture its character, from the first lines of a form to the final patina.',to:'/pages/our-story',action:'Visit the studio',caption:'Inside the workshop'},
  {className:'hero-monuments',label:'Architectural Studies',first:'Monuments',second:'in miniature.',description:'Discover the forms and details of historic Indian landmarks in miniature.',to:'/collections/monuments',action:'Explore monuments',caption:'Brihadeeswara Temple Study'},
];
function Home(){
  const {products,catalogLoading}=useShop();
  const [index,setIndex]=useState(0);
  const slide=slides[index];
  return <>
    <section className={'hero '+slide.className} aria-label="Featured collections">
      <div className="wrap hero-inner"><p className="eyebrow">{slide.label}</p><h1>{slide.first}<br/><em>{slide.second}</em></h1><p>{slide.description}</p><Action variant="light" to={slide.to}>{slide.action}</Action></div>
      <span className="hero-caption">{slide.caption}</span>
      <div className="hero-controls">{slides.map((item,i)=><button type="button" key={item.label} aria-label={'Show '+item.label} aria-pressed={i===index} onClick={()=>setIndex(i)}/>)}</div>
    </section>
    <section className="wrap subject-section" aria-label="Shop by subject"><CategoryGrid/></section>
    <section className="section merch"><div className="wrap"><Heading label="Just added" title="New arrivals" to="/collections/new-arrivals" link="View new arrivals"/>{catalogLoading?<p>Loading sculptures…</p>:<ProductGrid selection={products.slice(-4)}/>}</div></section>
    <section className="section wrap"><Heading label="From the collection" title="Best sellers" to="/collections/bestsellers" link="View best sellers"/><ProductGrid selection={products.slice(0,4)}/></section>
    {['divine','monuments','icons'].map(id=>{
      const category=selectCategory(id);
      const selection=products.filter(product=>product.collections.includes(id)).slice(0,4);
      return selection.length>0&&<section className="section collection-shelf" key={id}><div className="wrap">
        <Heading label="Explore the collections" title={category.title} to={collectionUrl(id)} link="View collection"/>
        <ProductGrid selection={selection}/>
      </div></section>;
    })}
    <section className="story"><img src={asset('story')} alt="Artisan working on a sculpture" loading="lazy"/><div className="story-copy"><p className="eyebrow">Inside the studio</p><h2>Sculpture for<br/>your space.</h2><p>Explore studio projects or tell us about a piece you’d like to commission.</p><Action variant="light" to="/pages/studio">Explore studio projects</Action></div></section>
    <section className="wrap section service-cards"><Heading title="Planning a visit or a project?"/><div className="journal-grid">
      <Link to="/pages/stores"><img src={asset('gallery-hero')} alt=""/><h3>Visit the studio</h3><p>Ask about a private viewing. →</p></Link>
      <Link to="/pages/projects"><img src={picture(7)} alt=""/><h3>Studio projects</h3><p>Explore sculpture for shared spaces. →</p></Link>
      <Link to="/pages/gifting"><img src={picture(0)} alt=""/><h3>Corporate gifting</h3><p>Discuss a gift for your team or clients. →</p></Link>
    </div></section>
    <div className="wrap services"><div><h3>Thoughtful gifts</h3><Link to="/pages/gifting">Gifting enquiries →</Link></div><div><h3>Custom sculpture</h3><Link to="/pages/commissions">Send a brief →</Link></div><div><h3>Studio notes</h3><Link to="/journal">Read the journal →</Link></div></div>
  </>;
}

function Catalog(){
  const {products,catalogLoading}=useShop();
  const {id}=useParams();
  const [params,setParams]=useSearchParams();
  const category=selectCategory(id);
  const groups={all:'All Sculptures',bestsellers:'Best Sellers','new-arrivals':'New Arrivals'};
  if(id&&!category&&!Object.hasOwn(groups,id))return <Missing/>;
  const title=category?.title??(id?groups[id]:'Collections');
  const sort=params.get('sort')??'';
  const finish=params.get('finish')??'';
  const price=params.get('price')??'';
  const available=params.get('available')==='1';
  const base=category?products.filter(p=>p.collections.includes(id)):id==='bestsellers'?products.slice(0,4):id==='new-arrivals'?products.slice(-6):products;
  const selection=base.filter(p=>(!finish||p.finish===finish)&&(!price||p.price<=Number(price))&&(!available||p.stock>0));
  if(sort==='low')selection.sort((a,b)=>a.price-b.price);
  if(sort==='high')selection.sort((a,b)=>b.price-a.price);
  if(sort==='name')selection.sort((a,b)=>a.title.localeCompare(b.title));
  function change(event){
    const next=new URLSearchParams(params);
    if(event.target.value)next.set(event.target.name,event.target.value);
    else next.delete(event.target.name);
    setParams(next,{preventScrollReset:true});
  }
  return <div className="wrap catalog"><Crumbs title={title} collection={Boolean(id)}/><PageTitle label="Shop" title={title}>{category?.description??'Explore sculptures by subject, finish and price.'}</PageTitle>
    {!id&&<section className="collection-directory"><CategoryGrid/></section>}
    <nav className="filter-collections" aria-label="Collection categories"><NavLink to="/collections" end>All sculptures</NavLink>{discovery.map(key=><NavLink key={key} to={collectionUrl(key)}>{selectCategory(key).title}</NavLink>)}</nav>
    <div className="toolbar"><span className="muted" aria-live="polite">{selection.length} {selection.length===1?'piece':'pieces'}</span>
      <label className="field">Finish<select name="finish" value={finish} onChange={change}><option value="">All finishes</option><option>Bronze finish</option><option>Stone finish</option></select></label>
      <label className="field">Price<select name="price" value={price} onChange={change}><option value="">Any price</option><option value="3500">Up to ₹3,500</option><option value="5500">Up to ₹5,500</option></select></label>
      <label className="field">Availability<select name="available" value={available?'1':''} onChange={change}><option value="">All stock</option><option value="1">In stock</option></select></label>
      <label className="field">Sort by<select name="sort" value={sort} onChange={change}><option value="">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option><option value="name">Name</option></select></label>
    </div>
    {catalogLoading?<p>Loading sculptures…</p>:selection.length?<ProductGrid selection={selection}/>:<div className="empty"><p>No pieces match these filters.</p><button className="button outline" onClick={()=>setParams({})}>Clear filters</button></div>}
  </div>;
}

function Purchase({product,full=false}){
  const {add,cart}=useShop();
  const [quantity,setQuantity]=useState(1);
  const navigate=useNavigate();
  const limit=Math.min(20,product.stock);
  const remaining=Math.max(0,limit-(cart[product.id]??0));
  const selected=Math.min(quantity,Math.max(1,remaining));
  function buyNow(){
    if(add(product.id,selected,{drawer:false}))navigate('/checkout');
  }
  return <form className="purchase" onSubmit={event=>{event.preventDefault();add(product.id,selected);}}>
    <div className="quantity-row"><span id={'qty-'+product.id+(full?'-detail':'-quick')}>Quantity</span><div className="quantity-control" role="group" aria-labelledby={'qty-'+product.id+(full?'-detail':'-quick')}>
      <button type="button" disabled={selected<=1} aria-label="Decrease quantity" onClick={()=>setQuantity(selected-1)}>−</button><output aria-live="polite">{selected}</output>
      <button type="button" disabled={selected>=remaining} aria-label="Increase quantity" onClick={()=>setQuantity(selected+1)}>+</button>
    </div></div>
    <div className="detail-actions"><button className="button" disabled={!remaining}>{!product.stock?'Out of stock':!remaining?'Maximum in bag':'Add to bag'} <Icon name="bag"/></button><SaveButton product={product} detail/></div>
    {full&&<button type="button" className="button outline buy-now" disabled={!product.stock} onClick={()=>remaining?buyNow():navigate('/checkout')}>Buy now <Icon name="arrow"/></button>}
  </form>;
}
function DeliveryCheck({product}){
  const [pin,setPin]=useState('');
  const [checked,setChecked]=useState('');
  return <section className="delivery-check">
    <h2>Delivery enquiry</h2>
    <form className="subscribe" onSubmit={event=>{event.preventDefault();setChecked(pin);}}>
      <input aria-label="Six-digit PIN code" placeholder="Enter PIN code" inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} required value={pin} onChange={event=>{setPin(event.target.value);setChecked('');}}/>
      <button className="button outline">Check PIN</button>
    </form>
    {checked&&<p role="status">Ask the studio to confirm delivery options for {checked}. <Link className="line-link" to={'/pages/contact?'+new URLSearchParams({product:product.title,pin:checked})}>Ask about delivery →</Link></p>}
  </section>;
}
function Product(){
  const {products,catalogLoading,open,recordView,recent}=useShop();
  const {id}=useParams();
  const p=products.find(item=>item.id===id);
  useEffect(()=>{if(p)recordView(p.id);},[p?.id]);
  if(!p)return catalogLoading?<div className="wrap section"><p>Loading product…</p></div>:<Missing/>;
  const related=products.filter(item=>item.id!==id&&item.collections.some(c=>p.collections.includes(c))).slice(0,4);
  const viewed=recent.map(key=>products.find(item=>item.id===key)).filter(item=>item&&item.id!==id).slice(0,4);
  return <div className="wrap"><Crumbs title={p.title} collection/><section className="detail product-detail">
    <div><button type="button" className="product-zoom" aria-label="View larger product image" onClick={()=>open('zoom',p)}><img src={picture(p.image)} alt={p.title}/><span>Enlarge image ↗</span></button></div>
    <div className="purchase-panel"><p className="eyebrow">{p.finish}</p><h1>{p.title}</h1><p className="price">{money(p.price)}</p><p className={'stock-label '+(p.stock?'':'sold-out')}>{p.stock?'In stock':'Out of stock'}</p>
      <p>{p.description}</p><Purchase key={p.id} product={p} full/>
      <DeliveryCheck key={p.id} product={p}/>
      <div className="product-help"><Link className="line-link" to={'/pages/gifting?'+new URLSearchParams({product:p.title})}>Bulk orders →</Link><Link className="line-link" to="/pages/returns">Returns policy →</Link></div>
      <details open><summary>Product details</summary><p>{p.dimensions} · {p.finish}</p></details>
      <details><summary>Care instructions</summary><p>Dust gently with a soft dry cloth. Keep indoors and away from prolonged moisture.</p></details>
      <details><summary>Shipping and payment</summary><p>Payment and delivery are arranged by the studio. <Link className="line-link" to="/pages/shipping">Shipping information</Link></p></details>
    </div></section>
    {related.length>0&&<section className="catalog"><Heading title="You may also like"/><ProductGrid selection={related}/></section>}
    {viewed.length>0&&<section className="catalog"><Heading title="Recently viewed"/><ProductGrid selection={viewed}/></section>}
  </div>;
}
function Input({label,...props}){return <label className="field">{label}<input {...props}/></label>;}
function BagItems(){
  const {cart,cartItems,setQuantity}=useShop();
  return <div>{cartItems.map(p=><div className="cart-row" key={p.id}><Link to={productUrl(p)}><img src={picture(p.image)} alt={p.title}/></Link><div><h3><Link to={productUrl(p)}>{p.title}</Link></h3><p>{money(p.price*cart[p.id])}</p><button className="plain" onClick={()=>setQuantity(p.id,0)}>Remove</button></div>
    <label className="field">Quantity<select aria-label={'Quantity for '+p.title} value={cart[p.id]} onChange={event=>setQuantity(p.id,Number(event.target.value))}>{Array.from({length:20},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
  </div>)}</div>;
}
function Bag({drawer=false}){
  const {count,total}=useShop();
  return <div className={drawer?'drawer-content':'wrap'}>
    {!drawer&&<PageTitle title="Shopping bag"/>}
    {count?<div className={drawer?'drawer-stack':'split'}><BagItems/><aside className="panel"><h2>Order summary</h2><p>Subtotal <strong>{money(total)}</strong></p><p>Payment is arranged separately. No online payment is collected.</p><Action to="/checkout">Continue to checkout</Action>{drawer&&<Link className="line-link view-bag-link" to="/cart">View shopping bag →</Link>}</aside></div>:<div className="empty"><p>Your bag is empty.</p><Action to="/collections">Continue shopping</Action></div>}
  </div>;
}
function Wishlist(){
  const {products,saved,notify}=useShop();
  const [params]=useSearchParams();
  const shared=params.has('pieces');
  const ids=shared?params.get('pieces').split(','):saved;
  const selection=products.filter(p=>ids.includes(p.id));
  async function share(){
    const url=new URL('/wishlist',window.location.origin);
    url.searchParams.set('pieces',selection.map(p=>p.id).join(','));
    try{await navigator.clipboard.writeText(url.href);notify('Wishlist link copied');}
    catch{window.prompt('Copy this wishlist link',url.href);}
  }
  return <div className="wrap catalog"><PageTitle title={shared?"Shared wishlist":"Wishlist"}>{shared?"Browse the pieces shared with you.":"Pieces you’ve saved on this device."}</PageTitle>{selection.length?<><div className="toolbar"><button type="button" className="button outline" onClick={share}>Copy wishlist link</button></div><ProductGrid selection={selection}/></>:<div className="empty"><p>Your wishlist is empty.</p><Action to="/collections">Explore collections</Action></div>}</div>;
}
function Checkout(){
  const {cart,cartItems,count,total,placeOrder,user,catalogLoading}=useShop();
  const navigate=useNavigate();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const request=useRef(null);
  if(user===undefined||catalogLoading)return <div className="wrap section"><p>Loading checkout…</p></div>;
  if(!count)return <Bag/>;
  if(!user)return <div className="wrap"><PageTitle title="Checkout">Sign in to save your order and track its status.</PageTitle><div className="empty"><Action to="/account?next=checkout">Sign in or create an account</Action></div></div>;
  async function submit(event){
    event.preventDefault();
    if(busy)return;
    const fields=Object.fromEntries(new FormData(event.currentTarget));
    request.current??=crypto.randomUUID();
    setBusy(true);setError('');
    try{
      const order=await placeOrder({...fields,requestId:request.current});
      navigate('/pages/track-order?id='+order.id);
    }catch(problem){setError(problem.message);}
    finally{setBusy(false);}
  }
  return <div className="wrap"><Crumbs title="Checkout"/><PageTitle title="Checkout">Payment is arranged separately. No online payment is collected.</PageTitle><div className="split">
    <form className="form" onSubmit={submit}><Input name="name" label="Name" defaultValue={user.name} required autoComplete="name"/>
      <Input name="address" label="Address" required autoComplete="street-address"/><Input name="city" label="City" required autoComplete="address-level2"/>
      <Input name="postal" label="PIN code" required inputMode="numeric" pattern="[0-9]{6}" autoComplete="postal-code"/>
      <button className="button" disabled={busy}>{busy?'Placing order…':'Place order'}</button>{error&&<p role="alert">{error}</p>}
    </form><aside className="panel"><h2>Your order</h2>{cartItems.map(p=><p key={p.id}>{p.title} × {cart[p.id]} · {money(p.price*cart[p.id])}</p>)}<strong>Total {money(total)}</strong></aside>
  </div></div>;
}
function Account(){
  const {user,orders,ordersError,refreshOrders,authenticate}=useShop();
  const [params]=useSearchParams();
  const navigate=useNavigate();
  const [signup,setSignup]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function submit(event){
    event.preventDefault();
    const fields=Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);setError('');
    try{
      await authenticate(signup?'sign-up':'sign-in',fields);
      if(params.get('next')==='checkout')navigate('/checkout');
    }catch(problem){setError(problem.message);}
    finally{setBusy(false);}
  }
  async function signOut(){
    setBusy(true);setError('');
    try{await authenticate('sign-out',{});}
    catch(problem){setError(problem.message);}
    finally{setBusy(false);}
  }
  return <div className="wrap"><PageTitle title="Your account">{user?'Signed in as '+user.name:'Sign in to place and track orders.'}</PageTitle>
    {user===undefined?<p>Checking your session…</p>:user?<div className="split"><section><h2>Order history</h2>{ordersError?<p role="alert">{ordersError} <button className="plain" onClick={refreshOrders}>Retry</button></p>:orders===null?<p>Loading orders…</p>:orders.length?orders.map(order=><p key={order.id}><Link className="line-link" to={'/pages/track-order?id='+order.id}>{order.id}</Link> · {money(order.total)} · <span className="order-status">{order.status}</span></p>):<p>No orders yet.</p>}</section><aside className="panel"><h2>Account</h2><div className="admin-actions"><Action to="/wishlist" variant="outline">Open wishlist</Action>{user.role==='admin'&&<Action to="/admin">Store administration</Action>}<button disabled={busy} className="button outline" onClick={signOut}>Sign out</button></div>{error&&<p role="alert">{error}</p>}</aside></div>:
    <div className="split"><form className="form panel" onSubmit={submit}>
      <h2>{signup?'Create an account':'Sign in'}</h2>
      {signup&&<Input name="name" label="Name" required autoComplete="name" maxLength={100}/>}
      <Input name="email" label="Email" type="email" required autoComplete="email" maxLength={254}/>
      <Input name="password" label="Password" type="password" required minLength={signup?10:undefined} maxLength={128} autoComplete={signup?'new-password':'current-password'}/>
      <button className="button" disabled={busy}>{signup?'Create account':'Sign in'}</button>
      <button className="plain" type="button" disabled={busy} onClick={()=>{setSignup(!signup);setError('');}}>{signup?'Already registered? Sign in':'New customer? Create an account'}</button>{error&&<p role="alert">{error}</p>}
    </form></div>}
  </div>;
}
function Tracking(){
  const [params,setParams]=useSearchParams();
  const {user,orders,ordersError}=useShop();
  const id=(params.get('id')??'').trim().toUpperCase();
  const order=orders?.find(item=>item.id===id);
  return <div className="wrap"><PageTitle title="Track an order" label="Customer care">Look up an order from your account.</PageTitle>
  {user===undefined?<p>Checking your session…</p>:!user?<div className="empty"><Action to="/account">Sign in</Action></div>:<div className="split"><form className="form" onSubmit={event=>{event.preventDefault();setParams({id:new FormData(event.currentTarget).get('id')});}}>
    <Input key={id} label="Order reference" name="id" defaultValue={id} placeholder="RC-…" required/><button className="button">Find order</button>
  </form>{id&&<aside className="panel"><h2>{ordersError?'Order lookup unavailable':orders===null?'Loading orders…':order?'Order found':'Order reference unavailable'}</h2>{ordersError?<p role="alert">{ordersError}</p>:order?<><p>{order.id} · {money(order.total)} · <span className="order-status">{order.status}</span></p>{order.items.map(item=><p key={item.id}>{item.title} × {item.quantity}</p>)}</>:orders!==null&&<p>Check the reference and the account you used to place your order.</p>}</aside>}</div>}</div>;
}
function Enquiry({id}){
  const [title,description,label]=requests[id];
  const [params]=useSearchParams();
  const product=params.get('product');
  const pin=params.get('pin');
  const brief=product?[('Product: '+product.slice(0,120)),...(pin?['Delivery PIN: '+pin.slice(0,6)]:[])].join('\n')+'\n\n':'';
  const [complete,setComplete]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function submit(event){
    event.preventDefault();
    const form=event.currentTarget;
    setBusy(true);setError('');setComplete(false);
    try{
      await api('enquiries',{method:'POST',data:{...Object.fromEntries(new FormData(form)),kind:id}});
      form.reset();setComplete(true);
    }catch(problem){setError(problem.message);}
    finally{setBusy(false);}
  }
  return <div className="wrap"><Crumbs title={title}/><PageTitle label="Studio enquiries" title={title}>{description}</PageTitle><div className="split">
    <form className="form" onSubmit={submit}><Input label="Name" name="name" required maxLength={100} autoComplete="name"/><Input label="Email" name="email" type="email" required maxLength={254} autoComplete="email"/><label className="field">{label}<textarea key={brief} name="message" defaultValue={brief} required maxLength={5000}/></label><button className="button" disabled={busy}>{busy?'Sending…':'Send enquiry'}</button>{complete&&<p role="status">Your enquiry was saved for the studio.</p>}{error&&<p role="alert">{error}</p>}</form>
    <aside className="panel"><h2>{id==='gifting'?'Explore the collection':'From the studio'}</h2><Action to={id==='gifting'?'/collections':'/pages/our-story'} variant="outline">{id==='gifting'?'Shop sculptures':'Read our story'}</Action></aside>
  </div></div>;
}
const pageAliases={
  'about-us':'our-story','faq-1':'faq','return-and-refund':'returns','shipping-policy':'shipping','privacy-policy':'privacy','terms-of-use':'terms',
  'custom-sculpture-enquiry':'commissions','corporate-gifting-1':'gifting','order-status':'track-order','track-your-order':'track-order',
  'we-are-hiring':'careers','career-opportunities':'careers','store-information':'stores','projects-of-silaii':'projects',
  'artscape':'projects','collection-bundle':'build-your-bundle','rewards-page':'rewards','referrals-page':'rewards',
  'customer-account':'account','swym-share-wishlist':'wishlist','testimonial':'customer-stories','social-proof':'customer-stories',
  'empowering-innovation-creativity':'intellectual-property','enquiry':'contact',
};
function Rewards(){
  const {orders}=useShop();
  const [copied,setCopied]=useState(false);
  const points=(orders??[]).filter(order=>order.status==='delivered').reduce((sum,order)=>sum+Math.floor(order.total/100),0);
  return <div className="wrap"><PageTitle label="Account" title="Rewards &amp; Referrals">Preview rewards from orders marked delivered.</PageTitle><div className="split"><aside className="panel"><h2>{points} demo points</h2><p>Earn one demo point per ₹100 in a delivered order.</p><Action to="/account" variant="outline">Order history</Action></aside><aside className="panel"><h2>Share the store</h2><p>Copy a link to share Re Birth Creators.</p><button className="button outline" onClick={async()=>{try{await navigator.clipboard.writeText(window.location.origin);setCopied(true);}catch{window.prompt('Copy the storefront link',window.location.origin);}}}>Copy store link</button>{copied&&<p role="status">Store link copied.</p>}</aside></div></div>;
}
function Info(){
  const {id:rawId}=useParams();
  const {addMany,products}=useShop();
  const id=Object.hasOwn(pageAliases,rawId)?pageAliases[rawId]:rawId;
  if(studioPageIds.includes(id))return <StudioPage id={id}/>;
  if(id==='build-your-bundle')return <Bundle products={products} onAdd={addMany}/>;
  if(id==='rewards')return <Rewards/>;
  if(id==='account')return <Account/>;
  if(id==='wishlist')return <Wishlist/>;
  if(['sitemap','product-sitemap','collection-sitemap','blog-sitemap','article-sitemap','page-sitemap'].includes(id))return <SiteDirectory products={products} sections={[...menuLinks,...studioLinks,...servicesLinks.filter(([,url])=>url!=='/pages/sitemap'),['Contact','/pages/contact'],['FAQ','/pages/faq'],['Tracking','/pages/track-order'],['Shipping','/pages/shipping'],['Returns','/pages/returns'],['Privacy','/pages/privacy'],['Terms','/pages/terms'],['Account','/account'],['Wishlist','/wishlist'],['Shopping bag','/cart']]}/>;
  if(id==='track-order')return <Tracking/>;
  if(id==='faq')return <div className="wrap"><PageTitle label="Customer care" title="Frequently asked questions"/><section className="prose">{faq.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section></div>;
  if(Object.hasOwn(requests,id))return <Enquiry key={id} id={id}/>;
  if(!Object.hasOwn(editorial,id))return <Missing/>;
  const entry=editorial[id];
  return <div className="wrap"><Crumbs title={entry.title}/><PageTitle label={entry.label} title={entry.title}>{entry.intro}</PageTitle>
    {['our-story','studio'].includes(id)&&<img className="journal-image" src={asset('story')} alt="An artisan working on a sculpture"/>}
    <div className="prose">{entry.blocks.map(([title,copy])=><section key={title}><h2>{title}</h2><p>{copy}</p></section>)}{entry.action&&<Action to={entry.action[1]}>{entry.action[0]}</Action>}</div>
  </div>;
}
function Journal(){
  const {id}=useParams();
  if(!id)return <div className="wrap"><PageTitle label="Studio notes" title="Journal">Stories about sculpture, looking closely and living with art.</PageTitle><div className="journal-grid">{articles.map(a=><article key={a.id}><Link to={'/journal/'+a.id}><img src={asset(a.image)} alt=""/><h3>{a.title}</h3></Link><p>{a.intro}</p></article>)}</div></div>;
  const article=articles.find(a=>a.id===id);
  if(!article)return <Missing/>;
  return <div className="wrap"><Crumbs title={article.title}/><PageTitle label="Journal" title={article.title}>{article.intro}</PageTitle><img className="journal-image" src={asset(article.image)} alt=""/><div className="prose">{article.body.map(p=><p key={p}>{p}</p>)}<Action to="/journal" variant="outline">Back to journal</Action></div></div>;
}
function findProducts(products,query){
  const words=query.toLowerCase().trim().split(/\s+/);
  return products.filter(p=>{const haystack=[p.title,p.finish,p.description,...p.collections.map(id=>selectCategory(id)?.title)].join(' ').toLowerCase();return words.every(word=>haystack.includes(word));});
}
function SearchForm({initial='',preview=false}){
  const [query,setQuery]=useState(initial);
  const navigate=useNavigate();
  const {open,products}=useShop();
  const matches=query.trim()?findProducts(products,query):[];
  return <><form className="subscribe search-form" onSubmit={event=>{event.preventDefault();open(null);navigate('/search?q='+encodeURIComponent(query.trim()));}}><input type="search" aria-label="Search by subject, collection or finish" placeholder="Try “Ganesha”" value={query} onChange={event=>setQuery(event.target.value)} required/><button className="button">Search</button></form>
    {preview&&query.trim()&&<div aria-live="polite">{matches.length?matches.slice(0,6).map(p=><Link className="search-result" key={p.id} to={productUrl(p)} onClick={()=>open(null)}><img src={picture(p.image)} alt=""/><span>{p.title}</span><small>{money(p.price)}</small></Link>):<p className="result-note">No results.</p>}</div>}
  </>;
}
function SearchPage(){
  const {products}=useShop();
  const [params]=useSearchParams();
  const query=params.get('q')??'';
  const selection=query.trim()?findProducts(products,query):[];
  return <div className="wrap catalog"><PageTitle title="Search sculptures"/><SearchForm key={query} initial={query}/>{selection.length?<ProductGrid selection={selection}/>:<p className="result-note">{query?'No pieces match your search.':'Search by subject, collection or finish.'}</p>}</div>;
}
function Missing(){return <div className="wrap"><PageTitle title="Page unavailable"/><div className="empty"><Action to="/">Return home</Action></div></div>;}
const footerLinks=[
  ['Explore',[['Collections','/collections'],['Studio & projects','/pages/studio'],['Our story','/pages/our-story'],['Gifting','/pages/gifting'],['Journal','/journal'],...studioLinks,...servicesLinks]],
  ['Customer care',[['Contact','/pages/contact'],['FAQs','/pages/faq'],['Track an order','/pages/track-order'],['Shipping','/pages/shipping'],['Returns','/pages/returns'],['Privacy','/pages/privacy'],['Terms','/pages/terms']]],
];
function Footer(){
  const {notify}=useShop();
  return <footer className="footer"><div className="wrap footer-grid"><div><Brand/><p>Heritage-inspired sculpture for the spaces we live in.</p></div>{footerLinks.map(([title,links])=><div key={title}><h3>{title}</h3><div className="footer-links">{links.map(([name,to])=><Link key={to} to={to}>{name}</Link>)}</div></div>)}<div><h3>Studio notes</h3><p>Sign up for new collections and studio stories.</p><form className="subscribe" onSubmit={event=>{event.preventDefault();event.currentTarget.reset();notify('Email validated. Studio notes are a demo.');}}><input type="email" aria-label="Email for studio notes" placeholder="Email address" required/><button className="button light">Sign up</button></form></div></div><div className="wrap footer-bottom">© {new Date().getFullYear()} Re Birth Creators <span>India · INR ₹</span></div></footer>;
}

function Overlay({panel}){
  const {open}=useShop();
  const dialog=useRef(null);
  const {type,product}=panel;
  const titles={search:'Search sculptures',menu:'Explore',bag:'Shopping bag',quick:product?.title,zoom:product?.title};
  useEffect(()=>{dialog.current.showModal();},[]);
  return <dialog ref={dialog} className={type==='bag'?'drawer':type==='zoom'?'zoom-dialog':''} onCancel={event=>{event.preventDefault();open(null);}} onClick={event=>{if(event.target===event.currentTarget)open(null);}} aria-label={titles[type]}>
    <div className="dialog-interior">
      <div className="dialog-heading"><h2>{titles[type]}</h2><IconButton name="close" label="Close dialog" onClick={()=>open(null)}/></div>
      {type==='menu'&&<nav className="mobile-menu" aria-label="Mobile navigation">{[['All collections','/collections'],...menuLinks,...discovery.map(id=>[selectCategory(id).title,collectionUrl(id)]),['Wishlist','/wishlist'],['Account','/account']].map(([name,to])=><Link key={to} to={to}>{name}</Link>)}</nav>}
      {type==='search'&&<SearchForm preview/>}
      {type==='bag'&&<Bag drawer/>}
      {type==='zoom'&&<img src={picture(product.image)} alt={product.title}/>}
      {type==='quick'&&<div className="quick-layout"><img src={picture(product.image)} alt={product.title}/><div><p className="eyebrow">{product.finish}</p><p>{money(product.price)}</p><p>{product.description}</p><Purchase product={product}/><Link className="line-link" to={productUrl(product)} onClick={()=>open(null)}>Full product details →</Link></div></div>}
    </div>
  </dialog>;
}
function App(){
  const [saved,setSaved]=useStored('saved',[]);
  const [cart,setCart]=useStored('cart',{});
  const [recent,setRecent]=useStored('recent',[]);
  function recordView(id){setRecent(previous=>[id,...previous.filter(value=>value!==id)].slice(0,8));}
  const [orders,setOrders]=useState(null);
  const [ordersError,setOrdersError]=useState('');
  const [user,setUser]=useState(undefined);
  const [products,setProducts]=useState([]);
  const [catalogLoading,setCatalogLoading]=useState(true);
  const [catalogError,setCatalogError]=useState('');
  async function refreshCatalog(){
    setCatalogError('');
    try{setProducts(await api('catalog'));}
    catch(error){setCatalogError(error.message);}
    finally{setCatalogLoading(false);}
  }
  async function refreshOrders(){
    setOrdersError('');
    try{setOrders(await api('orders'));}
    catch(error){setOrdersError(error.message);}
  }
  useEffect(()=>{
    refreshCatalog();
    api('session').then(setUser).catch(()=>setUser(null));
  },[]);
  useEffect(()=>{
    setOrders(null);setOrdersError('');
    if(!user)return;
    let active=true;
    api('orders').then(data=>{if(active)setOrders(data);}).catch(error=>{if(active)setOrdersError(error.message);});
    return ()=>{active=false;};
  },[user]);
  async function authenticate(mode,details){
    const account=await api(mode,{method:'POST',data:details});
    setUser(account);
  }
  const [panel,setPanel]=useState(null);
  const [notice,setNotice]=useState(null);
  const {pathname,key,search}=useLocation();
  useEffect(()=>{setPanel(null);},[key]);
  useEffect(()=>{window.scrollTo(0,0);},[pathname]);
  useEffect(()=>{const title=document.querySelector('main h1')?.textContent;document.title=pathname==='/'?'Re Birth Creators — Sculpture & Objects':title+' | Re Birth Creators';},[pathname,search]);
  useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(null),3000);return ()=>clearTimeout(timer);},[notice]);
  const cartItems=products.filter(p=>cart[p.id]>0);
  const count=cartItems.reduce((sum,p)=>sum+cart[p.id],0);
  const total=cartItems.reduce((sum,p)=>sum+cart[p.id]*p.price,0);
  function notify(message){setNotice({message});}
  function open(type,product){setPanel(type?{type,product}:null);}
  function toggle(id){
    const active=saved.includes(id);
    setSaved(value=>active?value.filter(item=>item!==id):[...value,id]);
    notify(active?'Removed from wishlist':'Saved to wishlist');
  }
  function setQuantity(id,quantity){
    setCart(value=>{const next={...value};if(quantity)next[id]=quantity;else delete next[id];return next;});
  }
  function add(id,quantity,{drawer=true}={}){
    const product=products.find(item=>item.id===id);
    const limit=Math.min(20,product?.stock??0);
    if((cart[id]??0)>=limit){notify(limit?'Maximum available quantity is in your bag':'This piece is out of stock');return false;}
    setCart(value=>({...value,[id]:Math.min(limit,(value[id]??0)+quantity)}));
    if(drawer)open('bag');
    return true;
  }
  function addMany(ids){
    setCart(value=>{
      const next={...value};
      for(const id of ids){
        const limit=Math.min(20,products.find(item=>item.id===id)?.stock??0);
        if((next[id]??0)<limit)next[id]=(next[id]??0)+1;
      }
      return next;
    });
  }
  async function placeOrder(fields){
    const order=await api('orders',{method:'POST',data:{...fields,items:cartItems.map(p=>({id:p.id,quantity:cart[p.id],price:p.price}))}});
    setOrders(previous=>[order,...(previous??[]).filter(item=>item.id!==order.id)]);
    setCart({});
    refreshCatalog();
    return order;
  }
  return <shop.Provider value={{saved,cart,recent,recordView,cartItems,orders,ordersError,user,products,catalogLoading,count,total,notify,open,toggle,setQuantity,add,addMany,placeOrder,authenticate,refreshOrders}}>
    <a className="skip" href="#main">Skip to content</a><Header/><main id="main">{catalogError&&<div className="wrap" role="alert"><p>{catalogError} <button className="plain" onClick={refreshCatalog}>Reload catalog</button></p></div>}<Routes>
      <Route path="/" element={<Home/>}/><Route path="/collections/:id?" element={<Catalog/>}/><Route path="/products/:id" element={<Product/>}/>
      <Route path="/admin" element={<Admin user={user} refreshCatalog={refreshCatalog}/>}/><Route path="/cart" element={<Bag/>}/><Route path="/wishlist" element={<Wishlist/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/account" element={<Account/>}/>
      <Route path="/search" element={<SearchPage/>}/><Route path="/pages/:id" element={<Info/>}/><Route path="/journal/:id?" element={<Journal/>}/><Route path="/blogs/news/:id?" element={<Journal/>}/><Route path="*" element={<Missing/>}/>
    </Routes></main><Footer/>{panel&&<Overlay key={panel.type} panel={panel}/>}<div id="toast" role="status" className={notice?'show':''}>{notice?.message}</div>
  </shop.Provider>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
