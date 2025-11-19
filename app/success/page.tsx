"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/hooks/use-cart"; // Assuming you have this

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { clearCart } = useCart(); // Logic to clear cart
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!sessionId) return;

    const verifyPayment = async () => {
      try {
        const res = await fetch("/api/verify-session", {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        });

        if (res.ok) {
          setStatus("success");
          clearCart(); // CLEAR THE CART NOW
        } else {
          setStatus("error");
        }
      } catch (err) {
        setStatus("error");
      }
    };

    verifyPayment();
  }, [sessionId, clearCart]);

  if (status === "loading") return <p>Verifying your payment...</p>;
  if (status === "error")
    return <p>Something went wrong verifying your order.</p>;

  return (
    <div className="p-10 text-center">
      <h1 className="text-2xl font-bold text-green-600">Thank you!</h1>
      <p>Your order has been placed successfully in our system.</p>
    </div>
  );
}
