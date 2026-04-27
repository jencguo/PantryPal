export type Category = "pantry" | "fridge" | "other";

export interface Item {
  id: number;
  name: string;
  category: Category;
  quantity: string | null;
  checked: boolean;
  created_at: string;
  receipt_id: number | null;
}
