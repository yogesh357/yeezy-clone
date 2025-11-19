import { createOrder } from "@/actions/products";
import { NextResponse } from "next/server";
import Stripe from "stripe";
// import { createOrder } from "@/lib/woocommerce"; // Update path if your file is elsewhere

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const { sessionId } = await req.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: "Missing Session ID" },
        { status: 400 }
      );
    }

    // 1. Retrieve the session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    // 2. Check if it is actually paid
    if (session.payment_status !== "paid") {
      return NextResponse.json(
        { error: "Payment not verified" },
        { status: 400 }
      );
    }

    // 3. Check if we have the cart data we stored earlier
    if (!session.metadata || !session.metadata.cart_items) {
      return NextResponse.json(
        { error: "No cart data found in session" },
        { status: 400 }
      );
    }

    // 4. Parse Customer Details from Stripe
    const customerDetails = session.customer_details;
    const nameParts = customerDetails?.name?.split(" ") || ["Guest", ""];
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ") || ""; // Handles names with multiple spaces

    // 5. Parse Line Items from Metadata
    const cartItems = JSON.parse(session.metadata.cart_items);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const line_items = cartItems.map((item: any) => ({
      product_id: item.id,
      quantity: item.qty,
    }));

    // 6. Construct the WooCommerce Order Object
    const orderData = {
      payment_method: "stripe",
      payment_method_title: "Credit Card (Stripe)",
      set_paid: true,
      billing: {
        first_name: firstName,
        last_name: lastName,
        address_1: customerDetails?.address?.line1 || "",
        address_2: customerDetails?.address?.line2 || "",
        city: customerDetails?.address?.city || "",
        state: customerDetails?.address?.state || "",
        postcode: customerDetails?.address?.postal_code || "",
        country: customerDetails?.address?.country || "",
        email: customerDetails?.email || "",
        phone: customerDetails?.phone || "",
      },
      shipping: {
        first_name: firstName,
        last_name: lastName,
        address_1: customerDetails?.address?.line1 || "",
        address_2: customerDetails?.address?.line2 || "",
        city: customerDetails?.address?.city || "",
        state: customerDetails?.address?.state || "",
        postcode: customerDetails?.address?.postal_code || "",
        country: customerDetails?.address?.country || "",
      },
      line_items: line_items,
    };

    // 7. Send to WooCommerce
    const newOrder = await createOrder(orderData);

    // 8. Return success
    return NextResponse.json({
      success: true,
      orderId: newOrder.id,
    });
  } catch (error) {
    console.error("Verify API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error creating order" },
      { status: 500 }
    );
  }
}
