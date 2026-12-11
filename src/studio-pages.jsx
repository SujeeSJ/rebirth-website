import React,{useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {articles,categories} from '../catalog.js';

const image=name=>'/assets/'+name+'.webp';
const price=amount=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(amount);
const directories={
  stores:{title:'Visit the Studio',label:'In person',description:'Ask the studio about viewing a piece, meeting for a commission, or arranging a private appointment.',cards:[['Private viewings','Tell us which pieces you’d like to see and when you’re available.','story','/pages/contact'],['Installation consultations','Share photos and dimensions of your intended display space.','object-7','/pages/commissions']]},
  projects:{title:'Studio Projects',label:'Commissions',description:'Explore how scale, lighting and materials shape sculpture for a room or public space.',cards:[['Architectural studies','Temple towers, carved wheels and details drawn from Indian monuments.','object-7','/collections/monuments'],['Sculpture for an entrance','Start with the sightline, the plinth and the kind of welcome you want the piece to create.','object-4','/pages/commissions'],['Sculpture and light','Explore a suspended form framed by a geometric base.','object-8','/products/floating-meditation']]},
  events:{title:'Events & Exhibitions',label:'In person',description:'Browse studio stories, or enquire about a future exhibition or collaboration.',cards:[['Studio journal','Read about the work and the details that shape each piece.','story','/journal'],['Exhibition enquiries','Tell us about the venue, audience and dates.','object-2','/pages/contact']]},
  careers:{title:'Careers',label:'The studio',description:'Introduce yourself if your work spans sculpture, photography, design, writing, or retail.',cards:[['Studio and creative enquiries','Share your discipline, experience and a link to your portfolio.','story','/pages/apply']]},
  care:{title:'Sculpture Care',label:'Customer care',description:'Dust with a soft dry cloth. Keep pieces indoors unless their finish is rated for outdoor use. Lift a piece from the base and avoid harsh cleaners or prolonged moisture.',cards:[['Care questions','Ask about a specific material or finish.','object-0','/pages/contact']]},
  'intellectual-property':{title:'Intellectual Property',label:'The studio',description:'For questions about using Re Birth Creators imagery or collaborating on a design, contact the studio with a description of the intended use.',cards:[['Licensing enquiries','Include the image or design, where it will appear, and the expected duration.','story','/pages/contact']]},
  'customer-stories':{title:'Customer Stories',label:'The studio',description:'Have a Re Birth Creators piece in your space? Tell the studio about the piece and how you display it.',cards:[['Share your story','Include the piece name and what it means to you.','object-1','/pages/contact']]},
};
export const studioPageIds=Object.keys(directories);
function Title({title,label,description}){
  return <div className="page-title"><p className="eyebrow">{label}</p><h1>{title}</h1><p className="muted">{description}</p></div>;
}
export function StudioPage({id}){
  const {title,label,description,cards}=directories[id];
  return <div className="wrap"><Title {...{title,label,description}}/><div className="journal-grid">{cards.map(([name,copy,photo,to])=><article key={name}><Link to={to}><img src={image(photo)} alt=""/><h3>{name}</h3></Link><p>{copy}</p></article>)}</div></div>;
}
export function Bundle({onAdd,products}){
  const [selected,setSelected]=useState([]);
  const navigate=useNavigate();
  const total=products.reduce((sum,p)=>sum+(selected.includes(p.id)?p.price:0),0);
  return <div className="wrap catalog"><Title title="Build a Bundle" label="Gifting" description="Choose two or more pieces to add to your bag together."/>
    <form onSubmit={event=>{event.preventDefault();if(selected.length>=2){onAdd(selected);navigate('/cart');}}}>
      <div className="toolbar bundle-toolbar"><span aria-live="polite">{selected.length} selected · {price(total)}</span><button className="button" disabled={selected.length<2}>Add bundle to bag</button></div>
      <div className="product-grid">{products.map(p=><article className="product bundle-item" key={p.id}>
        <Link className="product-image" to={'/products/'+p.id}><img src={image('object-'+p.image)} alt={p.title} loading="lazy"/></Link>
        <label className="bundle-choice"><input type="checkbox" disabled={p.stock===0} checked={selected.includes(p.id)} onChange={event=>{const checked=event.target.checked;setSelected(previous=>checked?[...previous,p.id]:previous.filter(id=>id!==p.id));}}/><span>{p.title}<small>{price(p.price)}</small></span></label>
      </article>)}</div>
    </form>
  </div>;
}
export function SiteDirectory({sections,products}){
  const links=[
    ['Collections',[['All collections','/collections'],...categories.map(c=>[c.title,'/collections/'+c.id])]],
    ['Sculptures',products.map(p=>[p.title,'/products/'+p.id])],
    ['Journal',[['All articles','/journal'],...articles.map(a=>[a.title,'/journal/'+a.id])]],
    ['Studio and support',sections],
  ];
  return <div className="wrap"><Title label="Explore" title="Site Directory"/><div className="directory-grid">{links.map(([name,items])=><section key={name}><h2>{name}</h2><ul>{items.map(([label,url])=><li key={url}><Link to={url}>{label}</Link></li>)}</ul></section>)}</div></div>;
}
