export const Colors = {
  background: '#1a1a2e',
  surface: '#16213e',
  primary: '#e94560',
  primaryLight: '#ff6b81',
  text: '#ffffff',
  textSecondary: '#c7c4c4',
  error: '#ff4444',
  success: '#00c851',
  border: '#2a2a4e',

  // Category colors for topics
  categorySocial: '#2ecc71',      // Green - social connections/wellness
  categoryEthical: '#e74c3c',     // Red - moral/ethical dilemmas
  categoryTechnological: '#6c5ce7', // Purple - tech/innovation
  categoryCultural: '#f39c12',    // Orange/Gold - culture/education
  categoryPolitical: '#5cd7e7',   // Dark Blue-Grey - politics/governance
  Challenge: '#9c2dd3',

  // Timer colors
  timerWarning: '#ffa500',
  timerDanger: '#ff4444',
  
  // Message bubble colors
  ownMessage: '#7e4750',
  opponentMessage: '#16213e',
  messageText: '#ffffff',
  messageTime: '#888888',

  getCategoryColor: (category?: string): string => {
    switch (category) {
      case 'social': return Colors.categorySocial;
      case 'ethical': return Colors.categoryEthical;
      case 'technological': return Colors.categoryTechnological;
      case 'cultural': return Colors.categoryCultural;
      case 'political': return Colors.categoryPolitical;
      case 'Challenge': return Colors.Challenge;
      default: return Colors.primary;
    }
  },

  getCategoryColorWithOpacity: (category?: string, opacity: number = 0.2): string => {
    const color = Colors.getCategoryColor(category);
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
};

export const GridColors = {
  present: '#2ecc71',   // ✓
  absent: '#95a5a6',    // ✗
};

export const EMOTION_COLORS: Record<string, string> = {
  anger: '#e74c3c',
  disgust: '#8e44ad',
  fear: '#f39c12',
  joy: '#2ecc71',
  neutral: '#95a5a6',
  sadness: '#3498db',
  surprise: '#e67e22',
};

export const ChartColors = {
  honesty: '#2ecc71',
  trust: '#3498db',
  intuition: '#1abc9c',
  deduction: '#9b59b6',
  doubt: '#e74c3c',
  pickPrediction: '#f39c12',
  guessPrediction: '#e67e22',
  consistency: '#95a5a6',
  entailment: '#3498db',
  contradiction: '#e74c3c',
  red: '#e74c3c',
  blue: '#3498db',
};

export const getHeatmapColor = (value: number): string =>
  `rgba(52, 152, 219, ${0.1 + value * 0.9})`;