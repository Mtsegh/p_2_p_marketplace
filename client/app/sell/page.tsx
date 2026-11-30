import type { Metadata } from "next";
import { Suspense } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { CreateListingForm } from "@/components/listings/create-listing-form";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCategories } from "@/lib/listings-api";

export const metadata: Metadata = {
  title: "Sell an item",
};

/**
 * Categories are fetched without caching, so the fetch must live inside its
 * own Suspense boundary (required with Cache Components). The page shell is
 * prerendered and the form streams in when the categories arrive.
 */
async function SellFormSection() {
  let categories: { id: string; name: string; slug: string }[] = [];
  let categoriesError = false;

  try {
    categories = await fetchCategories();
  } catch {
    // Categories are optional; the form still works without them.
    categoriesError = true;
  }

  return (
    <CreateListingForm categories={categories} categoriesError={categoriesError} />
  );
}

function SellFormSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-hidden="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-11 w-full" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-28 w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1].map((index) => (
          <div key={index} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-11 w-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
        {[0, 1].map((index) => (
          <div key={index} className="flex flex-col gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-11 w-full" />
          </div>
        ))}
      </div>
      <Skeleton className="h-11 w-40" />
    </div>
  );
}

export default function SellPage() {
  return (
    <PageContainer className="py-10 sm:py-14">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Sell an item
      </h1>
      <p className="mt-2 max-w-2xl text-muted">
        Turn something you no longer need into cash or a swap.
      </p>
      <div className="mt-8 max-w-xl">
        <Suspense fallback={<SellFormSkeleton />}>
          <SellFormSection />
        </Suspense>
      </div>
    </PageContainer>
  );
}
