const emit = (platform, eventName, payload) => {
  if (typeof window === "undefined") return;

  console.log(`[${platform}] ${eventName}`, payload);
};

export function trackViewContent(payload) {
  emit("Meta Pixel", "ViewContent", payload);
  emit("GA4", "view_content", payload);
}

export function trackInitiateCheckout(payload) {
  emit("Meta Pixel", "InitiateCheckout", payload);
  emit("GA4", "begin_checkout", payload);
}

export function trackPurchase(payload) {
  emit("Meta Pixel", "Purchase", payload);
  emit("GA4", "purchase", payload);
}

export function trackAddPaymentInfo(payload) {
  emit("Meta Pixel", "AddPaymentInfo", payload);
  emit("GA4", "add_payment_info", payload);
}
