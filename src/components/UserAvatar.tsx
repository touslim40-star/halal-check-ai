import { findPreset, fallbackPreset, initialsOf } from "@/lib/avatars";
import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  src?: string | null;
  avatarUrl?: string | null;
  name?: string | null;
  email?: string | null;
  seed?: string;
  size?: number;
  premium?: boolean;
  className?: string;
};

/** Renders an uploaded image, a preset avatar or initials — with an optional premium ring. */
const UserAvatar = ({
  src,
  avatarUrl,
  name,
  email,
  seed = "hc",
  size = 36,
  premium = false,
  className,
}: Props) => {
  const preset = findPreset(avatarUrl) ?? (src ? null : fallbackPreset(seed));

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full",
        premium && "ring-2 ring-amber-400 ring-offset-2 ring-offset-background",
        className
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        <img
          src={src}
          alt={name || email || "avatar"}
          loading="lazy"
          className="h-full w-full rounded-full object-cover"
        />
      ) : preset ? (
        <span
          className={cn(
            "flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br",
            preset.gradient
          )}
          style={{ fontSize: size * 0.5 }}
          aria-hidden
        >
          {preset.emoji}
        </span>
      ) : (
        <span
          className="flex h-full w-full items-center justify-center rounded-full bg-primary font-bold text-primary-foreground"
          style={{ fontSize: size * 0.45 }}
        >
          {initialsOf(name, email)}
        </span>
      )}

      {premium && (
        <span className="absolute -bottom-1 -end-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[9px] text-amber-950 shadow">
          <Crown className="h-2.5 w-2.5" />
        </span>
      )}
    </span>
  );
};

export default UserAvatar;
