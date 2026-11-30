
// @ts-check

/**
 * @typedef {import("../generated/api").CartPaymentMethodsTransformRunInput} CartPaymentMethodsTransformRunInput
 * @typedef {import("../generated/api").CartPaymentMethodsTransformRunResult} CartPaymentMethodsTransformRunResult
 */

// Change this value if your COD payment method has a different name.
const COD_PAYMENT_METHOD_NAME = "Cash on Delivery";

/**
 * @param {CartPaymentMethodsTransformRunInput} input
 * @returns {CartPaymentMethodsTransformRunResult}
 */
export function cartPaymentMethodsTransformRun(input) {
  const deliveryGroups = input.cart.deliveryGroups;

  // If the shipping address is not available, don't modify payment methods.
  if (
    deliveryGroups.length === 0 ||
    deliveryGroups.some((group) => !group.deliveryAddress?.countryCode)
  ) {
    return { operations: [] };
  }

  // Keep COD visible only when all delivery destinations are India.
  const isIndiaOrder = deliveryGroups.every(
    (group) => group.deliveryAddress?.countryCode === "IN"
  );

  if (isIndiaOrder) {
    return { operations: [] };
  }

  // Find the COD payment method using its name.
  const codPaymentMethod = input.paymentMethods.find(
    (method) =>
      method.name.trim().toLowerCase() ===
      COD_PAYMENT_METHOD_NAME.toLowerCase()
  );

  // If COD is not available, there is nothing to hide.
  if (!codPaymentMethod) {
    return { operations: [] };
  }

  return {
    operations: [
      {
        paymentMethodHide: {
          paymentMethodId: codPaymentMethod.id,
        },
      },
    ],
  };
}
