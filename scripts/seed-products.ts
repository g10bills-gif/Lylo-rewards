import { getUncachableStripeClient } from '../server/stripeClient';

async function seedProducts() {
  console.log('Starting product seeding...');
  
  const stripe = await getUncachableStripeClient();

  const productsToCreate: Array<{
    name: string;
    description: string;
    images: string[];
    metadata: Record<string, string>;
    price: number;
  }> = [
    {
      name: 'Sea Moss Gel - Original',
      description: 'Premium wildcrafted sea moss gel, rich in 92 essential minerals. Supports immune health, digestion, and natural energy.',
      images: ['https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?w=800'],
      metadata: {
        category: 'supplements',
        featured: 'true',
        weight: '16oz',
      },
      price: 3999,
    },
    {
      name: 'Sea Moss Gel - Elderberry',
      description: 'Wildcrafted sea moss infused with elderberry for enhanced immune support. Delicious berry flavor.',
      images: ['https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=800'],
      metadata: {
        category: 'supplements',
        featured: 'false',
        weight: '16oz',
      },
      price: 4499,
    },
    {
      name: 'Sea Moss Capsules',
      description: 'Convenient sea moss capsules for on-the-go wellness. 60 capsules per bottle, 500mg each.',
      images: ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800'],
      metadata: {
        category: 'supplements',
        featured: 'true',
        weight: '60 capsules',
      },
      price: 2999,
    },
    {
      name: 'Herbal Wellness Bundle',
      description: 'Complete wellness package including sea moss gel, herbal tea blend, and wellness guide.',
      images: ['https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800'],
      metadata: {
        category: 'bundles',
        featured: 'true',
        includes: 'Sea Moss Gel, Herbal Tea, Wellness Guide',
      },
      price: 6999,
    },
    {
      name: 'Turmeric & Ginger Supplement',
      description: 'Anti-inflammatory blend of organic turmeric and ginger root. Supports joint health and digestion.',
      images: ['https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=800'],
      metadata: {
        category: 'supplements',
        featured: 'false',
        weight: '90 capsules',
      },
      price: 2499,
    },
  ];

  for (const item of productsToCreate) {
    try {
      const existingProducts = await stripe.products.search({
        query: `name:'${item.name}'`,
      });

      if (existingProducts.data.length > 0) {
        console.log(`Product "${item.name}" already exists, skipping...`);
        continue;
      }

      const product = await stripe.products.create({
        name: item.name,
        description: item.description,
        images: item.images,
        metadata: item.metadata,
      });

      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: item.price,
        currency: 'usd',
      });

      console.log(`Created: ${item.name} (${product.id}) with price ${price.id} - $${(item.price / 100).toFixed(2)}`);
    } catch (error: any) {
      console.error(`Error creating ${item.name}:`, error.message);
    }
  }

  console.log('Product seeding complete!');
}

seedProducts().catch(console.error);
