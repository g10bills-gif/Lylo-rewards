import { getUncachableStripeClient } from '../server/stripeClient';

async function seedSubscription() {
  console.log('Creating L.Y.L.O membership subscription...');
  
  const stripe = await getUncachableStripeClient();

  const existingProducts = await stripe.products.search({
    query: `name:'L.Y.L.O Wellness Membership'`,
  });

  if (existingProducts.data.length > 0) {
    console.log('Subscription product already exists!');
    const existingProduct = existingProducts.data[0];
    const prices = await stripe.prices.list({ product: existingProduct.id, active: true });
    console.log(`Product ID: ${existingProduct.id}`);
    if (prices.data.length > 0) {
      console.log(`Price ID: ${prices.data[0].id}`);
    }
    return;
  }

  const product = await stripe.products.create({
    name: 'L.Y.L.O Wellness Membership',
    description: 'Monthly wellness membership with exclusive benefits: daily wellness tips, recipe library, community access, member discounts, and personalized wellness tracking.',
    metadata: {
      category: 'subscription',
      featured: 'true',
      trial_days: '30',
    },
  });

  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: 199,
    currency: 'usd',
    recurring: {
      interval: 'month',
    },
  });

  console.log('Subscription created successfully!');
  console.log(`Product ID: ${product.id}`);
  console.log(`Price ID: ${price.id}`);
  console.log('Price: $1.99/month with 30-day free trial');
}

seedSubscription().catch(console.error);
