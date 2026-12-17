import { UPCOMING_GAMES } from "@/data/upcomingGames";

export const NEXT_RELEASE_LABEL = "1 يناير";

export const RELEASE_NEWS = {
  until: "2027-01-01",
  fresh: "خلية الحروف ولهجات",
  next: NEXT_RELEASE_LABEL,
  nextCount: UPCOMING_GAMES.filter(
    (game) => game.release === NEXT_RELEASE_LABEL,
  ).length,
};
