import { UPCOMING_GAMES } from "@/data/upcomingGames";
import { riyadhDate } from "@/lib/sessionStats";

export const NEXT_RELEASE_LABEL = "1 يناير";

export const RELEASE_NEWS = {
  until: "2027-01-01",
  freshKeys: ["supermarket", "letters", "quiz-dialects"],
  next: NEXT_RELEASE_LABEL,
  nextCount: UPCOMING_GAMES.filter(
    (game) => game.release === NEXT_RELEASE_LABEL,
  ).length,
};

export function showReleaseNews() {
  return riyadhDate() < RELEASE_NEWS.until;
}

export function isFreshGame(key: string) {
  return showReleaseNews() && RELEASE_NEWS.freshKeys.includes(key);
}
