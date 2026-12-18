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
    image: "/images/c/328d8f7a9b41.jpg",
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
    image: "/images/c/7d76ffc780a5.jpg",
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
    image: "/images/c/fc5af5b97a94.jpg",
    author: "M0tty",
    license: "CC BY-SA 3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Coca-cola_50cl_can_-_Italia.jpg",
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
    image: "/images/c/053d2c69bd8d.jpg",
    author: "Chris Woodrich",
    license: "Public domain",
    source:
      "https://commons.wikimedia.org/wiki/File:Pepsi_355_ml,_591_ml,_and_710_ml,_Canada_(obverse),_2026-03-05.jpg",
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
    image: "/images/c/6c8b982ba982.jpg",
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
    image: "/images/c/57305fa78320.jpg",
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
    image: "/images/c/c65bad4269a2.jpg",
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
    image: "/images/c/496451a301b4.jpg",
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
    image: "/images/c/a211dcc41c64.jpg",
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
    image: "/images/c/7bbc5d2c88c3.jpg",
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
    image: "/images/c/f1a1774b0218.jpg",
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
    image: "/images/c/418eb33f6c30.jpg",
    author: "Gunawan Kartapranata",
    license: "CC BY-SA 3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Indomie_Mie_Goreng_Iga_Penyet_1.JPG",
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
    image: "/images/c/aa840474b5de.jpg",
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
];
