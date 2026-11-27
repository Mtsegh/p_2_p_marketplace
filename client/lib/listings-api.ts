import { apiRequest, apiRequestJson } from "./api";

export type ListingCondition = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR" | "POOR";
export type ListingType = "SALE" | "EXCHANGE" | "BOTH";
export type ListingStatus =
  | "DRAFT"
  | "ACTIVE"
  | "RESERVED"
  | "SOLD"
  | "EXCHANGED"
  | "REMOVED";

export interface ListingImage {
  id: string;
  key: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  position: number;
}

export interface Listing {
  id: string;
  ownerId: string;
  ownerDisplayName: string;
  categoryId: string | null;
  categoryName: string | null;
  title: string;
  description: string;
  condition: ListingCondition;
  priceCents: number | null;
  currency: "USD" | "NGN";
  listingType: ListingType;
  status: ListingStatus;
  location: string;
  images: ListingImage[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  activeListingCount?: number;
}

export interface ListListingsResult {
  listings: Listing[];
  nextCursor: string | null;
  total: number;
}

export interface CreateListingInput {
  title: string;
  description: string;
  condition?: ListingCondition;
  priceCents?: number | null;
  currency?: "USD" | "NGN";
  listingType?: ListingType;
  categoryId?: string;
  location: string;
}

export interface UpdateListingInput {
  title?: string;
  description?: string;
  condition?: ListingCondition;
  priceCents?: number;
  currency?: "USD" | "NGN";
  listingType?: ListingType;
  categoryId?: string;
  location?: string;
  status?: ListingStatus;
}

export interface ListListingsQuery {
  category?: string;
  condition?: ListingCondition;
  listingType?: ListingType;
  minPrice?: number;
  maxPrice?: number;
  q?: string;
  location?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "relevance";
  status?: ListingStatus;
  limit?: number;
  cursor?: string;
}

/** Creates a draft listing for the signed-in user. */
export async function createListing(
  input: CreateListingInput,
): Promise<Listing> {
  const response = await apiRequestJson<{ data: { listing: Listing } }>(
    "/api/v1/listings",
    "POST",
    input,
  );

  return response.data.listing;
}

/** Fetches public listings with optional filters and cursor pagination. */
export async function fetchListings(
  query: ListListingsQuery = {},
): Promise<ListListingsResult> {
  const params = new URLSearchParams();

  if (query.category) params.set("category", query.category);
  if (query.condition) params.set("condition", query.condition);
  if (query.listingType) params.set("listingType", query.listingType);
  if (query.minPrice !== undefined)
    params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined)
    params.set("maxPrice", String(query.maxPrice));
  if (query.q) params.set("q", query.q);
  if (query.location) params.set("location", query.location);
  if (query.sort) params.set("sort", query.sort);
  if (query.status) params.set("status", query.status);
  if (query.limit !== undefined) params.set("limit", String(query.limit));
  if (query.cursor) params.set("cursor", query.cursor);

  const path = `/api/v1/listings?${params.toString()}`;
  const response = await apiRequest<{ data: ListListingsResult }>(path);

  return response.data;
}

/** Fetches a single listing by id. Returns 404 if missing or not public. */
export async function fetchListing(listingId: string): Promise<Listing> {
  const response = await apiRequest<{ data: { listing: Listing } }>(
    `/api/v1/listings/${encodeURIComponent(listingId)}`,
  );

  return response.data.listing;
}

/** Updates a listing the user owns. */
export async function updateListing(
  listingId: string,
  input: UpdateListingInput,
): Promise<Listing> {
  const response = await apiRequestJson<{ data: { listing: Listing } }>(
    `/api/v1/listings/${encodeURIComponent(listingId)}`,
    "PATCH",
    input,
  );

  return response.data.listing;
}

/** Deletes a listing the user owns. */
export async function deleteListing(listingId: string): Promise<void> {
  await apiRequestJson<null>(
    `/api/v1/listings/${encodeURIComponent(listingId)}`,
    "DELETE",
  );
}

/** Publishes a draft listing, making it visible to other members. */
export async function publishListing(
  listingId: string,
): Promise<Listing> {
  const response = await apiRequestJson<{ data: { listing: Listing } }>(
    `/api/v1/listings/${encodeURIComponent(listingId)}/publish`,
    "POST",
  );

  return response.data.listing;
}

/** Fetches the signed-in user's own listings (including drafts). */
export async function fetchMyListings(): Promise<ListListingsResult> {
  const response = await apiRequest<{ data: ListListingsResult }>(
    "/api/v1/listings/mine",
  );

  return response.data;
}

/** Fetches all categories with their active listing counts. */
export async function fetchCategories(): Promise<Category[]> {
  const response = await apiRequest<{ data: { categories: Category[] } }>(
    "/api/v1/listings/categories",
  );

  return response.data.categories;
}

export interface PresignedUpload {
  key: string;
  url: string;
  fields: Record<string, string>;
  contentType: string;
}

/** Returns a presigned PUT URL for uploading a listing image. */
export async function presignListingImage(input: {
  listingId: string;
  contentType: string;
  sizeBytes: number;
  suggestedFilename: string;
}): Promise<PresignedUpload> {
  const response = await apiRequestJson<{ data: { upload: PresignedUpload } }>(
    `/api/v1/listings/${encodeURIComponent(input.listingId)}/images/presign`,
    "POST",
    input,
  );

  return response.data.upload;
}

/** Confirms an uploaded image and creates the database record. */
export async function completeListingImage(input: {
  listingId: string;
  key: string;
}): Promise<ListingImage> {
  const response = await apiRequestJson<{ data: { image: ListingImage } }>(
    `/api/v1/listings/${encodeURIComponent(input.listingId)}/images/complete`,
    "POST",
    input,
  );

  return response.data.image;
}

/** Deletes a listing image. */
export async function deleteListingImage(input: {
  listingId: string;
  imageId: string;
}): Promise<void> {
  await apiRequestJson<null>(
    `/api/v1/listings/${encodeURIComponent(input.listingId)}/images/${encodeURIComponent(input.imageId)}`,
    "DELETE",
  );
}

/** Reorders listing images. */
export async function reorderListingImages(input: {
  listingId: string;
  imageIds: string[];
}): Promise<void> {
  await apiRequestJson<null>(
    `/api/v1/listings/${encodeURIComponent(input.listingId)}/images/reorder`,
    "PATCH",
    input,
  );
}
