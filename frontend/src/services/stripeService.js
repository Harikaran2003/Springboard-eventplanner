import { loadStripe } from '@stripe/stripe-js';

// Make sure to add your publishable key here
const STRIPE_PUBLISHABLE_KEY = 'pk_test_51SZuC7He2AFU9p6bZzyrYVmAZJF2XIh6GUxJvmOnd4FiDkxzxUxR7g7r1ZredzoTWo6yw9oJXxvBLPe51ja34KOT009SVR4I21';

let stripePromise;

export const getStripe = () => {
  if (!stripePromise) {
    stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
  }
  return stripePromise;
};

export default { getStripe };