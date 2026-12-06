export const UPCOMING_GROUPS = {
  special: "ألعاب خاصة",
  quiz: "أسئلة وأجوبة",
  foreign: "فن أجنبي",
  games: "ألعاب",
} as const;

export type UpcomingGroup = keyof typeof UPCOMING_GROUPS;

export type UpcomingGame = {
  id: string;
  group: UpcomingGroup;
  name: string;
  image?: string;
  content: string[];
  planned?: boolean;
  release?: string;
  href?: string;
};

export const UPCOMING_GAMES: UpcomingGame[] = [
  {
    id: "letters",
    group: "games",
    name: "خلية الحروف",
    image: "/images/posters/Lettersgame.png",
    content: ["مخفية حالياً"],
  },
  {
    id: "focus",
    group: "games",
    name: "ركز يانايم",
    image: "/images/posters/Focusgame.png",
    content: ["مخفية حالياً"],
  },
  {
    id: "categories",
    release: "1 يناير",
    group: "special",
    name: "إنسان حيوان نبات جماد بلاد",
    image: "/images/posters/Categoriesgame-2.png",
    content: ["مخفية حالياً"],
  },
  {
    id: "zoom",
    group: "games",
    name: "عينك عالبوستر",
    image: "/images/posters/Postergame.png",
    content: [],
  },
  {
    id: "quiz-dialects",
    release: "15 ديسمبر",
    group: "quiz",
    name: "أسئلة لهجات",
    image: "/images/posters/Quiz-dialects.png",
    content: ["مخفية حالياً"],
    href: "/match?game=quiz&category=dialects",
  },
  {
    id: "quiz-friends",
    group: "foreign",
    name: "أسئلة فرندز",
    image: "/images/posters/Quiz-friends.png",
    content: ["مخفية حالياً"],
    href: "/match?game=quiz&category=friends",
  },
  {
    id: "special-dakheel",
    release: "1 يناير",
    group: "special",
    name: "مين الدخيل؟",
    image: "/images/posters/Dakheelgame.png",
    content: ["كل لاعب يمسح كود ويشوف دوره"],
    href: "/special/dakheel",
  },
  {
    id: "special-mafia",
    release: "1 يناير",
    group: "special",
    name: "صيد المافيا",
    image: "/images/posters/Mafiagame.png",
    content: ["كل لاعب يمسح كود ويشوف دوره"],
    href: "/special/mafia",
  },
  {
    id: "charades",
    release: "15 ديسمبر",
    group: "games",
    name: "ولا كلمة",
    image: "/images/posters/Charadesgame.png",
    content: [
      "مخططة، ما بديناها",
      "واحد يمسح كود ويشوف كلمة ويمثلها بدون ما يتكلم، وفريقه يخمن",
    ],
    planned: true,
  },
];

export const UPCOMING_GAME_IDS = UPCOMING_GAMES.filter(
  (game) => !game.planned && !game.href,
).map((game) => game.id);
