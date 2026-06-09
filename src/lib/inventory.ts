import { Product } from "@/models/Product";

export interface OrderLineItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  variantSku?: string;
}

export async function validateAndBuildOrderItems(
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    selectedSize?: string;
    selectedColor?: string;
    variantSku?: string;
  }>
): Promise<{ ok: true; items: OrderLineItem[]; subtotal: number } | { ok: false; error: string }> {
  let calculatedSubtotal = 0;
  const validatedItems: OrderLineItem[] = [];

  for (const item of items) {
    const dbProduct = await Product.findById(item.id);
    if (!dbProduct) {
      return { ok: false, error: `Product ${item.name} not found.` };
    }

    let itemPrice = dbProduct.price;
    const selectedSize = item.selectedSize;
    const selectedColor = item.selectedColor;

    if (dbProduct.variants && dbProduct.variants.length > 0) {
      const variant = dbProduct.variants.find(
        (v: { size?: string; color?: string; stock: number; price?: number }) =>
          v.size === selectedSize && v.color === selectedColor
      );
      if (!variant) {
        return {
          ok: false,
          error: `Selected variant (Size: ${selectedSize || "N/A"}, Color: ${selectedColor || "N/A"}) for "${dbProduct.name}" is not available.`,
        };
      }
      if (variant.stock < item.quantity) {
        return {
          ok: false,
          error: `Sorry, "${dbProduct.name}" in Size: ${selectedSize}, Color: ${selectedColor} does not have enough stock.`,
        };
      }
      if (variant.price !== undefined && variant.price !== null) {
        itemPrice = variant.price;
      }
    } else if (dbProduct.stock < item.quantity) {
      return { ok: false, error: `Sorry, "${dbProduct.name}" does not have enough stock.` };
    }

    calculatedSubtotal += itemPrice * item.quantity;
    validatedItems.push({
      id: dbProduct._id.toString(),
      name: dbProduct.name,
      price: itemPrice,
      image: dbProduct.image,
      category: dbProduct.category,
      quantity: item.quantity,
      selectedSize,
      selectedColor,
      variantSku: item.variantSku || "",
    });
  }

  return { ok: true, items: validatedItems, subtotal: calculatedSubtotal };
}

export async function decrementStockItems(
  items: Pick<OrderLineItem, "id" | "name" | "quantity" | "selectedSize" | "selectedColor">[]
): Promise<{ ok: true } | { ok: false; error: string; decremented: typeof items }> {
  const decremented: typeof items = [];

  for (const item of items) {
    if (item.selectedSize || item.selectedColor) {
      const updateResult = await Product.updateOne(
        {
          _id: item.id,
          variants: {
            $elemMatch: {
              size: item.selectedSize,
              color: item.selectedColor,
              stock: { $gte: item.quantity },
            },
          },
        },
        {
          $inc: {
            "variants.$.stock": -item.quantity,
            stock: -item.quantity,
          },
        }
      );
      if (updateResult.modifiedCount === 0) {
        return {
          ok: false,
          error: `Product "${item.name}" (Size: ${item.selectedSize}, Color: ${item.selectedColor}) is out of stock. Please try again.`,
          decremented,
        };
      }
    } else {
      const updateResult = await Product.updateOne(
        { _id: item.id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (updateResult.modifiedCount === 0) {
        return {
          ok: false,
          error: `Product "${item.name}" is out of stock. Please try again.`,
          decremented,
        };
      }
    }
    decremented.push(item);
  }

  return { ok: true };
}

export async function restoreStockItems(
  items: Pick<OrderLineItem, "id" | "quantity" | "selectedSize" | "selectedColor">[]
): Promise<void> {
  for (const item of items) {
    if (item.selectedSize || item.selectedColor) {
      await Product.updateOne(
        {
          _id: item.id,
          variants: {
            $elemMatch: {
              size: item.selectedSize,
              color: item.selectedColor,
            },
          },
        },
        {
          $inc: {
            "variants.$.stock": item.quantity,
            stock: item.quantity,
          },
        }
      );
    } else {
      await Product.updateOne({ _id: item.id }, { $inc: { stock: item.quantity } });
    }
  }
}
