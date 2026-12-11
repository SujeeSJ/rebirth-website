import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {categories} from '../catalog.js';
import {api} from './api.js';

const blank={id:'',title:'',stock:0,price:1,description:'',dimensions:'',image:0,finish:'Bronze finish',collections:[],active:true};
const transitions={received:['processing','cancelled'],processing:['shipped','cancelled'],shipped:['delivered'],delivered:[],cancelled:[]};
const formatPrice=value=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);

export function Admin({user,refreshCatalog}){
  const [tab,setTab]=useState('products');
  const [list,setList]=useState(null);
  const [editor,setEditor]=useState(null);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    if(user?.role!=='admin')return;
    let active=true;
    api('admin/'+tab).then(data=>{if(active)setList(data);}).catch(error=>{if(active)setMessage(error.message);});
    return ()=>{active=false;};
  },[user,tab]);
  if(user===undefined)return <div className="wrap section"><p>Checking your session…</p></div>;
  if(user?.role!=='admin')return <div className="wrap section"><h1>Store administration</h1><p>An administrator account is required.</p><Link className="line-link" to="/account">Go to account →</Link></div>;
  function switchTab(next){
    if(tab===next)return;
    setList(null);setEditor(null);setMessage('');setTab(next);
  }
  async function save(event){
    event.preventDefault();
    setBusy(true);setMessage('');
    try{
      const updated=await api('admin/products/'+encodeURIComponent(editor.id),{method:'PUT',data:editor});
      setList(previous=>editor.create?[...previous,updated]:previous.map(p=>p.id===updated.id?updated:p));
      setEditor(null);setMessage('Product saved.');
      await refreshCatalog();
    }catch(error){setMessage(error.message);}
    finally{setBusy(false);}
  }
  async function updateOrder(order,status){
    if(!status)return;
    setBusy(true);setMessage('');
    try{
      const updated=await api('admin/orders/'+order.id,{method:'PUT',data:{status}});
      setList(previous=>previous.map(o=>o.id===order.id?updated:o));
      setMessage('Order updated.');
    }catch(error){setMessage(error.message);}
    finally{setBusy(false);}
  }
  return <div className="wrap catalog"><div className="page-title"><p className="eyebrow">Re Birth Creators</p><h1>Store administration</h1></div>
    <div className="toolbar">
      <button disabled={busy} className={'button '+(tab==='products'?'':'outline')} onClick={()=>switchTab('products')}>Products</button>
      <button disabled={busy} className={'button '+(tab==='orders'?'':'outline')} onClick={()=>switchTab('orders')}>Orders</button>
      <button disabled={busy} className={'button '+(tab==='enquiries'?'':'outline')} onClick={()=>switchTab('enquiries')}>Enquiries</button>
    </div>
    {message&&<p className="result-note" role="status">{message}</p>}
    {list===null?<p>{message?'':'Loading…'}</p>:tab==='products'?<div className="split admin-split">
      <div><button className="button" disabled={busy} onClick={()=>setEditor({...blank,create:true})}>Add product</button>
        {list.map(p=><div className="cart-row" key={p.id}><img src={'/assets/object-'+p.image+'.webp'} alt=""/><div><h3>{p.title}</h3><p>{formatPrice(p.price)} · {p.stock} in stock · {p.active?'Visible':'Hidden'}</p></div><button className="button outline" disabled={busy} onClick={()=>setEditor({...p,originalStock:p.stock})}>Edit</button></div>)}
      </div>
      {editor&&<form className="form panel" onSubmit={save} key={editor.create?'new':editor.id}>
        <h2>{editor.create?'New product':'Edit product'}</h2>
        {[
          ['id','Product slug'],['title','Name'],['dimensions','Dimensions'],['price','Price (INR)'],['stock','Stock'],
        ].map(([name,label])=><label className="field" key={name}>{label}<input value={editor[name]} readOnly={name==='id'&&!editor.create} required type={['price','stock'].includes(name)?'number':'text'} min={name==='price'?1:0} pattern={name==='id'?'[a-z0-9]+(-[a-z0-9]+)*':undefined} onChange={event=>setEditor({...editor,[name]:event.target.type==='number'?event.target.valueAsNumber:event.target.value})}/></label>)}
        <label className="field">Description<textarea required value={editor.description} onChange={event=>setEditor({...editor,description:event.target.value})}/></label>
        <label className="field">Finish<select value={editor.finish} onChange={event=>setEditor({...editor,finish:event.target.value})}><option>Bronze finish</option><option>Stone finish</option></select></label>
        <label className="field">Catalog image<select value={editor.image} onChange={event=>setEditor({...editor,image:Number(event.target.value)})}>{Array.from({length:12},(_,i)=><option key={i} value={i}>Image {i+1}</option>)}</select></label>
        <img className="admin-image" src={'/assets/object-'+editor.image+'.webp'} alt="Selected product image"/>
        <fieldset className="admin-fieldset"><legend>Collections</legend>{categories.map(c=><label key={c.id}><input type="checkbox" checked={editor.collections.includes(c.id)} onChange={event=>setEditor({...editor,collections:event.target.checked?[...editor.collections,c.id]:editor.collections.filter(id=>id!==c.id)})}/>{c.title}</label>)}</fieldset>
        <label className="admin-check"><input type="checkbox" checked={editor.active} onChange={event=>setEditor({...editor,active:event.target.checked})}/>Visible in store</label>
        <div className="admin-actions"><button disabled={busy} className="button">Save product</button><button disabled={busy} type="button" className="button outline" onClick={()=>setEditor(null)}>Cancel</button></div>
      </form>}
    </div>:tab==='enquiries'?<div className="admin-orders">{list.length?list.map(entry=><article className="panel" key={entry.id}><h2>{entry.kind}</h2><p>{entry.name} · {entry.email}</p><p>{new Date(entry.created).toLocaleString()}</p><p style={{whiteSpace:"pre-wrap"}}>{entry.message}</p></article>):<p>No enquiries yet.</p>}</div>:<div className="admin-orders">{list.length?list.map(order=><article className="panel" key={order.id}>
      <h2>{order.id}</h2><p>{new Date(order.created).toLocaleString()} · {formatPrice(order.total)} · <span className="order-status">{order.status}</span></p>
      <p>{order.delivery.name} · {order.delivery.email}<br/>{order.delivery.address}, {order.delivery.city} {order.delivery.postal}</p>
      <ul>{order.items.map(item=><li key={item.id}>{item.title} × {item.quantity}</li>)}</ul>
      {transitions[order.status].length>0&&<label className="field">Update status<select disabled={busy} value="" onChange={event=>updateOrder(order,event.target.value)}><option value="">Choose a status</option>{transitions[order.status].map(status=><option key={status}>{status}</option>)}</select></label>}
    </article>):<p>No orders yet.</p>}</div>}
  </div>;
}
