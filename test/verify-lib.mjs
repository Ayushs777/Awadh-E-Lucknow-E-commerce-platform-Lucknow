import assert from 'assert';

function computeCouponDiscount(coupon, subtotal) {
  if (coupon.discountType === 'flat') {
    return Math.min(coupon.discountFlat || 0, subtotal);
  }
  return Math.round((subtotal * (coupon.discountPercentage || 0)) / 100);
}

// Flat coupon
assert.strictEqual(
  computeCouponDiscount({ discountType: 'flat', discountFlat: 500 }, 2000),
  500
);

// Flat coupon capped at subtotal
assert.strictEqual(
  computeCouponDiscount({ discountType: 'flat', discountFlat: 500 }, 300),
  300
);

// Percentage coupon
assert.strictEqual(
  computeCouponDiscount({ discountType: 'percentage', discountPercentage: 10 }, 1000),
  100
);

console.log('All lib verification checks passed.');
