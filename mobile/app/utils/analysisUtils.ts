// mobile/app/utils/analysisUtils.ts

export const CATEGORY_COLORS = {
  'Pronouns': '#FF6B6B',
  'Verb Forms': '#4ECDC4',
  'Passive Voice': '#45B7D1',
  'Subordination': '#96CEB4',
  'Stance Markers': '#FFEAA7',
  'Discourse': '#DDA0DD',
  'Lexical': '#FF9F43',
  'Social/Digital': '#A29BFE',
  'Other': '#A29BFE'
};

export const groupFeatures = (features: any) => {
  const grouped: { [key: string]: { name: string; value: number }[] } = {};
  
  if (!features || typeof features !== 'object') {
    return grouped;
  }

  Object.entries(features).forEach(([category, categoryData]) => {
    if (category === 'raw_features') return;
    
    const displayCategory = category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    
    if (typeof categoryData === 'object' && categoryData !== null) {
      Object.entries(categoryData).forEach(([featureName, value]) => {
        if (typeof value === 'number') {
          const displayName = featureName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          if (!grouped[displayCategory]) grouped[displayCategory] = [];
          grouped[displayCategory].push({ name: displayName, value });
        }
      });
    }
  });

  return grouped;
};