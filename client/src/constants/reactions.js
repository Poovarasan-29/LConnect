export const REACTIONS = [
  { id: 'like', emoji: '👍', label: 'Like' },
  { id: 'love', emoji: '❤️', label: 'Love' },
  { id: 'celebrate', emoji: '🎉', label: 'Celebrate' },
  { id: 'insightful', emoji: '💡', label: 'Insightful' },
  { id: 'funny', emoji: '😂', label: 'Funny' },
];

export const REACTION_MAP = Object.fromEntries(REACTIONS.map((r) => [r.id, r]));

export const reactionEmoji = (id) => REACTION_MAP[id]?.emoji || '🙂';
export const reactionLabel = (id) => REACTION_MAP[id]?.label || 'Reaction';
