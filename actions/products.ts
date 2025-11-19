"use server";
import WooCommerceRestApi from "woocommerce-rest-ts-api";

const WooCommerce = new WooCommerceRestApi({
  url: "http://yeezy.local/",
  consumerKey: process.env.WC_CONSUMER_KEY as string,
  consumerSecret: process.env.WC_CONSUMER_SECRET as string,
  version: "wc/v3",
});

export const getProducts = async () => {
  const products = await WooCommerce.get("products");
  return products.data;
};

export const getProduct = async (id: string) => {
  const product = await WooCommerce.get("products", {
    id: parseInt(id),
  });
  return product.data;
};

export const createOrder = async (data: any) => {
  try {
    const response = await WooCommerce.post("orders", data);
    return response.data;
  } catch (error) {
    console.error("WooCommerce Order Error:", error);
    throw new Error("Failed to create order in WooCommerce");
  }
};
