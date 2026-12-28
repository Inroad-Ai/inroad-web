/** "Lahore, Punjab, Pakistan" as "Lahore, Pakistan": how a person's place is shown. */
export function cityAndCountry(location: string): string {
  const parts = location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 2 ? `${parts[0]}, ${parts[parts.length - 1]}` : parts.join(", ");
}
