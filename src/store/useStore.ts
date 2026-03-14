// src/store/useStore.ts
import {
  createElement,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { CardState } from '../utils/sm2';

interface LearningLog {
  date: string; // YYYY-MM-DD
  count: number;
}

const STORAGE_KEY = 'wordnote_cards';
const LOG_KEY = 'wordnote_logs';

interface StoreValue {
  cards: CardState[];
  logs: LearningLog[];
  addCard: (card: CardState) => void;
  updateCard: (id: string, updates: Partial<CardState>) => void;
  deleteCard: (id: string) => void;
  logStudy: () => void;
  importCards: (data: CardState[]) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

const parseJSON = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

const normalizeCard = (card: Partial<CardState>): CardState => ({
  id: card.id ?? crypto.randomUUID(),
  word: card.word ?? '',
  translation: card.translation ?? '',
  definition: card.definition,
  example: card.example,
  easeFactor: typeof card.easeFactor === 'number' ? card.easeFactor : 2.5,
  interval: typeof card.interval === 'number' ? card.interval : 0,
  reviewDate: typeof card.reviewDate === 'number' ? card.reviewDate : Date.now(),
  reviewCount: typeof card.reviewCount === 'number' ? card.reviewCount : 0,
  learnedAt: typeof card.learnedAt === 'number' ? card.learnedAt : Date.now(),
});

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cards, setCards] = useState<CardState[]>(() => {
    const saved = parseJSON<Partial<CardState>[]>(localStorage.getItem(STORAGE_KEY), []);
    return saved.map(normalizeCard);
  });

  const [logs, setLogs] = useState<LearningLog[]>(() =>
    parseJSON<LearningLog[]>(localStorage.getItem(LOG_KEY), []),
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    localStorage.setItem(LOG_KEY, JSON.stringify(logs));
  }, [logs]);

  const addCard = (card: CardState) => setCards(prev => [...prev, card]);

  const updateCard = (id: string, updates: Partial<CardState>) => 
    setCards(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));

  const deleteCard = (id: string) => setCards(prev => prev.filter(c => c.id !== id));

  const logStudy = () => {
    const today = new Date().toISOString().split('T')[0];
    setLogs(prev => {
      const existing = prev.find(l => l.date === today);
      if (existing) {
        return prev.map(l => l.date === today ? { ...l, count: l.count + 1 } : l);
      }
      return [...prev, { date: today, count: 1 }];
    });
  };

  const importCards = (data: CardState[]) => setCards(data);

  const value = useMemo(
    () => ({ cards, logs, addCard, updateCard, deleteCard, logStudy, importCards }),
    [cards, logs],
  );

  return createElement(StoreContext.Provider, { value }, children);
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within StoreProvider');
  }

  return context;
}