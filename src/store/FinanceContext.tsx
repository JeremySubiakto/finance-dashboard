import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { FinanceData, Goal, Settings, WishlistItem } from '@/types';
import { mockDataSource } from '@/data/mockData';

interface FinanceStore {
  data: FinanceData;
  /** Move a wishlist item up or down the priority ranking. */
  reorderWishlist: (id: string, direction: 'up' | 'down') => void;
  /** Move a want out of the wishlist and into the Goals section. */
  promoteToGoal: (id: string) => void;
  removeWishlistItem: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
}

const FinanceCtx = createContext<FinanceStore | null>(null);

/** Reassign sequential ranks after a reorder so they stay 0..n-1. */
function renumber(items: WishlistItem[]): WishlistItem[] {
  return [...items]
    .sort((a, b) => a.rank - b.rank)
    .map((item, i) => ({ ...item, rank: i }));
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  // Seed from the mock source. A real source would resolve `load()` async here.
  const [data, setData] = useState<FinanceData>(() => mockDataSource.load() as FinanceData);

  const reorderWishlist = useCallback((id: string, direction: 'up' | 'down') => {
    setData((prev) => {
      // Work in rank order, swap the two neighbours, then re-assign ranks from
      // the new positions (no re-sort, or we'd just undo the swap).
      const ordered = [...prev.wishlist].sort((a, b) => a.rank - b.rank);
      const idx = ordered.findIndex((w) => w.id === id);
      if (idx === -1) return prev;
      const swapWith = direction === 'up' ? idx - 1 : idx + 1;
      if (swapWith < 0 || swapWith >= ordered.length) return prev;
      [ordered[idx], ordered[swapWith]] = [ordered[swapWith], ordered[idx]];
      return { ...prev, wishlist: ordered.map((item, i) => ({ ...item, rank: i })) };
    });
  }, []);

  const promoteToGoal = useCallback((id: string) => {
    setData((prev) => {
      const item = prev.wishlist.find((w) => w.id === id);
      if (!item) return prev;
      const goal: Goal = {
        id: `goal-${item.id}`,
        name: item.name,
        kind: 'purchase',
        icon: '🛍️',
        targetAmount: item.price,
        currentAmount: item.savedAmount,
        // Fund from the wants allowance by default.
        monthlyContribution: Math.min(item.price, prev.settings.wantsAllowance),
      };
      return {
        ...prev,
        goals: [...prev.goals, goal],
        wishlist: renumber(prev.wishlist.filter((w) => w.id !== id)),
      };
    });
  }, []);

  const removeWishlistItem = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      wishlist: renumber(prev.wishlist.filter((w) => w.id !== id)),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const value = useMemo<FinanceStore>(
    () => ({ data, reorderWishlist, promoteToGoal, removeWishlistItem, updateSettings }),
    [data, reorderWishlist, promoteToGoal, removeWishlistItem, updateSettings],
  );

  return <FinanceCtx.Provider value={value}>{children}</FinanceCtx.Provider>;
}

export function useFinance(): FinanceStore {
  const ctx = useContext(FinanceCtx);
  if (!ctx) throw new Error('useFinance must be used within a FinanceProvider');
  return ctx;
}
