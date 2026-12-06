type FocusClipBase = {
  id: string;
  question: string;
  answer: string;
  credit: string;
};

export type FocusFileClip = FocusClipBase & {
  kind: "file";
  video: string;
  poster?: string;
};

export type FocusYouTubeClip = FocusClipBase & {
  kind: "youtube";
  youtubeId: string;
  start: number;
  end: number;
};

export type FocusClip = FocusFileClip | FocusYouTubeClip;

export const FOCUS_CLIPS: FocusClip[] = [
  {
    id: "japan-street",
    kind: "file",
    video: "/videos/c/a5551392f982.mp4",
    poster: "/videos/c/32e9215ff4bc.jpg",
    question: "ما الماركة المكتوبة على الحقيبة الزرقاء؟",
    answer: "Adidas",
    credit: "Mixkit · رخصة مجانية",
  },
  {
    id: "shibuya",
    kind: "file",
    video: "/videos/c/629453d5869e.mp4",
    poster: "/videos/c/f40aa353b906.jpg",
    question: "ما لون التاكسي الذي مر بجانب الباص في الوسط؟",
    answer: "أصفر",
    credit: "Mixkit · رخصة مجانية",
  },
  {
    id: "times-square",
    kind: "file",
    video: "/videos/c/e0f0b77f4f47.mp4",
    poster: "/videos/c/91c559cc191e.jpg",
    question: "ما الكلمة المكتوبة على اللوحة الصفراء الطويلة يسار الشاشة؟",
    answer: "Kodak",
    credit: "Mixkit · رخصة مجانية",
  },
  {
    id: "fountain",
    kind: "file",
    video: "/videos/c/8cc6349e20e6.mp4",
    poster: "/videos/c/df3735201e8d.jpg",
    question: "ماذا كان يحمل على ظهره الولد الذي يلبس الأسود؟",
    answer: "دمية صفراء",
    credit: "Mixkit · رخصة مجانية",
  },
  {
    id: "subway",
    kind: "file",
    video: "/videos/c/0ac9730780ac.mp4",
    poster: "/videos/c/ed9b40077180.jpg",
    question: "ما لون جاكيت الشخص الواقف يمين الدرج؟",
    answer: "أحمر",
    credit: "Mixkit · رخصة مجانية",
  },
  {
    id: "las-vegas",
    kind: "file",
    video: "/videos/c/de5fa4305fc8.mp4",
    poster: "/videos/c/b3ac686b7045.jpg",
    question: "ما لون الباص ذي الطابقين؟",
    answer: "أحمر",
    credit: "Mixkit · رخصة مجانية",
  },
  {
    id: "balloons",
    kind: "file",
    video: "/videos/c/53e3402befe7.mp4",
    poster: "/videos/c/48c17913ecad.jpg",
    question: "ما الكلمة المكتوبة على البالون الأحمر والأبيض؟",
    answer: "Puratos",
    credit: "Mixkit · رخصة مجانية",
  },
  {
    id: "fish-market",
    kind: "file",
    video: "/videos/c/72dd00f7e05d.mp4",
    poster: "/videos/c/16121aaf6a67.jpg",
    question: "ما لون الغطاء الذي على العربة يسار الشاشة؟",
    answer: "أزرق",
    credit: "Mixkit · رخصة مجانية",
  },
  {
    id: "grand-central",
    kind: "file",
    video: "/videos/c/54d924984e8b.mp4",
    poster: "/videos/c/821e59a6de41.jpg",
    question: "ما لون الساعة التي فوق الكشك في الوسط؟",
    answer: "ذهبي",
    credit: "Mixkit · رخصة مجانية",
  },
];
