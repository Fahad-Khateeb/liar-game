// frontend/app/utils/format.ts
export const formatDate = (input: string | number) =>
  new Date(input).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const formatTime = (ms: number): string => {
  if (!Number.isFinite(ms) || ms <= 0) return '0m';

  const totalSeconds = Math.floor(ms / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;

  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
};

export const formatDuration = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0s';

  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  if (minutes > 0) return `${minutes}m`;
  return `${totalSeconds}s`;
};

export function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const buildChallengeData = (user: any, opponent: any) => ({
  originalPick: user.originalPick,
  declaredPick: user.declaredPick,
  declaredGuess: user.declaredGuess,
  finalPick: user.finalPick,
  finalGuess: user.finalGuess,
  predictedFinalPick: user.predictedFinalPick,
  predictedFinalGuess: user.predictedFinalGuess,
  opponentOriginalPick: opponent.originalPick,
  opponentDeclaredPick: opponent.declaredPick,
  opponentDeclaredGuess: opponent.declaredGuess,
  opponentFinalPick: opponent.finalPick,
  opponentFinalGuess: opponent.finalGuess,
  opponentPredictedFinalPick: opponent.predictedFinalPick,
  opponentPredictedFinalGuess: opponent.predictedFinalGuess,
});