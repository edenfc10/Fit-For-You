/** Outbound searches only: we never claim to know a retailer's stock or prices. */
const RETAILERS = [
  { name: "ASOS", base: "https://www.asos.com/search/", param: "q" },
  { name: "Zara", base: "https://www.zara.com/il/en/search", param: "searchTerm" },
] as const;

export function retailerLinks(searchQuery: string) {
  return RETAILERS.map(({ name, base, param }) => {
    const url = new URL(base);
    url.searchParams.set(param, searchQuery);
    return { name, url: url.toString() };
  });
}
