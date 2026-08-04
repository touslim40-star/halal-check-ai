// Avatar system for HalalCheck AI.
// An avatar is stored in profiles.avatar_url as either:
//   "preset:<id>"     -> one of the built-in avatars below
//   "storage:<path>"  -> a file the user uploaded to the private `avatars` bucket
//   "<https url>"     -> an avatar coming from a social provider (Google / Apple)

export type PresetAvatar = {
  id: string;
  emoji: string;
  /** tailwind gradient classes */
  gradient: string;
  collection: "classic" | "nature" | "cosmic";
};

export const PRESET_AVATARS: PresetAvatar[] = [
  { id: "leaf", emoji: "🌿", gradient: "from-emerald-400 to-green-600", collection: "classic" },
  { id: "shield", emoji: "🛡️", gradient: "from-teal-400 to-emerald-600", collection: "classic" },
  { id: "star", emoji: "⭐", gradient: "from-amber-300 to-orange-500", collection: "classic" },
  { id: "moon", emoji: "🌙", gradient: "from-indigo-400 to-violet-600", collection: "classic" },
  { id: "mosque", emoji: "🕌", gradient: "from-cyan-400 to-blue-600", collection: "classic" },
  { id: "book", emoji: "📗", gradient: "from-lime-400 to-emerald-600", collection: "classic" },

  { id: "olive", emoji: "🫒", gradient: "from-green-500 to-emerald-800", collection: "nature" },
  { id: "date", emoji: "🌴", gradient: "from-yellow-400 to-amber-700", collection: "nature" },
  { id: "honey", emoji: "🍯", gradient: "from-amber-300 to-yellow-600", collection: "nature" },
  { id: "cat", emoji: "🐱", gradient: "from-orange-300 to-rose-500", collection: "nature" },
  { id: "lion", emoji: "🦁", gradient: "from-amber-400 to-orange-700", collection: "nature" },
  { id: "falcon", emoji: "🦅", gradient: "from-slate-400 to-slate-700", collection: "nature" },

  { id: "rocket", emoji: "🚀", gradient: "from-sky-400 to-indigo-700", collection: "cosmic" },
  { id: "galaxy", emoji: "🌌", gradient: "from-purple-500 to-fuchsia-800", collection: "cosmic" },
  { id: "comet", emoji: "☄️", gradient: "from-rose-400 to-purple-700", collection: "cosmic" },
  { id: "crown", emoji: "👑", gradient: "from-yellow-300 to-amber-600", collection: "cosmic" },
  { id: "robot", emoji: "🤖", gradient: "from-cyan-300 to-teal-700", collection: "cosmic" },
  { id: "sparkle", emoji: "✨", gradient: "from-pink-400 to-violet-600", collection: "cosmic" },
];

export const COLLECTION_LABELS: Record<
  PresetAvatar["collection"],
  { ar: string; fr: string; en: string }
> = {
  classic: { ar: "كلاسيكي", fr: "Classique", en: "Classic" },
  nature: { ar: "طبيعة", fr: "Nature", en: "Nature" },
  cosmic: { ar: "كوني", fr: "Cosmique", en: "Cosmic" },
};

export function findPreset(id: string | null | undefined): PresetAvatar | null {
  if (!id) return null;
  const key = id.startsWith("preset:") ? id.slice(7) : id;
  return PRESET_AVATARS.find((a) => a.id === key) ?? null;
}

/** Deterministic fallback avatar derived from a user id, so it is stable per account. */
export function fallbackPreset(seed: string): PresetAvatar {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return PRESET_AVATARS[hash % PRESET_AVATARS.length];
}

export function initialsOf(name?: string | null, email?: string | null) {
  const base = (name || email || "?").trim();
  return base.slice(0, 1).toUpperCase();
}
