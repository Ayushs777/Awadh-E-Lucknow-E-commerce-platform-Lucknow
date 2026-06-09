import { Star, UserCircle2 } from "lucide-react";
import { getProductReviews } from "@/app/product/[slug]/actions";

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            star <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "fill-stone-100 text-stone-300"
          }`}
        />
      ))}
    </div>
  );
}

export default async function ReviewsList({ slug }: { slug: string }) {
  const { reviews, averageRating, success } = await getProductReviews(slug);

  if (!success || reviews.length === 0) {
    return (
      <div className="py-8 text-center text-stone-500 border-b border-stone-200">
        No reviews yet. Be the first to review this product!
      </div>
    );
  }

  return (
    <div className="space-y-8 py-8">
      <div className="flex items-center gap-4 border-b border-stone-200 pb-8">
        <div className="text-4xl font-bold text-stone-950">{averageRating.toFixed(1)}</div>
        <div>
          <StarDisplay rating={averageRating} />
          <p className="mt-1 text-sm text-stone-500">Based on {reviews.length} reviews</p>
        </div>
      </div>

      <div className="space-y-8">
        {reviews.map((review: any) => (
          <div key={review.id} className="flex gap-4">
            <div className="shrink-0 mt-1">
              <UserCircle2 className="h-10 w-10 text-stone-300" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-stone-950">{review.userName}</h4>
                <span className="text-xs text-stone-500">
                  {new Date(review.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
              <div className="mt-1 mb-3">
                <StarDisplay rating={review.rating} />
              </div>
              <p className="text-stone-600 text-sm leading-relaxed whitespace-pre-wrap">
                {review.comment}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
