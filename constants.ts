import { LucideIcon, Pencil, Eraser, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';

export const COLORS = [
  '#000000', // Black
  '#EF4444', // Red
  '#F59E0B', // Orange
  '#10B981', // Green
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#FFFFFF', // White (Eraser essentially)
];

export const WORDS = [
  'apple', 'tree', 'car', 'sun', 'house', 'cat', 'dog', 'fish', 'book', 'ball',
  'flower', 'star', 'moon', 'clock', 'smile', 'cloud', 'heart', 'chair', 'key',
  'hat', 'shoe', 'duck', 'cup', 'pizza', 'rocket', 'ghost', 'robot', 'train'
];

// Helper to get 3 random words
export const getRandomWords = (count = 3) => {
  const shuffled = [...WORDS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};