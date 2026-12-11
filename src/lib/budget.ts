// Gemensam datamodell för budgetsidorna. Ett "part" är ett rum (på projektsidan)
// eller en kategori (på rumssidan).
export type BudgetPart = {
  id: string;
  name: string;
  spent: number; // köpta produkter + färdiga tjänster
  planned: number; // favoritprodukter + planerade tjänster
  budget?: number | null; // rum har budget, kategorier har ingen
};

// Summerar delarna. När Supabase kopplas på byts bara datat ut, den här funktionen kan vara kvar.
export function sumParts(parts: BudgetPart[]) {
  return parts.reduce(
    (total, part) => ({ spent: total.spent + part.spent, planned: total.planned + part.planned }),
    { spent: 0, planned: 0 },
  );
}