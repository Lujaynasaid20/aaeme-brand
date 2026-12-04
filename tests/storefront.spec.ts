import { test, expect } from '@playwright/test';

test('filter the shop and choose a product size, color, and quantity', async ({page})=>{
  await page.goto('/shop/');
  await page.locator('select[name=category]').selectOption('clothing');
  await expect(page.locator('#shop-results .product-card')).toHaveCount(4);
  await page.locator('select[name=price]').selectOption('50to100');
  await expect(page.locator('#shop-results .product-card')).toHaveCount(2);
  await page.getByRole('link',{name:'View The Everyday Shirt',exact:true}).click();
  await page.getByRole('radio',{name:'M',exact:true}).check();
  await page.getByRole('radio',{name:'Sage',exact:true}).check();
  await page.getByRole('spinbutton',{name:'Quantity'}).fill('2');
  await page.getByRole('button',{name:'Add to shopping cart'}).click();
  await expect(page.locator('#product-status')).toContainText('Added');
  await page.goto('/cart/');
  await expect(page.locator('.cart-page-line')).toContainText('M · Sage');
  await expect(page.locator('.summary-total')).toContainText('$136.00');
  await page.getByRole('button',{name:'Increase quantity'}).click();
  await expect(page.locator('.summary-total')).toContainText('$204.00');
  await page.reload();
  await expect(page.locator('.summary-total')).toContainText('$204.00');
});

test('checkout creates a demo order and account delivery record',async({page})=>{
  await page.goto('/product/?id=gold-hoops');
  await page.getByRole('button',{name:'Add to shopping cart'}).click();
  await page.goto('/checkout/');
  for(const [name,value]of Object.entries({email:'demo@example.test',name:'Demo Shopper',phone:'0000000000',street:'12 Sample Road',city:'Sample City',postal:'00000',country:'Sample Country'}))await page.locator(`#checkout-form input[name=${name}]`).fill(value);
  await page.locator('input[name=saveAddress]').check();
  await page.getByRole('button',{name:'Place demo order'}).click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Your demo order is ready.');
  await expect(page.locator('.receipt')).toContainText('No real order was submitted or payment collected.');
  await page.goto('/account/');
  await expect(page.locator('.order-card')).toHaveCount(1);
  await page.goto('/account/?tab=addresses');
  await expect(page.locator('.address-card')).toContainText('12 Sample Road');
  await page.getByRole('button',{name:'Edit',exact:true}).click();
  await page.locator('#address-form input[name=label]').fill('Weekend home');
  await page.getByRole('button',{name:'Save address'}).click();
  await expect(page.locator('.address-card')).toContainText('Weekend home');
  await expect(page.locator('.address-card')).toHaveCount(1);
});

test('wishlist and global search handle saved and empty states',async({page})=>{
  await page.goto('/shop/');
  await page.getByRole('button',{name:'Save Solstice Hoops to wishlist'}).click();
  await page.goto('/wishlist/');
  await expect(page.locator('.product-card')).toHaveCount(1);
  await page.getByRole('button',{name:'Remove Solstice Hoops from wishlist'}).click();
  await expect(page.locator('.page-empty')).toContainText('A little room for favorites.');
  await page.getByRole('button',{name:'Search products'}).click();
  await page.locator('#global-search').fill('no-matching-piece');
  await expect(page.locator('#search-results')).toContainText('No pieces found.');
  await page.keyboard.press('Escape');
  await expect(page.locator('#search-dialog')).not.toBeVisible();
});

test('admin product and collection forms save records despite hidden ID fields',async({page})=>{
  await page.goto('/admin/?tab=products');
  await page.locator('[data-edit-product="linen-shirt"]').click();
  await page.locator('#admin-product-form input[name=price]').fill('75');
  await page.getByRole('button',{name:'Save product'}).click();
  await expect(page.locator('#editor-dialog')).not.toBeVisible();
  await page.goto('/product/?id=linen-shirt');
  await expect(page.locator('.product-page-price')).toHaveText('$75.00');
  await page.goto('/admin/?tab=collections');
  await page.getByRole('button',{name:'Add collection'}).click();
  await page.locator('#admin-collection-form input[name=name]').fill('Weekend edit');
  await page.locator('#admin-collection-form textarea').fill('A sample weekend collection.');
  await page.locator('#admin-collection-form input[value=linen-shirt]').check();
  await page.getByRole('button',{name:'Save collection'}).click();
  await page.goto('/collections/');
  await expect(page.locator('.collection-tile')).toContainText(['The everyday edit','After hours','Soft layers','The daily glow','Weekend edit']);
});

test('all pages fit a mobile viewport and navigation exposes account and admin',async({page})=>{
  await page.setViewportSize({width:375,height:900});
  for(const route of ['/','/shop/','/categories/','/collections/','/product/?id=linen-shirt','/wishlist/','/cart/','/checkout/','/account/','/about/','/admin/']){
    await page.goto(route);
    await expect(page.locator('#main')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.getByRole('button',{name:'Open navigation'}).click();
  await expect(page.locator('#main-nav').getByRole('link',{name:'My account'})).toBeVisible();
  await expect(page.locator('#main-nav').getByRole('link',{name:'Admin demo'})).toBeVisible();
});

test('categories expose women, men and kids and persist product audience assignments',async({page})=>{
  await page.goto('/categories/');
  await expect(page.locator('.category-entry')).toHaveCount(12);
  await expect(page.locator('#category-phone-accessories .category-audiences a')).toHaveCount(3);
  await page.locator('#category-shoes').getByRole('link',{name:/Shop Shoes for Kids/}).click();
  await expect(page.locator('select[name=category]')).toHaveValue('shoes');
  await expect(page.locator('select[name=audience]')).toHaveValue('kids');
  await expect(page.locator('.page-empty')).toContainText('No pieces found.');
  await page.goto('/admin/?tab=products');
  await page.locator('[data-edit-product="linen-shirt"]').click();
  await page.locator('#admin-product-form select[name=category]').selectOption('shoes');
  await page.locator('#admin-product-form input[name=audiences][value=women]').uncheck();
  await page.locator('#admin-product-form input[name=audiences][value=men]').uncheck();
  await page.locator('#admin-product-form input[name=audiences][value=kids]').check();
  await page.getByRole('button',{name:'Save product'}).click();
  await page.goto('/shop/?category=shoes&audience=kids');
  await expect(page.locator('#shop-results .product-card')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('#shop-results .product-card')).toHaveCount(1);
});
