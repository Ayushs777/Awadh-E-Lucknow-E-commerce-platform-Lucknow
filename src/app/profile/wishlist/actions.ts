"use server";

import connectToDatabase from "@/lib/mongodb";
import { Wishlist } from "@/models/Wishlist";
import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function toggleWishlist(slug: string) {
  try {
    const user = await currentUser();
    if (!user) {
      return { success: false, error: "You must be logged in to save items." };
    }

    const email = user.primaryEmailAddress?.emailAddress;
    if (!email) {
      return { success: false, error: "No email associated with account." };
    }

    await connectToDatabase();

    let wishlist = await Wishlist.findOne({ userEmail: email });

    if (!wishlist) {
      wishlist = await Wishlist.create({ userEmail: email, items: [slug] });
      revalidatePath(`/product/${slug}`);
      revalidatePath(`/profile/wishlist`);
      return { success: true, isWished: true };
    }

    const isWished = wishlist.items.includes(slug);
    if (isWished) {
      wishlist.items = wishlist.items.filter((item: string) => item !== slug);
    } else {
      wishlist.items.push(slug);
    }

    await wishlist.save();
    revalidatePath(`/product/${slug}`);
    revalidatePath(`/profile/wishlist`);
    
    return { success: true, isWished: !isWished };
  } catch (error) {
    console.error("Error toggling wishlist:", error);
    return { success: false, error: "Failed to update wishlist." };
  }
}

export async function getWishlist() {
  try {
    const user = await currentUser();
    if (!user) return { success: false, items: [] };

    const email = user.primaryEmailAddress?.emailAddress;
    if (!email) return { success: false, items: [] };

    await connectToDatabase();
    const wishlist = await Wishlist.findOne({ userEmail: email }).lean();
    
    return { success: true, items: wishlist ? wishlist.items : [] };
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    return { success: false, items: [] };
  }
}
