import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import connectToDatabase from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { Product } from "@/models/Product";
import Image from "next/image";
import Link from "next/link";
import { Star, MessageSquare } from "lucide-react";

export const metadata = {
  title: "My Reviews | Aura-e-Awadh",
  description: "View your product reviews.",
};

export default async function ReviewsPage() {
  const user = await currentUser();
  if (!user) {
    redirect("/sign-in");
  }

  const email = user.primaryEmailAddress?.emailAddress;
  if (!email) {
    return <div className="p-8 text-center">No email associated with account.</div>;
  }

  await connectToDatabase();
  
  const rawReviews = await Review.find({ userEmail: email })
    .populate({
      path: "product",
      model: Product,
      select: "name slug images",
    })
    .sort({ createdAt: -1 })
    .lean();
    
  const reviews = rawReviews.map((review: any) => ({
    ...review,
    _id: review._id.toString(),
    createdAt: review.createdAt.toISOString(),
  }));

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
          My Reviews
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Your feedback on products you've purchased.
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50 py-24 text-center">
          <MessageSquare className="h-12 w-12 text-stone-400 mb-4" />
          <h3 className="text-lg font-semibold text-stone-950">No reviews yet</h3>
          <p className="mt-1 text-sm text-stone-500">
            Share your thoughts on products you've purchased to help others.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map((review) => (
            <div key={review._id} className="flex gap-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              {review.product && (
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md border border-stone-200 bg-stone-100 hidden sm:block">
                  {review.product.images?.[0] && (
                    <Image
                      src={review.product.images[0]}
                      alt={review.product.name}
                      fill
                      className="object-cover object-center"
                    />
                  )}
                </div>
              )}
              
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-stone-900">
                    {review.product ? (
                      <Link href={`/product/${review.product.slug}`} className="hover:underline">
                        {review.product.name}
                      </Link>
                    ) : (
                      "Product Unavailable"
                    )}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {new Date(review.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
                
                <div className="mt-1 flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < review.rating ? "text-amber-400 fill-amber-400" : "text-stone-300"
                      }`}
                    />
                  ))}
                </div>
                
                <p className="mt-4 text-sm text-stone-700 whitespace-pre-wrap">
                  {review.comment}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
