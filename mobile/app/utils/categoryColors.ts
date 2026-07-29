// utils/categoryColors.ts
import { Colors } from '../styles/colors';

export const getCategoryColor = (category?: string): string => {
  switch (category) {
    case 'social': return Colors.categorySocial;
    case 'ethical': return Colors.categoryEthical;
    case 'technological': return Colors.categoryTechnological;
    case 'cultural': return Colors.categoryCultural;
    case 'political': return Colors.categoryPolitical;
    default: return Colors.primary;
  }
};

export const getCategoryColorWithOpacity = (category?: string, opacity: number = 0.2): string => {
  const color = getCategoryColor(category);
  // Convert hex to rgba with opacity
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};