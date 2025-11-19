// "use client";
// import { useState } from "react";
// import { Button } from "./ui/button";
// import { useCart } from "@/hooks/use-cart";
// import { loadStripe } from "@stripe/stripe-js";

// type Props = {};

// const stripePromise = loadStripe(
//   process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
// );

// const Checkout = (props: Props) => {
//   const { items } = useCart();
//   const [loading, setLoading] = useState(false);

//   const onCheckout = async () => {
//     setLoading(true);
//     try {
//       const response = await fetch("/api/checkout", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           items,
//         }),
//       });

//       const { sessionId } = await response.json();
//       const stripe = await stripePromise;
//       // cast to any so TypeScript doesn't complain about missing method
//       // eslint-disable-next-line @typescript-eslint/no-explicit-any
//       const { error } = await (stripe as any).redirectToCheckout({ sessionId });
//       // const { error } = await (stripe as any).redirectToCheckout({ sessionId });
//       if (error) {
//         throw new Error(error.message);
//       }
//     } catch (error) {
//       console.error("Error:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="mt-6 grid gap-4">
//       <Button
//         size="lg"
//         className="w-full"
//         disabled={loading || items.length === 0}
//         onClick={onCheckout}
//       >
//         {loading ? "Processing..." : "Checkout"}
//       </Button>
//     </div>
//   );
// };

// export default Checkout;

"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import { useCart } from "@/hooks/use-cart";
// You can remove: import { loadStripe } from "@stripe/stripe-js";

type Props = {};

// You can remove the stripePromise logic here entirely for this specific flow

const Checkout = (props: Props) => {
  const { items } = useCart();
  const [loading, setLoading] = useState(false);

  const onCheckout = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items,
        }),
      });

      const data = await response.json();

      // MODERN APPROACH: Redirect using the URL from the backend
      if (data.url) {
        window.location.href = data.url;
      } else {
        console.error("No URL returned from checkout API");
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      // Note: If redirecting, setLoading(false) might not trigger before page unload,
      // but it is good practice to keep it in case of error.
      setLoading(false);
    }
  };

  return (
    <div className="mt-6 grid gap-4">
      <Button
        size="lg"
        className="w-full"
        disabled={loading || items.length === 0}
        onClick={onCheckout}
      >
        {loading ? "Processing..." : "Checkout"}
      </Button>
    </div>
  );
};

export default Checkout;
