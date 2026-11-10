export const Colors = {
  background: '#1a1a2e',
  surface: '#16213e',
  primary: '#e94560',
  primaryLight: '#ff6b81',
  text: '#ffffff',
  textSecondary: '#888888',
  error: '#ff4444',
  success: '#00c851',
  border: '#2a2a4e',
  voteDefault: '#888888',

  // Category colors for topics
  categorySocial: '#2ecc71',      // Green - social connections/wellness
  categoryEthical: '#e74c3c',     // Red - moral/ethical dilemmas
  categoryTechnological: '#6c5ce7', // Purple - tech/innovation
  categoryCultural: '#f39c12',    // Orange/Gold - culture/education
  categoryPolitical: '#5cd7e7',   // Dark Blue-Grey - politics/governance

  // Timer colors
  timerWarning: '#ffa500',
  timerDanger: '#ff4444',
  
  // Message bubble colors
  ownMessage: '#e94560',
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

