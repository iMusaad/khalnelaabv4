export type SupermarketItem = {
  id: string;
  name: string;
  size: string;
  price: number;
  image: string;
  author: string;
  license: string;
  source: string;
  prices: { store: string; price: number }[];
};

export const SUPERMARKET_ITEMS: SupermarketItem[] = [
  {
    id: "redbull",
    name: "ريد بول",
    size: "علبة 250 مل",
    price: 11.47,
    image: "/images/c/82ee48e20af5.png",
    author: "Klaas van Buiten",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Red_Bull_ice.jpg",
    prices: [
      {
        store: "كارفور",
        price: 11.5,
      },
      {
        store: "التميمي",
        price: 10.95,
      },
      {
        store: "نعناع",
        price: 11.95,
      },
    ],
  },
  {
    id: "nutella",
    name: "نوتيلا",
    size: "برطمان 750 جرام",
    price: 38.53,
    image: "/images/c/4173e5137972.png",
    author: "Lenore Edman from Sunnyvale, CA",
    license: "CC BY 2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Sconic_Sections_toppings_(9124751290).jpg",
    prices: [
      {
        store: "كارفور",
        price: 38.0,
      },
      {
        store: "لولو",
        price: 38.1,
      },
      {
        store: "التميمي",
        price: 39.5,
      },
    ],
  },
  {
    id: "coke",
    name: "كوكاكولا",
    size: "علبة 320 مل",
    price: 2.75,
    image: "/images/c/866b75a545c0.png",
    author: "AirplaneNiner",
    license: "CC BY 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:20190921_-_Coca-Cola_can_at_OR_Tambo_Airport.jpg",
    prices: [
      {
        store: "كارفور",
        price: 3.0,
      },
      {
        store: "التميمي",
        price: 2.5,
      },
    ],
  },
  {
    id: "pepsi",
    name: "بيبسي",
    size: "علبة 330 مل",
    price: 3.0,
    image: "/images/c/b0e68db4efa2.png",
    author: "Dinkun Chen",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:COCA-COLA_CAN_%26_PEPSI-COLA_CAN_CHINESE_VERSION_(3).jpg",
    prices: [
      {
        store: "كارفور",
        price: 3.0,
      },
      {
        store: "التميمي",
        price: 3.0,
      },
    ],
  },
  {
    id: "kitkat",
    name: "كيت كات",
    size: "4 أصابع 41.5 جرام",
    price: 3.95,
    image: "/images/c/51eb6c04c3ca.png",
    author: "Evan-Amos",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Kit-Kat-Split_(crop).jpg",
    prices: [
      {
        store: "كارفور",
        price: 3.95,
      },
      {
        store: "لولو",
        price: 3.95,
      },
    ],
  },
  {
    id: "toblerone",
    name: "توبليرون",
    size: "100 جرام",
    price: 16.25,
    image: "/images/c/50ca66ae8e98.png",
    author: "Ashley Pomeroy",
    license: "CC BY 3.0",
    source: "https://commons.wikimedia.org/wiki/File:Toblerone_3362.jpg",
    prices: [
      {
        store: "كارفور",
        price: 16.0,
      },
      {
        store: "التميمي",
        price: 16.5,
      },
    ],
  },
  {
    id: "snickers",
    name: "سنيكرز",
    size: "45 جرام",
    price: 3.85,
    image: "/images/c/2adb0499700a.png",
    author: "Famartin",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:2019-01-28_19_55_14_A_Snickers_bar_with_the_wrapper_still_intact_in_the_Dulles_section_of_Sterling,_Loudoun_County,_Virginia.jpg",
    prices: [
      {
        store: "كارفور",
        price: 3.75,
      },
      {
        store: "التميمي",
        price: 3.95,
      },
    ],
  },
  {
    id: "pringles",
    name: "برينجلز",
    size: "165 جرام",
    price: 11.02,
    image: "/images/c/e695b4d18c3a.png",
    author: "C809",
    license: "CC0",
    source: "https://commons.wikimedia.org/wiki/File:Pizza_Pringles.jpg",
    prices: [
      {
        store: "كارفور",
        price: 8.75,
      },
      {
        store: "التميمي",
        price: 10.95,
      },
      {
        store: "لولو",
        price: 13.35,
      },
    ],
  },
  {
    id: "ferrero",
    name: "فيريرو روشيه",
    size: "علبة 16 حبة",
    price: 35.45,
    image: "/images/c/2230972f04b4.png",
    author: "Jacek Halicki",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:2023_Ferrero_Rocher_(1).jpg",
    prices: [
      {
        store: "كارفور",
        price: 33.95,
      },
      {
        store: "التميمي",
        price: 36.95,
      },
    ],
  },
  {
    id: "bueno",
    name: "كيندر بوينو",
    size: "43 جرام",
    price: 3.63,
    image: "/images/c/7df2844f7b71.png",
    author: "Viguple 007",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:A_Java_Monster_alongside_a_Kinder_Bueno.png",
    prices: [
      {
        store: "كارفور",
        price: 3.5,
      },
      {
        store: "التميمي",
        price: 3.75,
      },
    ],
  },
  {
    id: "fanta",
    name: "فانتا برتقال",
    size: "علبة 320 مل",
    price: 2.58,
    image: "/images/c/1551ce2bab49.png",
    author: "Lê Huỳnh Bộ",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Lon_n%C6%B0%E1%BB%9Bc_Panta.jpg",
    prices: [
      {
        store: "كارفور",
        price: 2.66,
      },
      {
        store: "التميمي",
        price: 2.5,
      },
    ],
  },
  {
    id: "indomie",
    name: "إندومي",
    size: "كيس 75 جرام",
    price: 1.38,
    image: "/images/c/607a8cd92947.png",
    author: "Takeaway",
    license: "CC BY-SA 4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:2016_Indomie_Mi_Goreng_Rendang_NL_01.jpg",
    prices: [
      {
        store: "كارفور",
        price: 1.25,
      },
      {
        store: "التميمي",
        price: 1.5,
      },
    ],
  },
  {
    id: "oreo",
    name: "أوريو",
    size: "باكيت 36.8 جرام",
    price: 1.5,
    image: "/images/c/66f40428e32e.png",
    author: "Evan-Amos",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Oreo-Two-Cookies.jpg",
    prices: [
      {
        store: "كارفور",
        price: 1.5,
      },
      {
        store: "التميمي",
        price: 1.5,
      },
    ],
  },
  {
    id: "vimto",
    name: "فيمتو غازي",
    size: "علبة 250 مل",
    price: 2.0,
    image: "/images/c/0d2fd32398af.png",
    author: "GreaterPonce665",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Vimto_Can.jpg",
    prices: [
      { store: "كارفور", price: 2.0 },
      { store: "التميمي", price: 2.0 },
    ],
  },
  {
    id: "twix",
    name: "تويكس",
    size: "قطعة 50 جرام",
    price: 4.25,
    image: "/images/c/e1d099c60bd1.png",
    author: "Evan-Amos",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Twix-broken.jpg",
    prices: [
      { store: "كارفور", price: 4.0 },
      { store: "التميمي", price: 4.5 },
    ],
  },
  {
    id: "bounty",
    name: "باونتي",
    size: "قطعة 57 جرام",
    price: 4.07,
    image: "/images/c/66443f36ab4b.png",
    author: "Evan-Amos",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:Bounty-Split.jpg",
    prices: [
      { store: "كارفور", price: 3.5 },
      { store: "التميمي", price: 3.95 },
      { store: "نعناع", price: 4.75 },
    ],
  },
  {
    id: "mars",
    name: "مارس",
    size: "قطعة 51 جرام",
    price: 4.0,
    image: "/images/c/b7f32cd0ccec.png",
    author: "Jacek Halicki",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:2023_Baton_Mars_(1).jpg",
    prices: [
      { store: "كارفور", price: 3.25 },
      { store: "نعناع", price: 4.75 },
    ],
  },
];
