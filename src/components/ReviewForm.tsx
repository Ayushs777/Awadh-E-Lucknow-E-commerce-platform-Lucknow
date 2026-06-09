"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { submitReview } from "@/app/product/[slug]/actions";
import toast from "react-hot-toast";
import Link from "next/link";

export default function ReviewForm({ slug, isSignedIn }: { slug: string; isSignedIn: boolean }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isSignedIn) {
    return (
      <div className="rounded-xl border border-stone-200 bg-stone-50 p-6 text-center sm:p-8">
        <h3 className="mb-2 text-lg font-semibold text-stone-950">Share your thoughts</h3>
        <p className="mb-6 text-sm text-stone-600">You must be logged in to leave a review.</p>
        <Link
          href="/sign-in"
          className="inline-flex cursor-pointer items-center justify-center bg-stone-950 px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-amber-900"
        >
          Log in to Review
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a star rating.");
      return;
    }
    if (comment.trim().length === 0) {
      toast.error("Please enter a comment.");
      return;
    }

    setIsSubmitting(true);
    const res = await submitReview(slug, rating, comment);
    setIsSubmitting(false);

    if (res.success) {
      toast.success("Review submitted successfully!");
      setRating(0);
      setComment("");
    } else {
      toast.error(res.error || "Failed to submit review.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
      <h3 className="text-xl font-bold text-stone-950 mb-6">Write a Review</h3>

      <div className="mb-6">
        <label className="mb-2 block text-sm font-semibold text-stone-950">Rating</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              type="button"
              key={star}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
              className="p-1 transition-transform hover:scale-110 focus:outline-none"
            >
              <Star
                className={`h-8 w-8 ${
                  star <= (hoverRating || rating)
                    ? "fill-amber-400 text-amber-400"
                    : "fill-stone-100 text-stone-300"
                } transition-colors`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <label htmlFor="comment" className="mb-2 block text-sm font-semibold text-stone-950">
          Your Review
        </label>
        <textarea
          id="comment"
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What did you like or dislike?"
          className="w-full rounded-md border border-stone-300 px-4 py-3 text-sm focus:border-amber-700 focus:outline-none focus:ring-1 focus:ring-amber-700"
          required
        ></textarea>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full sm:w-auto cursor-pointer items-center justify-center bg-stone-950 px-8 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-amber-900 disabled:cursor-not-allowed disabled:bg-stone-400 disabled:hover:translate-y-0"
      >
        {isSubmitting ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}
