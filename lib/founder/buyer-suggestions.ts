import type { ProductKind } from "./product";

/** Common kinds of buyer, offered while a founder with no website types who buys. They
 * are only ideas: the founder can type anything. */
const IDEAS: Record<ProductKind, readonly string[]> = {
  software: [
    "Small design agencies",
    "Marketing agencies",
    "SaaS startups",
    "Online stores",
    "Recruiting firms",
    "Accounting firms",
    "Law firms",
    "Real estate agencies",
    "Clinics and dental practices",
    "Schools and coding bootcamps",
    "Logistics companies",
    "Developer teams",
  ],
  physical: [
    "Online stores",
    "Retail shops",
    "Restaurants and cafes",
    "Hotels",
    "Gyms and studios",
    "Distributors and wholesalers",
    "Manufacturers",
    "Offices",
    "Clinics",
    "Schools",
  ],
  service: [
    "Small businesses",
    "SaaS startups",
    "Online stores",
    "Restaurants and cafes",
    "Real estate agencies",
    "Law firms",
    "Clinics and dental practices",
    "Agencies",
    "Nonprofits",
    "Local shops",
  ],
};

export function buyerSuggestions(kind: ProductKind): readonly string[] {
  return IDEAS[kind];
}
