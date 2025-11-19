// import { NextResponse } from "next/server";
// import Stripe from "stripe";

// export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// const baseUrl =
//   process.env.NODE_ENV === "development"
//     ? "http://localhost:3000"
//     : process.env.NEXT_PUBLIC_SITE_URL;

// export async function POST(req: Request) {
//   try {
//     const { items } = await req.json();
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     const lineItems = items.map((item: any) => ({
//       price_data: {
//         currency: "usd",
//         product_data: {
//           name: item.name,
//           images: [item.image],
//         },
//         unit_amount: item.price * 100,
//       },
//       quantity: item.quantity,
//     }));

//     const session = await stripe.checkout.sessions.create({
//       payment_method_types: ["card"],
//       line_items: lineItems,
//       mode: "payment",
//       success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
//       cancel_url: `${baseUrl}`,
//     });

//     return NextResponse.json({
//       sessionId: session.id,
//     });
//   } catch (error) {
//     console.error("Error:", error);
//     return NextResponse.json(
//       { error: "Error creating checkout session" },
//       { status: 500 }
//     );
//   }
// }

//:

// import { NextResponse } from "next/server";
// import Stripe from "stripe";

// export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// const baseUrl =
//   process.env.NODE_ENV === "development"
//     ? "http://localhost:3000"
//     : process.env.NEXT_PUBLIC_SITE_URL;

// export async function POST(req: Request) {
//   try {
//     const { items } = await req.json();

//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     const lineItems = items.map((item: any) => ({
//       price_data: {
//         currency: "usd",
//         product_data: {
//           name: item.name,
//           images: [item.image],
//         },
//         unit_amount: item.price * 100,
//       },
//       quantity: item.quantity,
//     }));

//     const session = await stripe.checkout.sessions.create({
//       payment_method_types: ["card"],
//       line_items: lineItems,
//       mode: "payment",
//       success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
//       cancel_url: `${baseUrl}`,
//     });

//     // CHANGE IS HERE: Return the URL, not just the ID
//     return NextResponse.json({
//       url: session.url,
//     });
//   } catch (error) {
//     console.error("Error:", error);
//     return NextResponse.json(
//       { error: "Error creating checkout session" },
//       { status: 500 }
//     );
//   }
// }

import { NextResponse } from "next/server";
import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const baseUrl =
  process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : process.env.NEXT_PUBLIC_SITE_URL;

export async function POST(req: Request) {
  try {
    const { items } = await req.json();

    // 1. Prepare Line Items for Stripe Display
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const lineItems = items.map((item: any) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.name,
          images: [item.image],
        },
        unit_amount: item.price * 100,
      },
      quantity: item.quantity,
    }));

    // 2. Prepare Metadata for WooCommerce Order Creation
    // We create a minified version of the cart to store in metadata
    // (Stripe metadata has a 500-char limit, so we keep it small)
    const cartMetadata = items.map((item: any) => ({
      id: item.id, // This MUST be the WooCommerce Product ID
      qty: item.quantity,
    }));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}`,
      // THIS IS THE KEY PART:
      metadata: {
        cart_items: JSON.stringify(cartMetadata),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Error creating session" },
      { status: 500 }
    );
  }
}
