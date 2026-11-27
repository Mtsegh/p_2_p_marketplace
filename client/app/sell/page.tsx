import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { CreateListingForm } from "@/components/listings/create-listing-form";
import { fetchCategories } from "@/lib/listings-api";

export const metadata: Metadata = {
  title: "Sell an item",
};

export default async function SellPage() {
  let categories: { id: string; name: string; slug: string }[] = [];
  let categoriesError = false;

  try {
    categories = await fetchCategories();
  } catch {
    // Categories are optional; the form still works without them.
    categoriesError = true;
  }

  return (
    <PageContainer className="py-10 sm:py-14">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Sell an item
      </h1>
      <p className="mt-2 max-w-2xl text-muted">
        Turn something you no longer need into cash or a swap.
      </p>
      <div className="mt-8 max-w-xl">
        <CreateListingForm
          categories={categories}
          categoriesError={categoriesError}
        />
      </div>
    </PageContainer>
  );
}
