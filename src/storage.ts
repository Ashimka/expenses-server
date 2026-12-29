export interface TransactionStore {
  getAll: () => {
    id: string;
    amount: number;
    category: string;
    date: string;
    comment: string | null;
    createdAt: string;
  }[];
  add: (t: {
    amount: number;
    category: string;
    date: string;
    comment: string | null;
  }) => void;
  remove: (id: string) => void;
}

export const storage: TransactionStore = {
  getAll: () => [],
  add: () => {},
  remove: () => {},
};
