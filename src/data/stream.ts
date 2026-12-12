import type { CarItem } from "@/data/cars";
import type { CountryItem } from "@/data/countries";
import type { GeoPlace } from "@/data/geoPlaces";
import type { QuizQuestion } from "@/data/quiz";
import type { WheelPuzzle } from "@/data/wheelBoard";

const seerah: QuizQuestion[] = [
  {
    question: "ما أطول سورة في القرآن الكريم؟",
    answer: "سورة البقرة",
    options: ["سورة البقرة", "سورة آل عمران", "سورة النساء", "سورة الأعراف"],
  },
  {
    question: "من الصحابي الملقب بأمين هذه الأمة؟",
    answer: "أبو عبيدة بن الجراح",
    options: [
      "أبو عبيدة بن الجراح",
      "سعد بن أبي وقاص",
      "الزبير بن العوام",
      "طلحة بن عبيدالله",
    ],
  },
  {
    question: "ما السورة الوحيدة في القرآن التي لا تبدأ بالبسملة؟",
    answer: "سورة التوبة",
    options: ["سورة التوبة", "سورة الأنفال", "سورة يونس", "سورة هود"],
  },
  {
    question: "من الصحابي الملقب بسيف الله المسلول؟",
    answer: "خالد بن الوليد",
    options: [
      "خالد بن الوليد",
      "حمزة بن عبدالمطلب",
      "عمرو بن العاص",
      "القعقاع بن عمرو",
    ],
  },
  {
    question: "في أي سنة هجرية كانت غزوة بدر الكبرى؟",
    answer: "السنة الثانية",
    options: [
      "السنة الأولى",
      "السنة الثانية",
      "السنة الثالثة",
      "السنة الخامسة",
    ],
  },
  {
    question: "ما اسم ناقة النبي ﷺ التي هاجر عليها؟",
    answer: "القصواء",
    options: ["القصواء", "الدهماء", "الشهباء", "الحمراء"],
  },
];

const saudi: QuizQuestion[] = [
  {
    question: "ما عاصمة منطقة القصيم الإدارية؟",
    answer: "بريدة",
    options: ["بريدة", "عنيزة", "الرس", "المذنب"],
  },
  {
    question: "ما عاصمة منطقة عسير الإدارية؟",
    answer: "أبها",
    options: ["أبها", "خميس مشيط", "النماص", "بيشة"],
  },
  {
    question:
      "ما اسم أكبر صحراء رملية متصلة في العالم، ويقع أغلبها في السعودية؟",
    answer: "الربع الخالي",
    options: ["الربع الخالي", "النفود الكبير", "الدهناء", "صحراء الجافورة"],
  },
  {
    question: "ما اسم الجسر الذي يربط السعودية بالبحرين؟",
    answer: "جسر الملك فهد",
    options: [
      "جسر الملك فهد",
      "جسر الملك سلمان",
      "جسر الملك عبدالله",
      "جسر الملك خالد",
    ],
  },
  {
    question: "ما المدينة السعودية الملقبة بعروس البحر الأحمر؟",
    answer: "جدة",
    options: ["جدة", "ينبع", "أملج", "جازان"],
  },
  {
    question: "ما الشجرة المرسومة في شعار السعودية؟",
    answer: "النخلة",
    options: ["النخلة", "السدرة", "الزيتونة", "الأثلة"],
  },
];

const football: QuizQuestion[] = [
  {
    question: "من بطل كأس العالم 2022؟",
    answer: "الأرجنتين",
    options: ["الأرجنتين", "فرنسا", "كرواتيا", "المغرب"],
  },
  {
    question: "ما المنتخب العربي الذي وصل إلى نصف نهائي كأس العالم 2022؟",
    answer: "المغرب",
    options: ["المغرب", "تونس", "السعودية", "قطر"],
  },
  {
    question: "في أي دولة أقيمت كأس العالم 2010؟",
    answer: "جنوب أفريقيا",
    options: ["جنوب أفريقيا", "ألمانيا", "البرازيل", "روسيا"],
  },
  {
    question: "إلى أي نادٍ سعودي انضم نيمار عام 2023؟",
    answer: "الهلال",
    options: ["الهلال", "النصر", "الاتحاد", "الأهلي"],
  },
  {
    question: "إلى أي نادٍ سعودي انضم كريم بنزيما عام 2023؟",
    answer: "الاتحاد",
    options: ["الاتحاد", "الهلال", "النصر", "الشباب"],
  },
  {
    question: "ما الدولة التي ستستضيف كأس العالم 2034؟",
    answer: "السعودية",
    options: ["السعودية", "أستراليا", "الصين", "المغرب"],
  },
];

const geography: QuizQuestion[] = [
  {
    question: "ما عاصمة نيوزيلندا؟",
    answer: "ويلينغتون",
    options: ["ويلينغتون", "أوكلاند", "كرايستشيرش", "سيدني"],
  },
  {
    question: "ما أعلى جبل في العالم؟",
    answer: "إيفرست",
    options: ["إيفرست", "كي 2", "كليمنجارو", "مون بلان"],
  },
  {
    question: "ما عاصمة البرازيل؟",
    answer: "برازيليا",
    options: ["برازيليا", "ريو دي جانيرو", "ساو باولو", "سلفادور"],
  },
  {
    question: "ما أكبر دولة في العالم من حيث المساحة؟",
    answer: "روسيا",
    options: ["روسيا", "كندا", "الصين", "الولايات المتحدة"],
  },
  {
    question: "ما المضيق الذي يفصل بين آسيا وأوروبا في مدينة إسطنبول؟",
    answer: "البوسفور",
    options: ["البوسفور", "جبل طارق", "هرمز", "باب المندب"],
  },
  {
    question: "ما أكثر دولة في العالم من حيث عدد السكان؟",
    answer: "الهند",
    options: ["الهند", "الصين", "الولايات المتحدة", "إندونيسيا"],
  },
];

const words = [
  { answer: "فنجان", category: "في المجلس" },
  { answer: "مسبحة", category: "أغراض" },
];

const wheel: WheelPuzzle[] = [
  { answer: "جريش", category: "أكل نجدي" },
  { answer: "البرازيل", category: "دولة" },
];

const proverbs = [
  { image: "/images/c/a29dbabc9ef5.png", answer: "ضرب عصفورين بحجر" },
  { image: "/images/c/1146a0e5d8d0.png", answer: "القافله تسير والكلاب تنبح" },
  { image: "/images/c/a5ac955ced1f.png", answer: "زي الاطرش في الزفه" },
  { image: "/images/c/7db99e529e65.png", answer: "ابعد عن الشر وغني له" },
];

const cars: CarItem[] = [
  {
    id: "s-hilux",
    brand: "تويوتا",
    model: "هايلكس",
    image: "/images/c/9885ded040ad.jpg",
    focusX: 33,
    focusY: 41,
    author: "EurovisionNim",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Toyota_Hilux_Rogue_2nd_facelift_2020_front.jpg",
  },
  {
    id: "s-elantra",
    brand: "هيونداي",
    model: "إلنترا",
    image: "/images/c/cca01e01511d.jpg",
    focusX: 66,
    focusY: 56,
    author: "Mr.choppers",
    license: "CC BY-SA 3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:2021_Hyundai_Elantra_Limited_in_Quartz_White,_front_right.jpg",
  },
  {
    id: "s-tahoe",
    brand: "شفروليه",
    model: "تاهو",
    image: "/images/c/bcaa47bab052.jpg",
    focusX: 53,
    focusY: 42,
    author: "Kevauto",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:2021_Chevrolet_Tahoe_High_Country,_front_12.24.20.jpg",
  },
  {
    id: "s-lexus-es",
    brand: "لكزس",
    model: "ES",
    image: "/images/c/21199e803c16.jpg",
    focusX: 42,
    focusY: 51,
    author: "Kevauto",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:2019_Lexus_ES_350,_front_8.28.19.jpg",
  },
  {
    id: "s-sunny",
    brand: "نيسان",
    model: "صني",
    image: "/images/c/30e7c52cd3a7.jpg",
    focusX: 69,
    focusY: 52,
    author: "Ethan Llamas",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Nissan_Almera_N18_1.0_VL_Turbo_Gun_Metallic.jpg",
  },
  {
    id: "s-accent",
    brand: "هيونداي",
    model: "أكسنت",
    image: "/images/c/a2f1d3f3f3d2.jpg",
    focusX: 29,
    focusY: 46,
    author: "Captainmorlypogi1959",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Hyundai_Accent_1.6_GL_Diesel_2020_(1).jpg",
  },
];

const geo: GeoPlace[] = [
  {
    id: "s-marid-castle",
    place: "قلعة مارد",
    region: "دومة الجندل",
    image: "/images/c/d9c9312a985f.jpg",
    lat: 29.8117,
    lon: 39.8656,
    author: "Richard Mortel",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Marid_Castle,_Dumat_al-Jandal,_Saudi_Arabia,_ca._1st_cent._CE_(2).jpg",
  },
  {
    id: "s-edge-of-the-world",
    place: "حافة العالم",
    region: "الرياض",
    image: "/images/c/38f68b7cc380.jpg",
    lat: 24.95,
    lon: 45.99,
    author: "S0lL0 TRAVELER",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Edge_of_the_World.jpg",
  },
  {
    id: "s-tayma-old-town",
    place: "بلدة تيماء القديمة",
    region: "تيماء",
    image: "/images/c/f34fc8a51a41.jpg",
    lat: 27.63,
    lon: 38.55,
    author: "Richard Mortel",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Old_town_of_Tayma_2020.jpg",
  },
  {
    id: "s-jabal-al-lawz",
    place: "جبل اللوز",
    region: "تبوك",
    image: "/images/c/e8e09b30eab0.jpg",
    lat: 28.654,
    lon: 35.304,
    author: "وكالة الأنباء السعودية",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:الثلوج_تغطي_جبل_اللوز_في_تبوك_2022.jpg",
  },
  {
    id: "s-wadi-lajab",
    place: "وادي لجب",
    region: "جازان",
    image: "/images/c/c2d2f59e1fca.jpg",
    lat: 17.5945,
    lon: 42.9293,
    author: "Saif Arash",
    license: "CC BY 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:The_canyon_of_Wadi_Lajab,_Saudi_Arabia_IMG_1888.jpg",
  },
];

export const STREAM_COUNTRIES: CountryItem[] = [
  {
    id: "sweden",
    nameAr: "السويد",
    nameEn: "Sweden",
    flag: "/images/c/3e951d89dc52.png",
  },
  {
    id: "greece",
    nameAr: "اليونان",
    nameEn: "Greece",
    flag: "/images/c/209535f5b1a5.png",
  },
];

export const STREAM_CONTENT: Record<string, readonly unknown[]> = {
  "quiz-seerah": seerah,
  "quiz-saudi": saudi,
  "quiz-football": football,
  "quiz-geography": geography,
  word: words,
  wheel,
  draw: proverbs,
  country: STREAM_COUNTRIES,
  car: cars,
  geo,
};
