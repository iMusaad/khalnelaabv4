import { isFreshGame } from "@/data/releaseNews";

export default function NewBadge({
  cardKey,
  small = false,
}: {
  cardKey: string;
  small?: boolean;
}) {
  if (!isFreshGame(cardKey)) {
    return null;
  }

  return (
    <span
      className={`absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#ff5a5f] font-black text-white shadow-[0_2px_0_#c2343a] ${small ? "-top-3 px-1 text-[10px] leading-4" : "-top-3 px-2 py-0.5 text-xs"}`}
    >
      جديد
    </span>
  );
}
