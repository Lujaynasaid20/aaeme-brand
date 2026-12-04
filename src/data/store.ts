import { products } from './products.ts';
import { categories, defaultAudiences, normalizeAudiences, type Category, type Audience } from './categories.ts';

export { categories } from './categories.ts';
export type { Category, Audience } from './categories.ts';
export type CatalogItem = Omit<typeof products[number], 'category'> & { category: Category; audiences: Audience[]; photoIndex: number; colors: string[]; stock: number; active: boolean; imageData?: string };
export type BagItem = { id: string; size: string; quantity: number; color?: string };
export type Collection = { id: string; name: string; description: string; productIds: string[] };
export type Address = { id: string; label: string; name: string; street: string; city: string; postal: string; country: string; phone: string };
export type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
export type Order = { id: string; date: string; status: OrderStatus; customer: string; email: string; address: Address; items: { id: string; name: string; size: string; color: string; quantity: number; price: number }[]; subtotal: number; shipping: number; total: number; delivery: string; payment: string; inventoryReserved: boolean };
export type Profile = { name: string; email: string; phone: string; addresses: Address[] };
export type Settings = { name: string; tagline: string; email: string; standardShipping: number; expressShipping: number };
export type Store = { catalog: CatalogItem[]; collections: Collection[]; bag: BagItem[]; favorites: string[]; orders: Order[]; profile: Profile; settings: Settings };
export const statuses: OrderStatus[] = ['Processing','Shipped','Delivered','Cancelled'];
export const money = (value: number) => new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' }).format(value);
export const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

export function createStore(): Store {
  const extraColors:Record<string,string[]>={clothing:['Sage','Black'],jewelry:['Silver'],beauty:['Warm nude']};
  const catalog:CatalogItem[] = products.map((p,i) => ({...p,category:p.category as Category,audiences:defaultAudiences(p.id),sizes:[...p.sizes],swatches:[...p.swatches],photoIndex:i,colors:[p.color,...(extraColors[p.category]||[])].filter((x,i,a)=>a.indexOf(x)===i),stock:i===7?0:12+i*2,active:true}));
  return {
    catalog, bag:[], favorites:[], orders:[],
    collections:[
      {id:'everyday',name:'The everyday edit',description:'Easy layers and finishing touches for your kind of day.',productIds:['linen-shirt','gold-hoops','lip-color']},
      {id:'after-hours',name:'After hours',description:'A simple silhouette, a little gold, and somewhere to go.',productIds:['evening-dress','layered-necklace','lip-color']},
      {id:'soft-layers',name:'Soft layers',description:'Relaxed shirts, city tailoring, and the knits you reach for.',productIds:['linen-shirt','soft-knit','tailored-jacket']},
      {id:'daily-glow',name:'The daily glow',description:'Soft color and small rituals to make the morning yours.',productIds:['daily-serum','lip-color','gold-hoops']}
    ],
    profile:{name:'',email:'',phone:'',addresses:[]},
    settings:{name:'Aeme',tagline:'A little more you.',email:'hello@example.test',standardShipping:0,expressShipping:8}
  };
}
const keys = {catalog:'aeme-catalog-v1',collections:'aeme-collections-v1',bag:'aeme-bag',favorites:'aeme-favorites',orders:'aeme-demo-orders-v1',profile:'aeme-profile-v1',settings:'aeme-settings-v1'} as const;
export function loadStore(): Store {
  const store = createStore();
  for (const [property,key] of Object.entries(keys)) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || 'null');
      if (value !== null && (Array.isArray(store[property as keyof Store]) ? Array.isArray(value) : typeof value==='object' && !Array.isArray(value))) (store as unknown as Record<string,unknown>)[property]=value;
    } catch { /* A damaged browser entry falls back to sample data. */ }
  }
  store.catalog = store.catalog.filter(p=>p && typeof p.id==='string' && typeof p.name==='string' && categories.includes(p.category) && Number.isFinite(p.price) && p.price>=0 && Array.isArray(p.sizes) && p.sizes.length>0 && Array.isArray(p.colors) && p.colors.length>0 && Array.isArray(p.swatches) && Number.isFinite(p.stock)).map(p=>({...p,audiences:normalizeAudiences(p.audiences,p.id),stock:Math.max(0,Math.floor(p.stock)),photoIndex:Number.isInteger(p.photoIndex)?Math.max(0,Math.min(7,p.photoIndex)):0}));
  store.bag = store.bag.filter(i=>i && typeof i.id==='string' && typeof i.size==='string' && Number.isInteger(i.quantity) && i.quantity>0 && i.quantity<=99);
  store.favorites = [...new Set(store.favorites.filter(id=>typeof id==='string'))];
  store.settings = {...createStore().settings,...store.settings};
  store.profile = {...createStore().profile,...store.profile,addresses:Array.isArray(store.profile.addresses)?store.profile.addresses:[]};
  return store;
}
export function saveStore(store: Store): boolean {
  try { for(const [property,key] of Object.entries(keys)) localStorage.setItem(key,JSON.stringify(store[property as keyof Store])); return true; } catch { return false; }
}
export function activeProducts(store: Store) { return store.catalog.filter(p=>p.active); }
export function itemColor(item: BagItem, product: CatalogItem) { return item.color || product.color; }
export function bagLines(store: Store) {
  return store.bag.map((item,index)=> {
    const product=store.catalog.find(p=>p.id===item.id);
    const color=product?itemColor(item,product):'';
    const requested=store.bag.filter(i=>i.id===item.id).reduce((n,i)=>n+i.quantity,0);
    const valid=!!product && product.active && product.sizes.includes(item.size) && product.colors.includes(color) && product.stock>=requested;
    return {item,index,product,color,valid,total:product?product.price*item.quantity:0};
  });
}
export function totals(store: Store, delivery='standard') {
  const lines=bagLines(store); const subtotal=lines.reduce((sum,l)=>sum+l.total,0);
  const shipping=lines.length?(delivery==='express'?store.settings.expressShipping:store.settings.standardShipping):0;
  return {subtotal,shipping,total:subtotal+shipping,valid:lines.length>0 && lines.every(l=>l.valid)};
}
export function addToBag(store: Store, id:string, size:string, color:string, quantity=1): string | null {
  const product=store.catalog.find(p=>p.id===id && p.active);
  if(!product || !product.sizes.includes(size) || !product.colors.includes(color)) return 'Choose an available size and color.';
  const reserved=store.bag.filter(i=>i.id===id).reduce((sum,i)=>sum+i.quantity,0);
  if(quantity<1 || !Number.isInteger(quantity) || reserved+quantity>product.stock) return 'That quantity is not available in the demo inventory.';
  const existing=store.bag.find(i=>i.id===id && i.size===size && itemColor(i,product)===color);
  if((existing?.quantity || 0)+quantity>99) return 'You can add up to 99 of one variant.';
  if(existing) existing.quantity+=quantity; else store.bag.push({id,size,color,quantity});
  return null;
}
export function placeDemoOrder(store:Store, address:Address, email:string, delivery:string, payment:string): Order {
  const amount=totals(store,delivery);
  if(!amount.valid) throw Error('Review the unavailable items in your shopping cart before continuing.');
  // Inventory is shared across variants in this frontend sample catalog.
  for(const product of store.catalog) {
    const requested=store.bag.filter(i=>i.id===product.id).reduce((sum,i)=>sum+i.quantity,0);
    if(requested>product.stock) throw Error(`${product.name} has insufficient demo stock. Reduce its quantity.`);
  }
  const order:Order={id:`DEMO-${Date.now().toString(36).toUpperCase()}`,date:new Date().toISOString(),status:'Processing',customer:address.name,email,address:{...address},items:bagLines(store).map(l=>({id:l.product!.id,name:l.product!.name,size:l.item.size,color:l.color,quantity:l.item.quantity,price:l.product!.price})),subtotal:amount.subtotal,shipping:amount.shipping,total:amount.total,delivery,payment,inventoryReserved:true};
  for(const line of store.bag) store.catalog.find(p=>p.id===line.id)!.stock-=line.quantity;
  store.orders.unshift(order); store.bag=[];
  if(!store.profile.email) store.profile.email=email;
  if(!store.profile.name) store.profile.name=address.name;
  return order;
}
export function changeOrderStatus(store:Store,id:string,status:OrderStatus) {
  const order=store.orders.find(o=>o.id===id); if(!order || order.status==='Cancelled' || !statuses.includes(status)) return;
  if(status==='Cancelled' && order.inventoryReserved) {
    for(const line of order.items) { const product=store.catalog.find(p=>p.id===line.id); if(product) product.stock+=line.quantity; }
    order.inventoryReserved=false;
  }
  order.status=status;
}
export function slug(value:string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60) || 'piece'; }
