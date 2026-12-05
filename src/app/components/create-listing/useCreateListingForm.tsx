/**
 * useCreateListingForm.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Shared form state for the Create Listing prototype flow (4 screens).
 * State is held in a React Context so it persists across all route changes
 * within the /start → /required-fields → /full-details → /order flow.
 *
 * Usage:
 *   1. Wrap the route tree with <CreateListingProvider>
 *   2. Call useCreateListingForm() inside any screen component
 */

import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

export const CATEGORIES = [
  "Electronics",
  "Furniture",
  "Clothing & Accessories",
  "Home & Garden",
  "Sports & Outdoors",
  "Books & Media",
  "Toys & Games",
  "Automotive",
  "Musical Instruments",
  "Tools & Equipment",
  "Antiques & Collectibles",
  "Other",
] as const;

export const SUBCATS: Record<string, string[]> = {
  "Electronics": ["Laptops & Computers", "Phones & Tablets", "Audio & Headphones", "Cameras", "Gaming & Consoles", "TVs & Displays", "Other Electronics"],
  "Furniture": ["Sofas & Couches", "Tables & Dining", "Chairs", "Beds & Bedroom", "Storage", "Desks & Office", "Outdoor Furniture", "Other Furniture"],
  "Clothing & Accessories": ["Women's Clothing", "Men's Clothing", "Kids' Clothing", "Shoes", "Bags & Purses", "Jewelry & Watches", "Other Accessories"],
  "Home & Garden": ["Kitchen & Dining", "Bedding & Bath", "Décor", "Lighting", "Garden Tools", "Plants & Pots", "Other"],
  "Sports & Outdoors": ["Bicycles", "Exercise Equipment", "Camping & Hiking", "Water Sports", "Team Sports", "Golf", "Other"],
  "Books & Media": ["Books", "DVDs & Blu-ray", "Music CDs & Vinyl", "Video Games", "Magazines", "Other"],
  "Toys & Games": ["Action Figures", "Board Games", "LEGO", "Dolls", "RC & Vehicles", "Outdoor Play", "Other"],
  "Automotive": ["Car Parts", "Motorcycle Parts", "Tires & Wheels", "Car Electronics", "Other"],
  "Musical Instruments": ["Guitars", "Keyboards & Pianos", "Drums", "Brass & Woodwind", "DJ Equipment", "Other"],
  "Tools & Equipment": ["Power Tools", "Hand Tools", "Measuring Tools", "Welding", "Gardening Equipment", "Other"],
  "Antiques & Collectibles": ["Antique Furniture", "Pottery & Ceramics", "Vintage Toys", "Coins & Currency", "Sports Memorabilia", "Other"],
  "Other": ["Miscellaneous"],
};

export const CONDITIONS = [
  { value: "new",        label: "New",                   desc: "Brand-new, unused, in original packaging." },
  { value: "open_box",   label: "Open Box",              desc: "Excellent condition, may be missing original packaging." },
  { value: "like_new",   label: "Like New",              desc: "Looks as if just taken out of packaging. No signs of wear." },
  { value: "very_good",  label: "Very Good",             desc: "Well-cared-for, limited use, great condition." },
  { value: "good",       label: "Good",                  desc: "Used but still in good working condition with minor wear." },
  { value: "acceptable", label: "Acceptable",            desc: "Significant wear, still functional." },
  { value: "for_parts",  label: "For Parts / Not Working", desc: "May not function as intended. Sold for parts or repair." },
] as const;

export const LISTING_DURATIONS = [
  { value: "7",  label: "7 Days",  price: 9.99,  popular: false },
  { value: "14", label: "14 Days", price: 14.99, popular: true  },
  { value: "30", label: "30 Days", price: 19.99, popular: false },
] as const;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface CreateListingFormData {
  // Screen 1 — Start Listing
  category: string;
  subcategory: string;

  // Screen 2 — Required Fields
  title: string;
  price: string;
  condition: string;
  photos: string[];        // object URLs or data URLs

  // Screen 2 — Required Fields (continued)
  brand: string;
  model: string;
  carrier: string;
  firmOnPrice: boolean;

  // Screen 3 — Full Details
  description: string;
  location: string;
  showAddress: boolean;
  deliveryPickup: boolean;
  deliveryShipping: boolean;
  tags: string[];

  // Screen 4 — Order Step
  listingDuration: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
  zipCode: string;
  savePayment: boolean;
}

export interface CreateListingErrors {
  // Screen 1
  category?: string;
  subcategory?: string;
  // Screen 2
  title?: string;
  price?: string;
  condition?: string;
}

interface FormContext {
  data: CreateListingFormData;
  errors: CreateListingErrors;
  update: (patch: Partial<CreateListingFormData>) => void;
  setErrors: (e: CreateListingErrors) => void;
  clearErrors: () => void;
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULT_DATA: CreateListingFormData = {
  category: "",
  subcategory: "",
  title: "",
  price: "",
  condition: "",
  photos: [],
  description: "",
  brand: "",
  model: "",
  carrier: "",
  firmOnPrice: false,
  location: "Austin Metro Area",
  showAddress: false,
  deliveryPickup: true,
  deliveryShipping: false,
  tags: [],
  listingDuration: "7",
  cardNumber: "",
  cardExpiry: "",
  cardCvc: "",
  zipCode: "",
  savePayment: false,
};

// ─── Context ──────────────────────────────────────────────────────────────────

const Ctx = createContext<FormContext | null>(null);

export function CreateListingProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CreateListingFormData>(DEFAULT_DATA);
  const [errors, setErrors] = useState<CreateListingErrors>({});

  const update = (patch: Partial<CreateListingFormData>) =>
    setData(d => ({ ...d, ...patch }));

  const clearErrors = () => setErrors({});

  return (
    <Ctx.Provider value={{ data, errors, update, setErrors, clearErrors }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCreateListingForm() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCreateListingForm must be used inside CreateListingProvider");
  return ctx;
}
