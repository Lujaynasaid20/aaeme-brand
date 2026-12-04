export const categoryDefinitions = [
  {id:'clothing',name:'Clothing',description:'Everyday layers, occasion wear and comfortable essentials.'},
  {id:'jewelry',name:'Jewelry',description:'Small details and finishing touches for your own style.'},
  {id:'beauty',name:'Beauty',description:'Color, care and everyday beauty rituals.'},
  {id:'phone-accessories',name:'Phone accessories',description:'Cases, straps, chargers and accessories for everyday devices.'},
  {id:'shoes',name:'Shoes',description:'Everyday footwear, occasion styles and smaller sizes.'},
  {id:'bags',name:'Bags',description:'Handbags, backpacks, travel bags and everyday carry.'},
  {id:'baby-maternity',name:'Baby & maternity',description:'Baby clothing, maternity wear and essentials for parents.'},
  {id:'home-textiles',name:'Home textiles',description:'Bedding, towels, cushions and soft details for your space.'},
  {id:'toys-games',name:'Toys & games',description:'Play, puzzles and games for different interests and ages.'},
  {id:'office-school-supplies',name:'Office & school supplies',description:'Stationery, organizers and essentials for work or learning.'},
  {id:'home-decor',name:'Home decor',description:'Decorative pieces and personal touches for your space.'},
  {id:'event-party-supplies',name:'Event & party supplies',description:'Celebration decorations, tableware and party accessories.'}
] as const;
export type Category = typeof categoryDefinitions[number]['id'];
export const categories: Category[] = categoryDefinitions.map(c=>c.id);
export const audienceDefinitions = [{id:'women',name:'Women'},{id:'men',name:'Men'},{id:'kids',name:'Kids'}] as const;
export type Audience = typeof audienceDefinitions[number]['id'];
export const audiences: Audience[] = audienceDefinitions.map(a=>a.id);
export const categoryName = (id:string) => categoryDefinitions.find(c=>c.id===id)?.name || id;
export const audienceName = (id:string) => audienceDefinitions.find(a=>a.id===id)?.name || id;

// Existing sample sizes describe adult pieces; child suitability is assigned explicitly in Admin.
export function defaultAudiences(id:string): Audience[] {
  return id==='evening-dress'?['women']:['women','men'];
}
export function normalizeAudiences(value:unknown,id:string): Audience[] {
  const selected=Array.isArray(value)?[...new Set(value.filter((a):a is Audience=>audiences.includes(a)))]:[];
  return selected.length?selected:defaultAudiences(id);
}
