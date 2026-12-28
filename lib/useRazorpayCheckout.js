"use client";

import { useState } from "react";
import { track } from "./track";

function loadRazorpay() {
  if (typeof window !== "undefined" && window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

// One Razorpay flow for everything: the reading at checkout (with add-ons or
// the Complete Pack) and each post-payment extra. The server prices the
// order from lib/products.js; the browser only says which items.
// buy() resolves to the list of unlocked item ids, or null if not paid.
export function useRazorpayCheckout({ reportId, name, onPaid }) {
  const [loading, setLoading] = useState(false);

  async function buy({ items, context = "checkout", input = null, reportId: overrideId }) {
    const rid = overrideId || reportId;
    setLoading(true);
    try {
      const orderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: rid, items, context, input }),
      });
      const data = await orderRes.json();
      if (!orderRes.ok || !data.order) {
        setLoading(false);
        return { error: data.error || "Could not start payment" };
      }
      await loadRazorpay();
      const sale = {
        currency: data.order.currency,
        value: data.order.amount / 100,
        items: items.map((id) => ({ item_id: id, item_name: id })),
      };
      track("begin_checkout", sale);

      return await new Promise((resolve) => {
        const rzp = new window.Razorpay({
          key: data.keyId,
          amount: data.order.amount,
          currency: data.order.currency,
          name: "Palmara",
          order_id: data.order.id,
          prefill: { name },
          theme: { color: "#7A1220" },
          handler: async function (response) {
            try {
              const verifyRes = await fetch("/api/payment/verify-payment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...response, reportId: rid }),
              });
              const result = await verifyRes.json();
              setLoading(false);
              if (result.verified) {
                track("purchase", { ...sale, transaction_id: data.order.id });
                onPaid?.(result.items || items, context);
                resolve({ items: result.items || items });
              } else resolve({ error: "Payment could not be verified" });
            } catch {
              setLoading(false);
              resolve({ error: "Payment could not be verified" });
            }
          },
          modal: {
            ondismiss: () => {
              setLoading(false);
              resolve(null);
            },
          },
        });
        rzp.open();
      });
    } catch (err) {
      console.error(err);
      setLoading(false);
      return { error: "Could not start payment" };
    }
  }

  // Kept for any caller still using the old signature.
  function payNow({ addonMantra = false } = {}) {
    return buy({ items: ["reading", ...(addonMantra ? ["mantra"] : [])] });
  }

  return { buy, payNow, loading };
}
