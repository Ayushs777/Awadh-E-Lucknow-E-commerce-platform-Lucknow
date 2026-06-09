"use server";

import connectToDatabase from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function submitReview(slug: string, rating: number, comment: string) {
  try {
    const user = await currentUser();
    if (!user) {
      return { success: false, error: "You must be logged in to leave a review." };
    }

    const email = user.primaryEmailAddress?.emailAddress;
    const name = user.fullName || email?.split("@")[0] || "Anonymous";

    if (!email) {
      return { success: false, error: "No email associated with account." };
    }

    if (rating < 1 || rating > 5) {
      return { success: false, error: "Invalid rating." };
    }

    await connectToDatabase();

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({ productSlug: slug, userEmail: email });
    if (existingReview) {
      return { success: false, error: "You have already reviewed this product." };
    }

    await Review.create({
      productSlug: slug,
      userEmail: email,
      userName: name,
      rating,
      comment,
    });

    revalidatePath(`/product/${slug}`);
    return { success: true };
  } catch (error) {
    console.error("Error submitting review:", error);
    return { success: false, error: "Failed to submit review." };
  }
}

export async function getProductReviews(slug: string) {
  try {
    await connectToDatabase();
    const rawReviews = await Review.find({ productSlug: slug }).sort({ createdAt: -1 }).lean();
    
    const reviews = rawReviews.map((r: any) => ({
      id: r._id.toString(),
      userName: r.userName,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
    }));

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length
        : 0;

    return { success: true, reviews, averageRating };
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return { success: false, reviews: [], averageRating: 0 };
  }
}
