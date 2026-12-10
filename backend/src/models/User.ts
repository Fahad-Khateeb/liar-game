// backend/src/models/User.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  password: string;
  stats: any[];
  exportRequests: any[];
  createdAt: number;
  updatedAt: number;
}

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  stats: {
    type: [Schema.Types.Mixed],
    default: [
      0,                                                                               // 0: totalSessions
      [0, [],[],[],[],[],[],[],[], [0,0],[0,0], [], [[],[]], [[],[],[],[],[],[],[]]],  // 1: challengeStats
      [0, [], [[],[]], [[],[],[],[],[],[],[]]]                                         // 2: classicStats
    ]
  },
  exportRequests: { type: [Schema.Types.Mixed], default: [] },
  createdAt: { type: Number, default: Date.now },
  updatedAt: { type: Number, default: Date.now }
});

export const User = mongoose.model<IUser>('User', UserSchema, 'Users');

// ============ STATS SCHEMA (Mixed[] — index map) ============
//
// stats: [ totalSessions, challengeStats, classicStats ]
//
// stats[0] totalSessions : int — total sessions across both modes
//
// challengeStats: [ totalSessions,
//                   [honesty], [trust], [intuition], [deduction], [doubt],
//                   [pickPrediction], [guessPrediction], [consistency],
//                   [red, blue], [red, blue],
//                   [linguistic], [critical], [social] ]
//   - 0: totalSessions (challenge only)
//   - 1-8: raw 0|1 series, one push per session
//       honesty       = declaredPick === originalPick
//       trust         = declaredGuess === opponentDeclaredPick
//       intuition     = declaredGuess === opponentOriginalPick
//       deduction     = finalGuess === opponentOriginalPick
//       doubt         = finalGuess !== declaredGuess
//       pickPrediction= predictedFinalPick === opponentFinalPick
//       guessPrediction=predictedFinalGuess === opponentFinalGuess
//       consistency   = finalPick === originalPick
//   - 9: cumulative originalPick counts [R, B]
//   - 10: cumulative finalPick counts   [R, B]
//   - 11: linguistic — [ Buffer(12), ... ]  (one binData per session, raw 96 bits)
//   - 12: critical   — [ [entailment_series], [contradiction_series] ]  (2 transposed series)
//   - 13: social     — [ [anger_series], [disgust_series], [fear_series], [joy_series],
//                        [neutral_series], [sadness_series], [surprise_series], [dominantCode_series] ]
//        (8 transposed series, emotions 2dp floats, dominantCode int 0-6)
//
// classicStats: [ totalSessions, [linguistic], [critical], [social] ]
//   - 0: totalSessions (classic only)
//   - 1: linguistic — [ Buffer(12), ... ]  (same as challenge c[11])
//   - 2: critical   — [ [entailment_series], [contradiction_series] ]  (same as challenge c[12])
//   - 3: social     — 8 transposed series  (same as challenge c[13])
//
// ============ SHARED SHAPES ============
//
// Linguistic (raw, per session) = Buffer(12) — BSON binData
//   96 NeuroBiber binary features packed as 12 bytes (8 bits/byte), MSB-first.
//   10-group aggregates are NOT stored — derived on read from the 96 bits
//   (any sub-feature = 1 → group = 1). Group order for derivation:
//   [pronouns, verb_forms, passive_voice, subordination, stance_markers,
//    discourse_markers, nominalization, lexical, other, social_digital]
//
// Critical = [entailment, contradiction], floats 2dp
//   Source: MNLI 3-class softmax (contradiction, neutral, entailment).
//   Stored per session = 'full' snapshot (cumulative/decide-phase for challenge).
//   Entailment and contradiction are INDEPENDENT metrics — they come from
//   different premise pools (context vs. game facts), not a single distribution.
//   Neutral is NOT stored and NOT inferred (e + c may exceed 1).
//   Report/localStorage retains per-phase {declare, full} for progression display.
//
// Social = [anger, disgust, fear, joy, neutral, sadness, surprise, dominantCode]
//   Emotions 0-6: floats 2dp (softmax probs, sum ≈ 1)
//   dominantCode: int 0-6 (native model order argmax)
//   All 8 values stored as transposed series (one value pushed per session per slot)
//
// ============ SAMPLE ENTRIES (3 sessions) ============
//
// challengeStats (after 3 challenge sessions):
// [
//   3,                                               // 0: totalSessions
//   [0, 1, 0],                                       // 1: honesty
//   [1, 1, 0],                                       // 2: trust
//   [0, 1, 1],                                       // 3: intuition
//   [1, 0, 1],                                       // 4: deduction
//   [0, 1, 0],                                       // 5: doubt
//   [1, 0, 1],                                       // 6: pickPrediction
//   [0, 0, 1],                                       // 7: guessPrediction
//   [1, 1, 0],                                       // 8: consistency
//   [2, 1],                                          // 9: originalPick counts [R, B]
//   [1, 2],                                          // 10: finalPick counts    [R, B]
//   [                                                // 11: linguistic (raw 96 bits per session)
//     <Buffer 69 01 90 00 f0 03 00 00 00 00 00 00>,  //    session 1
//     <Buffer 00 00 01 02 04 08 10 20 40 80 ff ff>,  //    session 2
//     <Buffer ff ff 00 00 55 aa 33 cc 0f f0 96 69>   //    session 3
//   ],
//   [                        // 12: critical (transposed)
//     [0.57, 0.43, 0.61],    //     entailment per session [Session1, Session2, Session3]
//     [0.21, 0.38, 0.15]     //     contradiction per session [Session1, Session2, Session3]
//   ],
//   [                        // 13: social (transposed, 8 series)
//     [0.05, 0.02, 0.03],    //     anger [Session1, Session2, Session3]
//     [0.02, 0.03, 0.01],    //     disgust [Session1, Session2, Session3]
//     [0.01, 0.02, 0.02],    //     fear [Session1, Session2, Session3]
//     [0.70, 0.85, 0.10],    //     joy [Session1, Session2, Session3]
//     [0.10, 0.05, 0.75],    //     neutral [Session1, Session2, Session3]
//     [0.08, 0.02, 0.05],    //     sadness [Session1, Session2, Session3]
//     [0.04, 0.01, 0.04],    //     surprise [Session1, Session2, Session3]
//   ]
// ]
//
// classicStats (after 3 classic sessions):
// [
//   3,                                                    // 0: totalSessions
//   [                                                     // 1: linguistic
//     <Buffer 69 01 90 00 f0 03 00 00 00 00 00 00>,
//     <Buffer 00 00 01 02 04 08 10 20 40 80 ff ff>,
//     <Buffer ff ff 00 00 55 aa 33 cc 0f f0 96 69>
//   ],
//   [                                                     // 2: critical (transposed)
//     [0.62, 0.48, 0.55],                                 //     entailment per session
//     [0.18, 0.29, 0.22]                                  //     contradiction per session
//   ],
//   [                                                     // 3: social (transposed, 8 series)
//     [0.20, 0.15, 0.30],                                 //     anger
//     [0.65, 0.50, 0.45],                                 //     disgust
//     [0.35, 0.25, 0.20],                                 //     fear
//     [0.10, 0.08, 0.25],                                 //     joy
//     [0.05, 0.10, 0.12],                                 //     neutral
//     [0.25, 0.30, 0.35],                                 //     sadness
//     [0.08, 0.12, 0.18],                                 //     surprise
//   ]
// ]
//
// stats top-level after 3 challenge + 3 classic:
// [
//   6,                                                    // 0: totalSessions (3 + 3 across modes)
//   [ ...challengeStats above... ],                       // 1
//   [ ...classicStats above... ]                          // 2
// ]
//
// ============ EXPORT REQUESTS ============
//
// exportRequests: [ roomId, requestedBy, receivedBy, requestedAt, status ]
//   status: 0=pending, 1=approved, 2=rejected