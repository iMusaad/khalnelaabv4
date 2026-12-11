import type { CountryItem } from "@/data/countries";
import type { CountryFacts } from "@/data/countryFacts";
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

export const STREAM_COUNTRY_FACTS: Record<string, CountryFacts> = {
  sweden: {
    capital: "ستوكهولم",
    continent: "أوروبا",
    language: "السويدية",
    population: "حوالي 10.5 مليون",
  },
  greece: {
    capital: "أثينا",
    continent: "أوروبا",
    language: "اليونانية",
    population: "حوالي 10.4 مليون",
  },
};

export const STREAM_CONTENT: Record<string, readonly unknown[]> = {
  "quiz-seerah": seerah,
  "quiz-saudi": saudi,
  "quiz-football": football,
  "quiz-geography": geography,
  word: words,
  wheel,
  draw: proverbs,
  country: STREAM_COUNTRIES,
};
