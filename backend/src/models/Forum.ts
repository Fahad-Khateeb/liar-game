// backend/src/models/Forum.ts
import mongoose, { Document, Schema } from 'mongoose';

export type Comment = [
  string,           // 0: id
  string,           // 1: userId
  string,           // 2: username
  string,           // 3: content
  [number, number], // 4: [upvotes, downvotes]
  Comment[],        // 5: children
  number,           // 6: createdAt
  number,           // 7: updatedAt
  number,           // 8: status (0=active, 1=removed, 2=reported)
  string[]          // 9: userVotes (user IDs who voted)
];

export type PostData = [
  string,           // 0: roomId
  string,           // 1: title
  string,           // 2: content
  number,           // 3: type (0=general, 1=classic, 2=challenge)
  [number, number, [string, string][], [string, string, string, number][]], // 4: conversation log
  [string, string], // 5: author [userId, username]
  [number, number], // 6: votes [upvotes, downvotes]
  any[],        // 7: comments
  number,           // 8: createdAt
  number,           // 9: updatedAt
  number,           // 10: status (0=active, 1=removed)
  string[]          // 11: userVotes (user IDs who voted on post)
];

export interface Post extends Document {
  data: PostData;
}

const PostSchema = new Schema({
  data: { type: [Schema.Types.Mixed], required: true }
});

export default mongoose.model<Post>('ForumPost', PostSchema, 'Forums');

/*
Post data array format:
data = [
  roomId,        // 0 - string - room identifier
  title,         // 1 - string - post title
  content,       // 2 - string - post content
  type,          // 3 - number - 0=challenge, 1=classic, 2=challenge
  log,           // 4 - [topicId, elapsedTime, participants, messages]
  author,        // 5 - [userId, username]
  votes,         // 6 - [upvotes, downvotes]
  comments,      // 7 - Comment[]
  createdAt,     // 8 - number - timestamp
  updatedAt,     // 9 - number - timestamp
  status,        // 10 - number - 0=active, 1=removed
  userVotes      // 11 - string[] - user IDs who voted on post
]

log = [topicId, duration, participants, messages]
participants = [ [userId, username], [userId, username] ]
messages = [ [userId, username, text, timestamp], ... ]

comment = [id, userId, username, content, [upvotes, downvotes], children, createdAt, updatedAt, status, userVotes]
children = [comment, comment, ...]
status: 0=active, 1=removed, 2=reported
*/