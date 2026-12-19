import { UPCOMING_GAME_IDS } from "@/data/upcomingGames";

export type HomeGame = {
  id: string;
  title: string;
  text: string;
  phone?: boolean;
  image: string;
};

export const ALL_HOME_GAMES: HomeGame[] = [
  {
    id: "logo",
    image: "/images/posters/Logogame-2.png",
    title: "عينك عالشعار",
    text: "جزء صغير من شعار، تعرفونه؟",
  },
  {
    id: "car",
    image: "/images/posters/Cargame-2.png",
    title: "عينك عالموتر",
    text: "تعرفون الموتر من جزء صغير منه؟",
  },
  {
    id: "scramble",
    image: "/images/posters/Whogame-2.png",
    title: "منهو ذا؟",
    text: "واحد يوصف والباقي يخمنون",
    phone: true,
  },
  {
    id: "club",
    image: "/images/posters/Clubgame-2.png",
    title: "وش ناديك؟",
    text: "نعم أو لا لين تعرفون ناديكم",
    phone: true,
  },
  {
    id: "country",
    image: "/images/posters/Countries-2.png",
    title: "وش علمك؟",
    text: "نعم أو لا لين تعرفون علمكم",
    phone: true,
  },
  {
    id: "geo",
    image: "/images/posters/Geogame-3.png",
    title: "ثبّت الموقع",
    text: "صورة لمكان بالسعودية، حطوا الدبوس على الخريطة",
  },
  {
    id: "letters",
    image: "/images/posters/Lettersgame.png",
    title: "خلية الحروف",
    text: "جاوبوا صح ووصلوا طريقكم في الخلية",
  },
  {
    id: "categories",
    image: "/images/posters/Categoriesgame-2.png",
    title: "إنسان حيوان نبات",
    text: "حرف واحد وخمس خانات",
  },
  {
    id: "word",
    image: "/images/posters/wordgame-2.png",
    title: "خمن الكلمة",
    text: "خمس حروف وست محاولات",
  },
  {
    id: "wheel",
    image: "/images/posters/Wheelgame-2.png",
    title: "لف وخمن",
    text: "لفوا العجلة واكشفوا الكلمة",
  },
  {
    id: "draw",
    image: "/images/posters/Proverbgame-2.png",
    title: "خمن المثل",
    text: "إيموجي يوصف مثل، وش هو؟",
  },
  {
    id: "supermarket",
    image: "/images/posters/Supermarketgame.png",
    title: "سوبر ماركت",
    text: "خمنوا سعر المنتج، والأقرب ياخذ النقطة",
  },
  {
    id: "quiz",
    image: "/images/posters/Quizgame-2.png",
    title: "أسئلة وأجوبة",
    text: "من الفئات اللي تختارونها",
  },
];

export const HOME_GAMES = ALL_HOME_GAMES.filter(
  (game) => !UPCOMING_GAME_IDS.includes(game.id),
);
