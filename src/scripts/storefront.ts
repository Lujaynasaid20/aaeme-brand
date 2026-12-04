import { audienceDefinitions, audienceName, categoryName, type Audience, type Category } from '../data/categories.ts';
import { icon, photo } from '../data/presentation.ts';
import { loadStore, saveStore, activeProducts, bagLines, totals, addToBag, placeDemoOrder, changeOrderStatus, slug, money, escapeHtml as e, categories, type Address, type CatalogItem, type OrderStatus } from '../data/store.ts';
import { renderPage, renderHeader, renderFooter, renderMoodBoard, addressFields, orderSummary, grid, orderCard, field, productLink, type Page } from '../components/storefront.ts';

let store=loadStore();
const page=document.querySelector<HTMLElement>('[data-page]')!.dataset.page as Page;
const params=new URLSearchParams(location.search);
const $=<T extends HTMLElement=HTMLElement>(selector:string)=>document.querySelector<T>(selector)!;
let uploadedImage:string|undefined;
let toastTimer:ReturnType<typeof setTimeout>;
function toast(message:string) { const el=$('#toast');el.textContent=message;el.classList.add('is-visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('is-visible'),3500); }
function syncShell() {$('#header-root').innerHTML=renderHeader(page,store);$('#footer-root').innerHTML=renderFooter(store);}
function persist() {if(!saveStore(store)) toast('Browser storage is full or unavailable. This change works for this visit only.');syncShell();}
function render() {
  const scrollY=window.scrollY;
  $('#page-content').innerHTML=renderPage(page,store,params); syncShell();
  if(page==='shop') {const form=$<HTMLFormElement>('#shop-filters');for(const name of ['query','category','audience','price','sort','collection']) {const input=form.elements.namedItem(name) as HTMLInputElement;if(params.has(name)) input.value=params.get(name)!;}filterShop();}
  window.scrollTo({top:scrollY,behavior:'instant'});
}
function closeMenu() {$('#main-nav').classList.remove('open');$('.mobile-menu').setAttribute('aria-expanded','false');$('.mobile-menu').setAttribute('aria-label','Open navigation');}
function openDialog(selector:string) {closeMenu();document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(d=>d.close());$<HTMLDialogElement>(selector).showModal();document.documentElement.style.overflow='hidden';}
function closeDialogs() {document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(d=>d.close());document.documentElement.style.overflow='';}
document.querySelectorAll<HTMLDialogElement>('dialog').forEach(d=>{
  d.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.documentElement.style.overflow='';});
  d.addEventListener('click',event=>{if(event.target!==d)return;const r=d.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)d.close();});
});
function filterShop() {
  const form=$<HTMLFormElement>('#shop-filters');if(!form)return;
  const data=new FormData(form);const query=String(data.get('query')||'').trim().toLowerCase();
  const collection=store.collections.find(c=>c.id===data.get('collection'));
  let items=activeProducts(store).filter(p=>(!query||`${p.name} ${categoryName(p.category)} ${p.description} ${p.colors.join(' ')}`.toLowerCase().includes(query))&&(!data.get('category')||p.category===data.get('category'))&&(!data.get('audience')||p.audiences.includes(data.get('audience') as Audience))&&(!collection||collection.productIds.includes(p.id))&&(!data.get('available')||p.stock>0));
  if(data.get('price')==='under50')items=items.filter(p=>p.price<50);
  if(data.get('price')==='50to100')items=items.filter(p=>p.price>=50&&p.price<=100);
  if(data.get('price')==='over100')items=items.filter(p=>p.price>100);
  if(data.get('sort')==='low')items.sort((a,b)=>a.price-b.price);
  if(data.get('sort')==='high')items.sort((a,b)=>b.price-a.price);
  if(data.get('sort')==='name')items.sort((a,b)=>a.name.localeCompare(b.name));
  $('#shop-results').innerHTML=items.length?grid(items,store):'<div class="page-empty"><h2>No pieces found.</h2><p>Try a different search or reset your filters.</p><button class="solid-button" data-reset-shop>Reset filters</button></div>';
  $('#shop-status').textContent=`${items.length} ${items.length===1?'piece':'pieces'}`;
  for(const name of ['query','category','audience','price','sort','collection']) {const value=String(data.get(name)||'');if(value)params.set(name,value);else params.delete(name);}
  history.replaceState(null,'',location.pathname+(params.size?'?'+params.toString():''));
}
function search() {
  const query=$<HTMLInputElement>('#global-search').value.trim().toLowerCase();
  const items=activeProducts(store).filter(p=>`${p.name} ${p.category} ${p.color}`.toLowerCase().includes(query));
  $('#search-results').innerHTML=items.length?items.map(p=>`<a class="search-result" href="${productLink(p.id)}">${photo(p)}<span>${e(p.name)}<small>${e(p.color)}</small></span><span>${money(p.price)}</span></a>`).join(''):'<p>No pieces found. Try shirt, gold, or beauty.</p>';
}
function formData(form:HTMLFormElement) {return new FormData(form);}
function addressFrom(form:HTMLFormElement):Address {
  const d=formData(form);const value=(name:string)=>String(d.get(name)||'').trim();
  return {id:value('id')||'address-'+Date.now(),label:value('label')||'Home',name:value('name'),phone:value('phone'),street:value('street'),city:value('city'),postal:value('postal'),country:value('country')};
}
function saveAddress(address:Address) {const index=store.profile.addresses.findIndex(a=>a.id===address.id);if(index>=0)store.profile.addresses[index]=address;else store.profile.addresses.push(address);}
function openProductEditor(id:string) {
  const p=store.catalog.find(p=>p.id===id);uploadedImage=p?.imageData;
  $('#editor-title').textContent=p?'Edit product':'Add a product';
  $('#editor-body').innerHTML=`<form id="admin-product-form"><input type="hidden" name="id" value="${e(p?.id||'')}"><div class="form-grid">${field('Product name','name',p?.name||'','text',true,'maxlength="100"')}${field('Price (USD)','price',String(p?.price??0),'number',true,'min="0" max="100000" step="0.01"')}${field('Stock quantity (demo)','stock',String(p?.stock??10),'number',true,'min="0" max="100000" step="1"')}<label class="form-field"><span>Category</span><select name="category">${categories.map(c=>`<option value="${c}" ${c===p?.category?'selected':''}>${e(categoryName(c))}</option>`).join('')}</select></label>${field('Sizes, separated by commas','sizes',p?.sizes.join(', ')||'S, M, L','text',true,'maxlength="100"')}${field('Colors, separated by commas','colors',p?.colors.join(', ')||'Ivory, Black','text',true,'maxlength="150"')}<label class="form-field"><span>Label</span><select name="tag"><option value="">None</option><option value="NEW" ${p?.tag==='NEW'?'selected':''}>New</option><option value="THE EDIT" ${p?.tag==='THE EDIT'?'selected':''}>The edit</option></select></label><label class="form-field"><span>Sample photograph</span><select name="photoIndex">${store.catalog.filter(x=>x.photoIndex>=0).slice(0,8).map(x=>`<option value="${x.photoIndex}" ${x.photoIndex===p?.photoIndex?'selected':''}>${e(x.name)}</option>`).join('')}</select></label></div><fieldset class="audience-editor"><legend>Shop for</legend><p>Select all applicable groups. For non-wearable items, select the intended users.</p><div class="audience-editor-options">${audienceDefinitions.map(a=>`<label class="checkbox-field"><input type="checkbox" name="audiences" value="${a.id}" ${p?.audiences.includes(a.id)?'checked':''}>${a.name}</label>`).join('')}</div></fieldset><label class="form-field"><span>Description</span><textarea name="description" required maxlength="600" rows="3">${e(p?.description||'')}</textarea></label><label class="form-field"><span>Or upload a product image (PNG, JPG, WebP; up to 1 MB)</span><input type="file" id="product-image-file" accept="image/png,image/jpeg,image/webp"><small id="image-status">${p?.imageData?'An uploaded image is currently saved.':'Sample photography will be used unless you upload an image.'}</small></label><label class="checkbox-field"><input type="checkbox" name="active" ${p?.active!==false?'checked':''}>Visible in the storefront</label><p id="product-editor-status" class="form-status" role="alert"></p><button class="solid-button" type="submit">Save product</button></form>`;
  openDialog('#editor-dialog');
}
function openCollectionEditor(id:string) {
  const c=store.collections.find(c=>c.id===id);
  $('#editor-title').textContent=c?'Edit collection':'Add a collection';
  $('#editor-body').innerHTML=`<form id="admin-collection-form"><input type="hidden" name="id" value="${e(c?.id||'')}">${field('Collection name','name',c?.name||'','text',true,'maxlength="80"')}<label class="form-field"><span>Description</span><textarea name="description" required maxlength="250" rows="3">${e(c?.description||'')}</textarea></label><fieldset class="collection-product-options"><legend>Pieces in this collection</legend>${store.catalog.map(p=>`<label class="checkbox-field"><input type="checkbox" name="productIds" value="${e(p.id)}" ${c?.productIds.includes(p.id)?'checked':''}>${e(p.name)}${p.active?'':' (hidden)'}</label>`).join('')}</fieldset><p class="form-status" id="collection-status" role="alert"></p><button class="solid-button" type="submit">Save collection</button></form>`;
  openDialog('#editor-dialog');
}
document.addEventListener('click',event=>{
  const target=(event.target as Element).closest<HTMLElement>('button,a');if(!target)return;
  if(target.hasAttribute('data-close')){closeDialogs();return;}
  if(target.matches('.mobile-menu')) {const open=$('#main-nav').classList.toggle('open');target.setAttribute('aria-expanded',String(open));target.setAttribute('aria-label',open?'Close navigation':'Open navigation');return;}
  if(target.hasAttribute('data-open-search')) {search();openDialog('#search-dialog');$<HTMLInputElement>('#global-search').focus();return;}
  if(target.hasAttribute('data-info')) {
    $('#info-title').textContent=target.dataset.info==='care'?'A little care goes a long way.':'Shipping & returns';
    $('#info-body').innerHTML=target.dataset.info==='care'?'<p>Always follow the care label on clothing. Store jewelry separately and keep it dry. Check beauty packaging for ingredients, usage and expiry information.</p>':'<p>This is a hackathon frontend. Delivery rates are illustrative and no real orders, deliveries or returns are processed. Final policies will accompany the live store.</p>';
    openDialog('#info-dialog');return;
  }
  if(target.dataset.favorite) {
    const id=target.dataset.favorite;const exists=store.favorites.includes(id);
    store.favorites=exists?store.favorites.filter(x=>x!==id):[...store.favorites,id];persist();
    if(page==='wishlist')render();else document.querySelectorAll<HTMLElement>('[data-favorite]').forEach(button=>{const p=store.catalog.find(p=>p.id===button.dataset.favorite);const saved=store.favorites.includes(button.dataset.favorite!);button.setAttribute('aria-pressed',String(saved));if(button.classList.contains('save-button'))button.setAttribute('aria-label',`${saved?'Remove':'Save'} ${p?.name} ${saved?'from':'to'} wishlist`);else button.innerHTML=icon('heart')+(saved?'Saved to wishlist':'Save to wishlist');});
    toast(exists?'Removed from your wishlist.':'Saved to your wishlist.');return;
  }
  if(target.dataset.homeMood) {
    const c=store.collections.find(c=>c.id===target.dataset.homeMood);if(!c)return;
    $('#home-board').innerHTML=renderMoodBoard(activeProducts(store).filter(p=>c.productIds.includes(p.id)).slice(0,3));
    document.querySelectorAll('[data-home-mood]').forEach(button=>button.setAttribute('aria-pressed',String(button===target)));
    $('#home-mood-description').innerHTML=`<strong>${e(c.name)}</strong><span>${e(c.description)}</span>`;
    $<HTMLAnchorElement>('#shop-mood').href='/collections/?collection='+encodeURIComponent(c.id);return;
  }
  if(target.dataset.gallery) {$('#gallery-main').classList.toggle('zoomed',target.dataset.gallery==='detail');document.querySelectorAll('[data-gallery]').forEach(b=>b.setAttribute('aria-pressed',String(b===target)));return;}
  if(target.hasAttribute('data-reset-shop')) {$<HTMLFormElement>('#shop-filters').reset();filterShop();return;}
  if(target.hasAttribute('data-bag-index')) {
    const i=Number(target.dataset.bagIndex);const item=store.bag[i];if(!item)return;
    const next=item.quantity+Number(target.dataset.change);const p=store.catalog.find(p=>p.id===item.id);
    const other=store.bag.filter((x,index)=>x.id===item.id&&index!==i).reduce((n,x)=>n+x.quantity,0);
    if(next<=0)store.bag.splice(i,1);else if(!p||next+other>p.stock||next>99){toast('That quantity is not available in demo stock.');return;}else item.quantity=next;
    persist();render();return;
  }
  if(target.hasAttribute('data-remove')) {store.bag.splice(Number(target.dataset.remove),1);persist();render();return;}
  if(target.dataset.editAddress) {
    const address=store.profile.addresses.find(a=>a.id===target.dataset.editAddress);if(!address)return;
    const form=$<HTMLFormElement>('#address-form');for(const [name,value] of Object.entries(address)){const input=form.elements.namedItem(name) as HTMLInputElement;if(input)input.value=value;}
    $('#address-form-title').textContent='Edit address';form.scrollIntoView({block:'start'});(form.elements.namedItem('label') as HTMLInputElement).focus();return;
  }
  if(target.dataset.deleteAddress) {store.profile.addresses=store.profile.addresses.filter(a=>a.id!==target.dataset.deleteAddress);persist();render();toast('Address removed.');return;}
  if(target.dataset.editProduct) {openProductEditor(target.dataset.editProduct);return;}
  if(target.dataset.deleteProduct) {
    if(!confirm('Delete this product from the local demo catalog? Existing order records will be kept.'))return;
    const id=target.dataset.deleteProduct;store.catalog=store.catalog.filter(p=>p.id!==id);store.collections.forEach(c=>{c.productIds=c.productIds.filter(x=>x!==id);});store.favorites=store.favorites.filter(x=>x!==id);persist();render();toast('Product deleted from this demo.');return;
  }
  if(target.dataset.editCollection){openCollectionEditor(target.dataset.editCollection);return;}
  if(target.dataset.deleteCollection){if(!confirm('Delete this collection? Its products will remain in the shop.'))return;store.collections=store.collections.filter(c=>c.id!==target.dataset.deleteCollection);persist();render();return;}
  if(target.dataset.viewOrder){const order=store.orders.find(o=>o.id===target.dataset.viewOrder);if(!order)return;$('#info-title').textContent=order.id;$('#info-body').innerHTML=orderCard(order,true);openDialog('#info-dialog');}
});
document.addEventListener('input',event=>{
  const input=event.target as HTMLInputElement;
  if(input.id==='global-search')search();
  if(input.closest('#shop-filters'))filterShop();
  if(input.name==='color'&&input.closest('#product-form'))$('#chosen-color').textContent=input.value;
  if(input.id==='admin-product-search') {let visible=0;document.querySelectorAll<HTMLElement>('[data-product-row]').forEach(row=>{row.hidden=!row.dataset.productRow!.includes(input.value.trim().toLowerCase());if(!row.hidden)visible++;});$('#admin-search-empty').hidden=visible>0;}
  input.removeAttribute('aria-invalid');input.parentElement?.querySelector('.field-error')?.remove();
});
document.addEventListener('change',async event=>{
  const input=event.target as HTMLInputElement;
  if(input.closest('#shop-filters'))filterShop();
  if(input.name==='delivery'&&page==='checkout')$('#checkout-totals').innerHTML=orderSummary(store,input.value);
  if(input.id==='saved-address') {const address=store.profile.addresses.find(a=>a.id===input.value);$('#checkout-address').innerHTML=addressFields(address);}
  if(input.dataset.orderStatus){changeOrderStatus(store,input.dataset.orderStatus,input.value as OrderStatus);persist();toast('Demo order status updated.');}
  if(input.id==='product-image-file') {
    const file=input.files?.[0];if(!file)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>1024*1024){$('#image-status').textContent='Choose a PNG, JPG or WebP image no larger than 1 MB.';input.value='';return;}
    const button=$<HTMLButtonElement>('#admin-product-form button[type="submit"]');button.disabled=true;
    try {uploadedImage=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(file);});$('#image-status').textContent=`${file.name} is ready to save.`;}catch{$('#image-status').textContent='The image could not be read. Try another file.';}finally{button.disabled=false;}
  }
});
document.addEventListener('reset',event=>{if((event.target as HTMLElement).id==='shop-filters')setTimeout(filterShop,0);});
document.addEventListener('invalid',event=>{
  const input=event.target as HTMLInputElement;input.setAttribute('aria-invalid','true');
  const label=input.closest('label');if(label&&!label.querySelector('.field-error')){const error=document.createElement('small');error.className='field-error';error.textContent=input.validationMessage;label.append(error);}
},true);
document.addEventListener('submit',event=>{
  const form=event.target as HTMLFormElement;event.preventDefault();const d=formData(form);const value=(name:string)=>String(d.get(name)||'').trim();
  if(form.getAttribute('id')==='product-form') {
    const error=addToBag(store,form.dataset.id!,value('size'),value('color'),Number(d.get('quantity')));
    $('#product-status').textContent=error||'Added to your shopping cart.';if(!error){persist();toast('Your piece is in the shopping cart.');}return;
  }
  if(form.getAttribute('id')==='newsletter-form'){$('#newsletter-message').textContent='Thanks for your interest. This is a preview; your email has not been sent or subscribed.';form.reset();return;}
  if(form.getAttribute('id')==='checkout-form') {
    const submit=form.querySelector<HTMLButtonElement>('button[type="submit"]')!;submit.disabled=true;submit.textContent='Creating demo order…';
    try {const address=addressFrom(form);const order=placeDemoOrder(store,address,value('email'),value('delivery'),value('payment'));if(d.get('saveAddress'))saveAddress(address);persist();location.assign('/checkout/?order='+encodeURIComponent(order.id));}
    catch(error){$('#checkout-status').textContent=(error as Error).message;submit.disabled=false;submit.textContent='Place demo order';}return;
  }
  if(form.getAttribute('id')==='profile-form'){store.profile={...store.profile,name:value('name'),email:value('email'),phone:value('phone')};persist();$('#profile-status').textContent='Your demo profile is saved.';return;}
  if(form.getAttribute('id')==='address-form'){saveAddress(addressFrom(form));persist();render();toast('Address saved to this demo account.');return;}
  if(form.getAttribute('id')==='settings-form') {
    store.settings={name:value('name'),tagline:value('tagline'),email:value('email'),standardShipping:Number(value('standardShipping')),expressShipping:Number(value('expressShipping'))};persist();$('#settings-status').textContent='Store settings saved on this device.';return;
  }
  if(form.getAttribute('id')==='admin-collection-form') {
    const ids=d.getAll('productIds').map(String);if(!ids.length){$('#collection-status').textContent='Choose at least one product.';return;}
    const id=value('id')||slug(value('name'))+'-'+Date.now().toString(36);
    const collection={id,name:value('name'),description:value('description'),productIds:ids};
    const index=store.collections.findIndex(c=>c.id===id);if(index>=0)store.collections[index]=collection;else store.collections.push(collection);
    persist();closeDialogs();render();toast('Collection saved.');return;
  }
  if(form.getAttribute('id')==='admin-product-form') {
    const sizes=value('sizes').split(',').map(x=>x.trim()).filter(Boolean);const colors=value('colors').split(',').map(x=>x.trim()).filter(Boolean);
    if(!sizes.length||!colors.length){$('#product-editor-status').textContent='Add at least one size and one color.';return;}
    const selectedAudiences=d.getAll('audiences').map(String).filter((a):a is Audience=>audienceDefinitions.some(x=>x.id===a));
    if(!selectedAudiences.length){$('#product-editor-status').textContent='Choose Women, Men, Kids, or a combination for this product.';return;}
    const id=value('id')||slug(value('name'))+'-'+Date.now().toString(36);const old=store.catalog.find(p=>p.id===id);
    const p:CatalogItem={id,name:value('name'),category:value('category') as Category,audiences:selectedAudiences,price:Number(value('price')),stock:Number(value('stock')),active:!!d.get('active'),sizes,colors,color:colors[0],description:value('description'),tag:value('tag'),photoIndex:Number(value('photoIndex')),image:'shirt',swatches:old?.swatches||[],...(uploadedImage?{imageData:uploadedImage}:{})};
    const index=store.catalog.findIndex(x=>x.id===id);if(index>=0)store.catalog[index]=p;else store.catalog.push(p);
    persist();closeDialogs();render();toast('Product saved to the demo storefront.');
  }
});
document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;if(document.querySelector('dialog[open]')){event.preventDefault();closeDialogs();}else{closeMenu();}});
let syncFrame=0;
window.addEventListener('storage',()=>{cancelAnimationFrame(syncFrame);syncFrame=requestAnimationFrame(()=>{store=loadStore();render();});});
render();
document.documentElement.dataset.appReady='true';
