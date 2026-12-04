const photos: Record<string, string> = {
  hero: '1539109136881-3be0616acf4b',
  clothing: '1483985988355-763728e1935b',
  jewelry: '1617038220319-276d3cfab638',
  beauty: '1608248543803-ba4f8c70ae0b',
  shirt: '1598554747436-c9293d6a588f',
  hoops: '1630019852942-f89202989a4d',
  lipstick: '1586495777744-4413f21062fa',
  dress: '1566174053879-31528523f8ae',
  necklace: '1599643477877-530eb83abc8e',
  serum: '1620916566398-39f1143ab7be',
  knit: '1434389677669-e08b4cac3105',
  story: '1441986300917-64674bd600d8',
};

/** Replace these illustrative photos with Aeme's own product photography before launch. */
export function imageUrl(name: string, width = 850) {
  if (!(name in photos)) throw new Error(`Unknown image: ${name}`);
  return `https://images.unsplash.com/photo-${photos[name]}?auto=format&fit=crop&w=${width}&q=85`;
}
