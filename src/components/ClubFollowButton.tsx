"use client";

import { useIgnitia } from "./IgnitiaProvider";

export function ClubFollowButton({
  clubId,
  clubSlug,
}: {
  clubId: string;
  clubSlug: string;
}) {
  const { followedClubIds, toggleFollowClub } = useIgnitia();
  const isFollowing = followedClubIds.includes(clubId);

  return (
    <button
      onClick={() => toggleFollowClub(clubSlug)}
      className={`rounded-2xl px-6 py-3 text-sm font-bold transition ${
        isFollowing
          ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
          : "bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20 hover:bg-sky-400"
      }`}
    >
      {isFollowing ? "Following Club ✓" : "+ Follow Club"}
    </button>
  );
}
