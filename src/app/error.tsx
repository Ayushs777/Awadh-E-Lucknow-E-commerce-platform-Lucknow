"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h2 className="mb-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          Something went wrong
        </h2>
        <p className="mb-8 text-sm text-stone-500">
          We apologize for the inconvenience. An unexpected error occurred while processing your request.
        </p>
        <div className="flex flex-col w-full gap-3 sm:flex-row sm:justify-center">
          <button
            onClick={() => reset()}
            className="inline-flex justify-center rounded-md bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-stone-800"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex justify-center rounded-md border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-stone-900 shadow-sm transition-colors hover:bg-stone-50"
          >
            Go back home
          </Link>
        </div>
      </div>
    </div>
  );
}
