import type { StoreCategory, UnitType } from '../types';

export interface CatalogProduct {
  id: string;
  name: string;
  size?: string;
  category: Exclude<StoreCategory, 'Rice'>;
  unit: Exclude<UnitType, 'kg'>;
  costPrice: number;
  srp: number;
  packSize: number;
  fastMoving?: boolean;
  aliases?: string[];
  imageUrl?: string;
}

export interface RiceCatalogSuggestion {
  id: string;
  name: string;
  costPrice: number;
  srp: number;
  aliases: string[];
}

export const RICE_CATALOG_SUGGESTIONS: RiceCatalogSuggestion[] = [
  {
    "id": "rice-dinorado",
    "name": "Dinorado Rice",
    "costPrice": 54,
    "srp": 64,
    "aliases": [
      "dinorado",
      "bigas"
    ]
  },
  {
    "id": "rice-sinandomeng",
    "name": "Sinandomeng Rice",
    "costPrice": 49,
    "srp": 58,
    "aliases": [
      "sinandomeng",
      "bigas"
    ]
  },
  {
    "id": "rice-jasmin",
    "name": "Jasmin Rice",
    "costPrice": 52,
    "srp": 62,
    "aliases": [
      "jasmine",
      "jasmin",
      "bigas"
    ]
  },
  {
    "id": "rice-ganador",
    "name": "Ganador Rice",
    "costPrice": 53,
    "srp": 62,
    "aliases": [
      "ganador",
      "bigas"
    ]
  },
  {
    "id": "rice-angelica",
    "name": "Angelica Rice",
    "costPrice": 48,
    "srp": 56,
    "aliases": [
      "angelica",
      "bigas"
    ]
  },
  {
    "id": "rice-lion-ivory",
    "name": "Lion Ivory Rice",
    "costPrice": 52,
    "srp": 60,
    "aliases": [
      "lion ivory",
      "ivory",
      "bigas"
    ]
  },
  {
    "id": "rice-well-milled",
    "name": "Well-Milled Rice",
    "costPrice": 44,
    "srp": 52,
    "aliases": [
      "well milled",
      "regular",
      "bigas"
    ]
  },
  {
    "id": "rice-regular-milled",
    "name": "Regular Milled Rice",
    "costPrice": 40,
    "srp": 48,
    "aliases": [
      "regular milled",
      "mura",
      "bigas"
    ]
  },
  {
    "id": "rice-malagkit",
    "name": "Malagkit (Glutinous) Rice",
    "costPrice": 60,
    "srp": 72,
    "aliases": [
      "malagkit",
      "sticky rice",
      "bigas"
    ]
  },
  {
    "id": "rice-brown",
    "name": "Brown Rice",
    "costPrice": 58,
    "srp": 70,
    "aliases": [
      "brown rice",
      "bigas"
    ]
  }
];

export const SARI_SARI_CATALOG: CatalogProduct[] = [
  {
    "id": "nescafe-3-in-1-original-twin-pack",
    "name": "Nescafé 3-in-1 Original",
    "size": "Twin Pack",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 12.5,
    "srp": 16,
    "packSize": 20,
    "fastMoving": true,
    "aliases": [
      "coffee",
      "kape",
      "nescafe"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/761/303/449/4276/front_en.3.200.jpg"
  },
  {
    "id": "nescafe-classic-stick-1-8g",
    "name": "Nescafé Classic Stick",
    "size": "1.8g",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 3,
    "srp": 5,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "coffee",
      "kape",
      "nescafe"
    ]
  },
  {
    "id": "kopiko-brown-coffee-twin-pack",
    "name": "Kopiko Brown Coffee",
    "size": "Twin Pack",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 13,
    "srp": 17,
    "packSize": 20,
    "fastMoving": true,
    "aliases": [
      "coffee",
      "kape brown",
      "kopiko",
      "kape"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/899/600/141/0547/front_en.10.200.jpg"
  },
  {
    "id": "kopiko-blanca-twin-pack",
    "name": "Kopiko Blanca",
    "size": "Twin Pack",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 13,
    "srp": 17,
    "packSize": 20,
    "fastMoving": true,
    "aliases": [
      "coffee",
      "kape blanca",
      "kopiko white",
      "white coffee",
      "kape"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/799/604/741/4326/front_en.3.200.jpg"
  },
  {
    "id": "great-taste-white-twin-pack",
    "name": "Great Taste White",
    "size": "Twin Pack",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 12,
    "srp": 16,
    "packSize": 20,
    "fastMoving": true,
    "aliases": [
      "coffee",
      "kape"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/602/2210/front_en.9.200.jpg"
  },
  {
    "id": "great-taste-premium-trio",
    "name": "Great Taste Premium",
    "size": "Trio",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 9.5,
    "srp": 13,
    "packSize": 20,
    "aliases": [
      "coffee",
      "kape"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/602/4917/front_en.3.200.jpg"
  },
  {
    "id": "san-mig-super-coffee-3-in-1-twin-pack",
    "name": "San Mig Super Coffee 3-in-1",
    "size": "Twin Pack",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 11.5,
    "srp": 15,
    "packSize": 20,
    "aliases": [
      "coffee",
      "kape"
    ]
  },
  {
    "id": "cafe-puro-black-stick-2g",
    "name": "Café Puro Black Stick",
    "size": "2g",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 2.5,
    "srp": 4,
    "packSize": 30,
    "aliases": [
      "coffee",
      "kape",
      "black coffee"
    ]
  },
  {
    "id": "nescafe-original-50g-jar",
    "name": "Nescafé Original",
    "size": "50g jar",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 95,
    "srp": 115,
    "packSize": 12,
    "aliases": [
      "coffee",
      "kape",
      "nescafe"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/501/154/641/5482/front_en.26.200.jpg"
  },
  {
    "id": "birch-tree-coffee-creamer-sachet-25g",
    "name": "Birch Tree Coffee Creamer",
    "size": "sachet 25g",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 7.5,
    "srp": 11,
    "packSize": 24,
    "aliases": [
      "coffee",
      "creamer",
      "gatas",
      "kape"
    ]
  },
  {
    "id": "milo-sachet-24g",
    "name": "Milo Sachet",
    "size": "24g",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 11,
    "srp": 15,
    "packSize": 20,
    "fastMoving": true,
    "aliases": [
      "powdered drinks",
      "tsokolate",
      "chocolate drink",
      "choco"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/615/110/003/4823/front_en.3.200.jpg"
  },
  {
    "id": "bear-brand-milk-powder-33g",
    "name": "Bear Brand Milk Powder",
    "size": "33g",
    "category": "Drinks",
    "unit": "pc",
    "costPrice": 15,
    "srp": 20,
    "packSize": 20,
    "fastMoving": true,
    "aliases": [
      "powdered drinks",
      "gatas",
      "milk",
      "powdered milk"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/036/143/2917/front_en.3.200.jpg"
  },
  {
    "id": "nido-fortified-33g",
    "name": "Nido Fortified",
    "size": "33g",
    "category": "Drinks",
    "unit": "pc",
    "costPrice": 18,
    "srp": 24,
    "packSize": 20,
    "aliases": [
      "powdered drinks",
      "gatas",
      "milk",
      "powdered milk"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/629/401/711/7323/front_en.3.200.jpg"
  },
  {
    "id": "ovaltine-sachet-25g",
    "name": "Ovaltine Sachet",
    "size": "25g",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 9,
    "srp": 13,
    "packSize": 20,
    "aliases": [
      "powdered drinks"
    ]
  },
  {
    "id": "tang-orange-mango-19g",
    "name": "Tang Orange/Mango",
    "size": "19g",
    "category": "Drinks",
    "unit": "pc",
    "costPrice": 6,
    "srp": 9,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "powdered drinks",
      "juice",
      "palamig"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/762/230/063/8030/front_en.4.200.jpg"
  },
  {
    "id": "eight-o-clock-powdered-juice-20g",
    "name": "Eight O'Clock Powdered Juice",
    "size": "20g",
    "category": "Drinks",
    "unit": "pc",
    "costPrice": 5.5,
    "srp": 8,
    "packSize": 24,
    "aliases": [
      "powdered drinks",
      "juice",
      "palamig"
    ]
  },
  {
    "id": "zest-o-powdered-35g-1l-make",
    "name": "Zest-O Powdered",
    "size": "35g, 1L make",
    "category": "Drinks",
    "unit": "pc",
    "costPrice": 11,
    "srp": 15,
    "packSize": 24,
    "aliases": [
      "powdered drinks",
      "juice",
      "palamig"
    ]
  },
  {
    "id": "sun-up-orange-juice-20g",
    "name": "Sun-Up Orange Juice",
    "size": "20g",
    "category": "Drinks",
    "unit": "pc",
    "costPrice": 5,
    "srp": 8,
    "packSize": 24,
    "aliases": [
      "powdered drinks",
      "juice",
      "palamig"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/629/102/500/0012/front_en.3.200.jpg"
  },
  {
    "id": "hi-c-orange-25g",
    "name": "Hi-C Orange",
    "size": "25g",
    "category": "Drinks",
    "unit": "pc",
    "costPrice": 6.5,
    "srp": 10,
    "packSize": 24,
    "aliases": [
      "powdered drinks",
      "juice",
      "palamig"
    ]
  },
  {
    "id": "coffee-mate-creamer-sachet-5g",
    "name": "Coffee-Mate Creamer Sachet",
    "size": "5g",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 1.5,
    "srp": 3,
    "packSize": 100,
    "aliases": [
      "powdered drinks"
    ]
  },
  {
    "id": "wilkins-pure-water-500ml",
    "name": "Wilkins Pure Water",
    "size": "500ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 11,
    "srp": 15,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "bottled beverages",
      "tubig",
      "mineral water",
      "bottled water"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/198/110/7971/front_en.19.200.jpg"
  },
  {
    "id": "wilkins-pure-water-1l",
    "name": "Wilkins Pure Water",
    "size": "1L",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 22,
    "srp": 30,
    "packSize": 12,
    "aliases": [
      "bottled beverages",
      "tubig",
      "mineral water",
      "bottled water"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/198/110/7971/front_en.19.200.jpg"
  },
  {
    "id": "nature-s-spring-water-500ml",
    "name": "Nature's Spring Water",
    "size": "500ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 10,
    "srp": 14,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "bottled beverages",
      "tubig",
      "mineral water",
      "bottled water"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/002/259/243/1147/front_en.5.200.jpg"
  },
  {
    "id": "c2-green-tea-500ml",
    "name": "C2 Green Tea",
    "size": "500ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 24,
    "srp": 30,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "bottled beverages"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/607/2697/front_en.5.200.jpg"
  },
  {
    "id": "zesto-juice-box-200ml",
    "name": "Zesto Juice Box",
    "size": "200ml",
    "category": "Drinks",
    "unit": "pack",
    "costPrice": 9.5,
    "srp": 13,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "bottled beverages"
    ]
  },
  {
    "id": "del-monte-pineapple-juice-240ml",
    "name": "Del Monte Pineapple Juice",
    "size": "240ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 24,
    "srp": 32,
    "packSize": 24,
    "aliases": [
      "bottled beverages"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/002/400/025/7615/front_en.3.200.jpg"
  },
  {
    "id": "minute-maid-pulpy-orange-250ml",
    "name": "Minute Maid Pulpy Orange",
    "size": "250ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 18,
    "srp": 25,
    "packSize": 24,
    "aliases": [
      "bottled beverages"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/890/176/436/2804/front_en.40.200.jpg"
  },
  {
    "id": "chuckie-choco-drink-250ml",
    "name": "Chuckie Choco Drink",
    "size": "250ml",
    "category": "Drinks",
    "unit": "pc",
    "costPrice": 18,
    "srp": 24,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "bottled beverages"
    ]
  },
  {
    "id": "yakult-single-bottle",
    "name": "Yakult",
    "size": "single bottle",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 50,
    "fastMoving": true,
    "aliases": [
      "bottled beverages"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/750/102/550/0078/front_en.4.200.jpg"
  },
  {
    "id": "vitamilk-soya-300ml",
    "name": "Vitamilk Soya",
    "size": "300ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 22,
    "srp": 28,
    "packSize": 24,
    "aliases": [
      "bottled beverages"
    ]
  },
  {
    "id": "coca-cola-mismo-295ml",
    "name": "Coca-Cola Mismo",
    "size": "295ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 16.5,
    "srp": 22,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "soft drinks",
      "coke",
      "softdrinks",
      "soda"
    ]
  },
  {
    "id": "coca-cola-sakto-200ml",
    "name": "Coca-Cola Sakto",
    "size": "200ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 13,
    "srp": 18,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "soft drinks",
      "coke",
      "softdrinks",
      "soda"
    ]
  },
  {
    "id": "coca-cola-1-5l-pet",
    "name": "Coca-Cola",
    "size": "1.5L PET",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 68,
    "srp": 85,
    "packSize": 6,
    "aliases": [
      "soft drinks",
      "coke",
      "softdrinks",
      "soda"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/695/476/741/0494/front_en.3.200.jpg"
  },
  {
    "id": "sprite-mismo-295ml",
    "name": "Sprite Mismo",
    "size": "295ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 16.5,
    "srp": 22,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "soft drinks",
      "softdrinks",
      "soda"
    ]
  },
  {
    "id": "royal-tru-orange-mismo-295ml",
    "name": "Royal Tru-Orange Mismo",
    "size": "295ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 16.5,
    "srp": 22,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "soft drinks",
      "softdrinks",
      "soda"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/198/111/8571/front_en.3.200.jpg"
  },
  {
    "id": "rc-cola-big-1l",
    "name": "RC Cola Big",
    "size": "1L",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 28,
    "srp": 38,
    "packSize": 12,
    "aliases": [
      "soft drinks",
      "softdrinks",
      "soda"
    ]
  },
  {
    "id": "rc-cola-small-250ml",
    "name": "RC Cola Small",
    "size": "250ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 12,
    "srp": 17,
    "packSize": 24,
    "aliases": [
      "soft drinks",
      "softdrinks",
      "soda"
    ]
  },
  {
    "id": "mountain-dew-mismo-295ml",
    "name": "Mountain Dew Mismo",
    "size": "295ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 16.5,
    "srp": 22,
    "packSize": 24,
    "aliases": [
      "soft drinks",
      "softdrinks",
      "soda"
    ]
  },
  {
    "id": "pop-cola-250ml",
    "name": "Pop Cola",
    "size": "250ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 11,
    "srp": 15,
    "packSize": 24,
    "aliases": [
      "soft drinks",
      "softdrinks",
      "soda"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/594/232/820/2061/front_en.16.200.jpg"
  },
  {
    "id": "pepsi-mismo-295ml",
    "name": "Pepsi Mismo",
    "size": "295ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 16.5,
    "srp": 22,
    "packSize": 24,
    "aliases": [
      "soft drinks",
      "softdrinks",
      "soda"
    ]
  },
  {
    "id": "cobra-energy-drink-yellow-240ml",
    "name": "Cobra Energy Drink Yellow",
    "size": "240ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 18,
    "srp": 24,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "energy drinks"
    ]
  },
  {
    "id": "sting-energy-240ml-red-gold",
    "name": "Sting Energy",
    "size": "240ml, Red/Gold",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 22,
    "srp": 28,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "energy drinks"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/893/458/823/2114/front_en.32.200.jpg"
  },
  {
    "id": "red-bull-250ml-can",
    "name": "Red Bull",
    "size": "250ml can",
    "category": "Drinks",
    "unit": "can",
    "costPrice": 45,
    "srp": 55,
    "packSize": 24,
    "aliases": [
      "energy drinks"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/061/126/981/8994/front_en.93.200.jpg"
  },
  {
    "id": "gatorade-500ml",
    "name": "Gatorade",
    "size": "500ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 42,
    "srp": 50,
    "packSize": 12,
    "aliases": [
      "energy drinks"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/780/162/000/2961/front_es.17.200.jpg"
  },
  {
    "id": "pocari-sweat-500ml",
    "name": "Pocari Sweat",
    "size": "500ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 48,
    "srp": 58,
    "packSize": 12,
    "aliases": [
      "energy drinks"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/899/703/511/1110/front_id.4.200.jpg"
  },
  {
    "id": "lipovitan-100ml",
    "name": "Lipovitan",
    "size": "100ml",
    "category": "Drinks",
    "unit": "bottle",
    "costPrice": 16,
    "srp": 22,
    "packSize": 24,
    "aliases": [
      "energy drinks"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/034/824/600/2014/front_en.3.200.jpg"
  },
  {
    "id": "extra-joss-sachet-4g",
    "name": "Extra Joss Sachet",
    "size": "4g",
    "category": "Drinks",
    "unit": "sachet",
    "costPrice": 7,
    "srp": 11,
    "packSize": 24,
    "aliases": [
      "energy drinks"
    ]
  },
  {
    "id": "lucky-me-pancit-canton-original-60g",
    "name": "Lucky Me! Pancit Canton Original",
    "size": "60g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 14.5,
    "srp": 18,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "instant noodles",
      "canton",
      "noodles",
      "lucky me"
    ]
  },
  {
    "id": "lucky-me-pancit-canton-chilimansi-60g",
    "name": "Lucky Me! Pancit Canton Chilimansi",
    "size": "60g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 14.5,
    "srp": 18,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "instant noodles",
      "canton",
      "noodles",
      "lucky me"
    ]
  },
  {
    "id": "lucky-me-pancit-canton-sweet-spicy-60g",
    "name": "Lucky Me! Pancit Canton Sweet & Spicy",
    "size": "60g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 14.5,
    "srp": 18,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "instant noodles",
      "canton",
      "noodles",
      "lucky me"
    ]
  },
  {
    "id": "lucky-me-beef-mami-55g",
    "name": "Lucky Me! Beef Mami",
    "size": "55g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 10.5,
    "srp": 14,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "instant noodles",
      "noodles"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/777/027/2141/front_en.3.200.jpg"
  },
  {
    "id": "lucky-me-chicken-mami-55g",
    "name": "Lucky Me! Chicken Mami",
    "size": "55g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 10.5,
    "srp": 14,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "instant noodles",
      "noodles"
    ]
  },
  {
    "id": "lucky-me-la-paz-batchoy-55g",
    "name": "Lucky Me! La Paz Batchoy",
    "size": "55g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 10.5,
    "srp": 14,
    "packSize": 24,
    "aliases": [
      "instant noodles",
      "noodles"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/777/027/1168/front_en.6.200.jpg"
  },
  {
    "id": "payless-xtra-big-pancit-canton",
    "name": "Payless Xtra Big Pancit Canton",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 16,
    "srp": 20,
    "packSize": 12,
    "aliases": [
      "instant noodles",
      "canton",
      "noodles",
      "lucky me"
    ]
  },
  {
    "id": "nissin-cup-noodles-seafood-40g",
    "name": "Nissin Cup Noodles Seafood",
    "size": "40g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 21,
    "srp": 26,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "instant noodles",
      "noodles"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/490/210/525/2505/front_ja.5.200.jpg"
  },
  {
    "id": "nissin-yakisoba-109g",
    "name": "Nissin Yakisoba",
    "size": "109g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 32,
    "srp": 40,
    "packSize": 12,
    "aliases": [
      "instant noodles",
      "noodles"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/871/242/936/1502/front_de.50.200.jpg"
  },
  {
    "id": "homi-instant-mami",
    "name": "Homi Instant Mami",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 9.5,
    "srp": 13,
    "packSize": 24,
    "aliases": [
      "instant noodles",
      "noodles"
    ]
  },
  {
    "id": "quickchow-pancit-canton",
    "name": "Quickchow Pancit Canton",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 12,
    "srp": 16,
    "packSize": 24,
    "aliases": [
      "instant noodles",
      "canton",
      "noodles",
      "lucky me"
    ]
  },
  {
    "id": "sotanghon-small-pack",
    "name": "Sotanghon",
    "size": "Small Pack",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 18,
    "srp": 25,
    "packSize": 12,
    "aliases": [
      "instant noodles"
    ]
  },
  {
    "id": "bihon-small-pack",
    "name": "Bihon",
    "size": "Small Pack",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 18,
    "srp": 25,
    "packSize": 12,
    "aliases": [
      "instant noodles"
    ]
  },
  {
    "id": "misua-small-pack",
    "name": "Misua",
    "size": "Small Pack",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 8,
    "srp": 12,
    "packSize": 12,
    "aliases": [
      "instant noodles"
    ]
  },
  {
    "id": "spaghetti-pasta-500g",
    "name": "Spaghetti Pasta",
    "size": "500g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 62,
    "srp": 75,
    "packSize": 6,
    "aliases": [
      "instant noodles"
    ]
  },
  {
    "id": "spaghetti-sauce-pouch-250g",
    "name": "Spaghetti Sauce Pouch",
    "size": "250g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 35,
    "srp": 42,
    "packSize": 12,
    "aliases": [
      "instant noodles"
    ]
  },
  {
    "id": "mega-sardines-green-155g",
    "name": "Mega Sardines Green",
    "size": "155g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 22.5,
    "srp": 28,
    "packSize": 10,
    "fastMoving": true,
    "aliases": [
      "canned goods",
      "sardinas",
      "de lata"
    ]
  },
  {
    "id": "mega-sardines-red-155g",
    "name": "Mega Sardines Red",
    "size": "155g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 22.5,
    "srp": 28,
    "packSize": 10,
    "fastMoving": true,
    "aliases": [
      "canned goods",
      "sardinas",
      "de lata"
    ]
  },
  {
    "id": "555-sardines-155g",
    "name": "555 Sardines",
    "size": "155g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 21,
    "srp": 26,
    "packSize": 10,
    "fastMoving": true,
    "aliases": [
      "canned goods",
      "sardinas",
      "de lata"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/074/848/520/0040/front_en.45.200.jpg"
  },
  {
    "id": "ligo-sardines-chili-155g",
    "name": "Ligo Sardines Chili",
    "size": "155g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 23,
    "srp": 28,
    "packSize": 10,
    "aliases": [
      "canned goods",
      "sardinas",
      "de lata"
    ]
  },
  {
    "id": "young-s-town-sardines-155g",
    "name": "Young's Town Sardines",
    "size": "155g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 21,
    "srp": 26,
    "packSize": 10,
    "aliases": [
      "canned goods",
      "sardinas",
      "de lata"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/052/762/9083/front_en.26.200.jpg"
  },
  {
    "id": "argentina-corned-beef-175g",
    "name": "Argentina Corned Beef",
    "size": "175g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 42,
    "srp": 50,
    "packSize": 10,
    "fastMoving": true,
    "aliases": [
      "canned goods",
      "de lata",
      "karne"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/074/848/580/1803/front_en.12.200.jpg"
  },
  {
    "id": "purefoods-star-corned-beef-150g",
    "name": "Purefoods Star Corned Beef",
    "size": "150g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 36,
    "srp": 42,
    "packSize": 10,
    "aliases": [
      "canned goods",
      "de lata",
      "karne"
    ]
  },
  {
    "id": "cdo-karne-norte-150g",
    "name": "CDO Karne Norte",
    "size": "150g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 32,
    "srp": 38,
    "packSize": 10,
    "aliases": [
      "canned goods",
      "de lata",
      "karne"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/024/990/8848/front_en.16.200.jpg"
  },
  {
    "id": "argentina-meat-loaf-150g",
    "name": "Argentina Meat Loaf",
    "size": "150g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 25,
    "srp": 30,
    "packSize": 10,
    "aliases": [
      "canned goods"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/473/841/380/0738/front_en.3.200.jpg"
  },
  {
    "id": "cdo-liver-spread-85g",
    "name": "CDO Liver Spread",
    "size": "85g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 22,
    "srp": 28,
    "packSize": 12,
    "aliases": [
      "canned goods"
    ]
  },
  {
    "id": "purefoods-luncheon-meat-165g",
    "name": "Purefoods Luncheon Meat",
    "size": "165g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 88,
    "srp": 105,
    "packSize": 10,
    "aliases": [
      "canned goods"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/888/703/0013/front_en.9.200.jpg"
  },
  {
    "id": "century-tuna-flakes-in-oil-155g",
    "name": "Century Tuna Flakes in Oil",
    "size": "155g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 41,
    "srp": 48,
    "packSize": 10,
    "aliases": [
      "canned goods",
      "de lata",
      "isda"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/074/848/510/0081/front_en.41.200.jpg"
  },
  {
    "id": "555-tuna-spanish-style-155g",
    "name": "555 Tuna Spanish Style",
    "size": "155g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 35,
    "srp": 42,
    "packSize": 10,
    "aliases": [
      "canned goods",
      "de lata",
      "isda"
    ]
  },
  {
    "id": "del-monte-tomato-sauce-pouch-200g",
    "name": "Del Monte Tomato Sauce Pouch",
    "size": "200g",
    "category": "Canned & Noodles",
    "unit": "pack",
    "costPrice": 18,
    "srp": 24,
    "packSize": 12,
    "aliases": [
      "canned goods"
    ]
  },
  {
    "id": "del-monte-fruit-cocktail-432g",
    "name": "Del Monte Fruit Cocktail",
    "size": "432g",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 95,
    "srp": 115,
    "packSize": 6,
    "aliases": [
      "canned goods"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/872/086/519/0976/front_en.3.200.jpg"
  },
  {
    "id": "vienna-sausage-small-can",
    "name": "Vienna Sausage",
    "size": "small can",
    "category": "Canned & Noodles",
    "unit": "can",
    "costPrice": 32,
    "srp": 40,
    "packSize": 12,
    "aliases": [
      "canned goods"
    ]
  },
  {
    "id": "skyflakes-crackers-single-pack",
    "name": "SkyFlakes Crackers",
    "size": "single pack",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "biscuits",
      "biskwit",
      "biscuit",
      "crackers"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/075/051/503/1029/front_en.3.200.jpg"
  },
  {
    "id": "fita-crackers-single-pack",
    "name": "Fita Crackers",
    "size": "single pack",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "biscuits",
      "biskwit",
      "biscuit",
      "crackers"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/075/051/501/7450/front_en.3.200.jpg"
  },
  {
    "id": "m-y-san-grahams-single",
    "name": "M.Y. San Grahams",
    "size": "Single",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 9,
    "srp": 13,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "biscuits"
    ]
  },
  {
    "id": "hansel-sandwich-single",
    "name": "Hansel Sandwich",
    "size": "Single",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 9,
    "srp": 13,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "biscuits",
      "biskwit",
      "biscuit",
      "crackers"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/048/000/921/1194/front_en.4.200.jpg"
  },
  {
    "id": "rebisco-sandwich-single",
    "name": "Rebisco Sandwich",
    "size": "Single",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "biscuits",
      "biskwit",
      "biscuit",
      "crackers"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/009/211/3260/front_en.38.200.jpg"
  },
  {
    "id": "magic-flakes-single",
    "name": "Magic Flakes",
    "size": "Single",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 30,
    "aliases": [
      "biscuits",
      "biskwit",
      "biscuit",
      "crackers"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/608/7684/front_en.3.200.jpg"
  },
  {
    "id": "presto-creams-single",
    "name": "Presto Creams",
    "size": "Single",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 8,
    "srp": 11,
    "packSize": 30,
    "aliases": [
      "biscuits",
      "biskwit",
      "biscuit",
      "crackers"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/007/9968/front_en.6.200.jpg"
  },
  {
    "id": "bingo-sandwich-single",
    "name": "Bingo Sandwich",
    "size": "Single",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 8,
    "srp": 11,
    "packSize": 30,
    "aliases": [
      "biscuits",
      "biskwit",
      "biscuit",
      "crackers"
    ]
  },
  {
    "id": "cream-o-sandwich-single",
    "name": "Cream-O Sandwich",
    "size": "Single",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 30,
    "aliases": [
      "biscuits",
      "biskwit",
      "biscuit",
      "crackers"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/611/2560/front_en.3.200.jpg"
  },
  {
    "id": "fudgee-barr-single",
    "name": "Fudgee Barr",
    "size": "Single",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 24,
    "aliases": [
      "biscuits",
      "biskwit",
      "biscuit",
      "crackers"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/009/255/0911/front_en.21.200.jpg"
  },
  {
    "id": "eng-bee-tin-hopia-small",
    "name": "Eng Bee Tin Hopia",
    "size": "Small",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 12,
    "srp": 16,
    "packSize": 12,
    "aliases": [
      "biscuits"
    ]
  },
  {
    "id": "piattos-40g",
    "name": "Piattos",
    "size": "40g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 16,
    "srp": 22,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/666/5271/front_en.3.200.jpg"
  },
  {
    "id": "nova-multigrain-40g",
    "name": "Nova Multigrain",
    "size": "40g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 16,
    "srp": 22,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/666/3802/front_en.58.200.jpg"
  },
  {
    "id": "chippy-barbecue-27g",
    "name": "Chippy Barbecue",
    "size": "27g",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 8,
    "srp": 12,
    "packSize": 20,
    "fastMoving": true,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ]
  },
  {
    "id": "clover-chips-60g",
    "name": "Clover Chips",
    "size": "60g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 14,
    "srp": 20,
    "packSize": 20,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/021/612/6800/front_en.7.200.jpg"
  },
  {
    "id": "v-cut-spicy-bbq-60g",
    "name": "V-Cut Spicy BBQ",
    "size": "60g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 16,
    "srp": 22,
    "packSize": 12,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/400/358/610/0795/front_de.3.200.jpg"
  },
  {
    "id": "tortillos-cheese-40g",
    "name": "Tortillos Cheese",
    "size": "40g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 14,
    "srp": 20,
    "packSize": 12,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/613/8546/front_en.3.200.jpg"
  },
  {
    "id": "oishi-prawn-crackers-small",
    "name": "Oishi Prawn Crackers",
    "size": "Small",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 8,
    "srp": 12,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/174/177/012/2460/front_en.3.200.jpg"
  },
  {
    "id": "oishi-pillows-38g",
    "name": "Oishi Pillows",
    "size": "38g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 11,
    "srp": 15,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/019/415/1320/front_en.3.200.jpg"
  },
  {
    "id": "ding-dong-mixed-nuts-small",
    "name": "Ding Dong Mixed Nuts",
    "size": "Small",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 24,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/009/233/0100/front_en.3.200.jpg"
  },
  {
    "id": "boy-bawang-100g",
    "name": "Boy Bawang",
    "size": "100g",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 22,
    "srp": 28,
    "packSize": 12,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack",
      "garlic"
    ]
  },
  {
    "id": "roller-coaster-60g",
    "name": "Roller Coaster",
    "size": "60g",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 14,
    "srp": 20,
    "packSize": 20,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/666/1006/front_en.32.200.jpg"
  },
  {
    "id": "cheese-ring-60g",
    "name": "Cheese Ring",
    "size": "60g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 11,
    "srp": 15,
    "packSize": 20,
    "fastMoving": true,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/930/063/358/8526/front_en.7.200.jpg"
  },
  {
    "id": "mr-chips-60g",
    "name": "Mr. Chips",
    "size": "60g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 14,
    "srp": 20,
    "packSize": 20,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/665/3094/front_en.43.200.jpg"
  },
  {
    "id": "marty-s-cracklin-90g",
    "name": "Marty's Cracklin'",
    "size": "90g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 22,
    "srp": 28,
    "packSize": 12,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/019/415/2884/front_en.3.200.jpg"
  },
  {
    "id": "mang-juan-60g",
    "name": "Mang Juan",
    "size": "60g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 11,
    "srp": 15,
    "packSize": 20,
    "aliases": [
      "chips and snacks",
      "chichirya",
      "junk food",
      "chips",
      "snack"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/611/5943/front_en.3.200.jpg"
  },
  {
    "id": "maxx-candy-per-piece",
    "name": "Maxx Candy",
    "size": "Per Piece",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 0.55,
    "srp": 1,
    "packSize": 100,
    "fastMoving": true,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/001/630/5016/front_en.3.200.jpg"
  },
  {
    "id": "snow-bear-candy-per-piece",
    "name": "Snow Bear Candy",
    "size": "Per Piece",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 0.55,
    "srp": 1,
    "packSize": 100,
    "fastMoving": true,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ]
  },
  {
    "id": "mentos-single-roll",
    "name": "Mentos",
    "size": "single roll",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 14,
    "srp": 18,
    "packSize": 24,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/46214638/front_en.7.200.jpg"
  },
  {
    "id": "choc-nut-per-piece",
    "name": "Choc-Nut",
    "size": "Per Piece",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 1.5,
    "srp": 3,
    "packSize": 100,
    "fastMoving": true,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/942/190/585/4764/front_en.20.200.jpg"
  },
  {
    "id": "cloud-9-mini",
    "name": "Cloud 9 Mini",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 7,
    "srp": 10,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ]
  },
  {
    "id": "stick-o-junior",
    "name": "Stick-O Junior",
    "category": "Snacks",
    "unit": "sachet",
    "costPrice": 10,
    "srp": 15,
    "packSize": 24,
    "aliases": [
      "chocolates and candies"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/016/614/2325/front_en.15.200.jpg"
  },
  {
    "id": "kitkat-2-finger",
    "name": "KitKat 2-Finger",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 18,
    "srp": 25,
    "packSize": 24,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/844/529/170/8075/front_en.4.200.jpg"
  },
  {
    "id": "hershey-s-kisses-per-piece",
    "name": "Hershey's Kisses",
    "size": "Per Piece",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 4,
    "srp": 6,
    "packSize": 100,
    "aliases": [
      "chocolates and candies"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/005/660/062/0766/front_fr.14.200.jpg"
  },
  {
    "id": "toblerone-tiny",
    "name": "Toblerone Tiny",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 22,
    "srp": 30,
    "packSize": 24,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/007/022/101/3639/front_en.3.200.jpg"
  },
  {
    "id": "white-rabbit-per-piece",
    "name": "White Rabbit",
    "size": "Per Piece",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 1.5,
    "srp": 3,
    "packSize": 100,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/932/873/100/0504/front_en.3.200.jpg"
  },
  {
    "id": "goya-chocolate-bar-35g",
    "name": "Goya Chocolate Bar",
    "size": "35g",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 18,
    "srp": 25,
    "packSize": 24,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/651/704/2009/front_en.12.200.jpg"
  },
  {
    "id": "mik-mik-powdered-candy",
    "name": "Mik-Mik Powdered Candy",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 2.5,
    "srp": 5,
    "packSize": 50,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ]
  },
  {
    "id": "marbles-bubble-gum-per-piece",
    "name": "Marbles Bubble Gum",
    "size": "Per Piece",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 1,
    "srp": 2,
    "packSize": 100,
    "aliases": [
      "chocolates and candies"
    ]
  },
  {
    "id": "lollipop-yummy-sweet-corn",
    "name": "Lollipop",
    "size": "Yummy/Sweet Corn",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 1.5,
    "srp": 3,
    "packSize": 100,
    "aliases": [
      "chocolates and candies",
      "kendi",
      "matamis",
      "chocolate"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/084/665/600/6573/front_en.4.200.jpg"
  },
  {
    "id": "gardenia-classic-white-loaf-600g",
    "name": "Gardenia Classic White Loaf",
    "size": "600g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 78,
    "srp": 92,
    "packSize": 6,
    "fastMoving": true,
    "aliases": [
      "bread and bakery items"
    ]
  },
  {
    "id": "gardenia-whole-wheat-450g",
    "name": "Gardenia Whole Wheat",
    "size": "450g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 88,
    "srp": 105,
    "packSize": 6,
    "aliases": [
      "bread and bakery items"
    ]
  },
  {
    "id": "pan-de-sal-per-piece-local-supplier",
    "name": "Pan de Sal",
    "size": "per piece, local supplier",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 2.5,
    "srp": 4,
    "packSize": 100,
    "fastMoving": true,
    "aliases": [
      "bread and bakery items"
    ]
  },
  {
    "id": "monay-per-piece",
    "name": "Monay",
    "size": "Per Piece",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 6,
    "srp": 10,
    "packSize": 50,
    "aliases": [
      "bread and bakery items"
    ]
  },
  {
    "id": "spanish-bread-per-piece",
    "name": "Spanish Bread",
    "size": "Per Piece",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 6,
    "srp": 10,
    "packSize": 50,
    "aliases": [
      "bread and bakery items"
    ]
  },
  {
    "id": "ensaymada-per-piece",
    "name": "Ensaymada",
    "size": "Per Piece",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 12,
    "srp": 18,
    "packSize": 24,
    "aliases": [
      "bread and bakery items"
    ]
  },
  {
    "id": "bread-pan-lemon-pinipig",
    "name": "Bread Pan",
    "size": "Lemon/Pinipig",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 9,
    "srp": 13,
    "packSize": 24,
    "aliases": [
      "bread and bakery items"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/019/417/3223/front_en.4.200.jpg"
  },
  {
    "id": "loaf-bread-tasty-450g",
    "name": "Loaf Bread Tasty",
    "size": "450g",
    "category": "Snacks",
    "unit": "pack",
    "costPrice": 65,
    "srp": 80,
    "packSize": 6,
    "aliases": [
      "bread and bakery items"
    ]
  },
  {
    "id": "cheese-bread-per-piece",
    "name": "Cheese Bread",
    "size": "Per Piece",
    "category": "Snacks",
    "unit": "pc",
    "costPrice": 6,
    "srp": 10,
    "packSize": 30,
    "aliases": [
      "bread and bakery items"
    ]
  },
  {
    "id": "alaska-evaporated-milk-370ml",
    "name": "Alaska Evaporated Milk",
    "size": "370ml",
    "category": "Sari-Sari",
    "unit": "can",
    "costPrice": 43,
    "srp": 50,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "dairy products",
      "evap",
      "gatas"
    ]
  },
  {
    "id": "alaska-condensed-milk-300ml",
    "name": "Alaska Condensed Milk",
    "size": "300ml",
    "category": "Sari-Sari",
    "unit": "can",
    "costPrice": 62,
    "srp": 72,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "dairy products",
      "condense",
      "gatas"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/057/512/0167/front_en.3.200.jpg"
  },
  {
    "id": "carnation-evaporada-370ml",
    "name": "Carnation Evaporada",
    "size": "370ml",
    "category": "Sari-Sari",
    "unit": "can",
    "costPrice": 45,
    "srp": 52,
    "packSize": 12,
    "aliases": [
      "dairy products",
      "evap",
      "gatas"
    ]
  },
  {
    "id": "liberty-condensada-300ml",
    "name": "Liberty Condensada",
    "size": "300ml",
    "category": "Sari-Sari",
    "unit": "can",
    "costPrice": 60,
    "srp": 70,
    "packSize": 12,
    "aliases": [
      "dairy products",
      "condense",
      "gatas"
    ]
  },
  {
    "id": "magnolia-fresh-milk-1l",
    "name": "Magnolia Fresh Milk",
    "size": "1L",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 110,
    "srp": 130,
    "packSize": 6,
    "aliases": [
      "dairy products"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/535/860/1086/front_en.17.200.jpg"
  },
  {
    "id": "cheez-whiz-pouch-220g",
    "name": "Cheez Whiz Pouch",
    "size": "220g",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 78,
    "srp": 95,
    "packSize": 6,
    "aliases": [
      "dairy products"
    ]
  },
  {
    "id": "quickmelt-cheese-165g",
    "name": "Quickmelt Cheese",
    "size": "165g",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 78,
    "srp": 95,
    "packSize": 6,
    "aliases": [
      "dairy products"
    ]
  },
  {
    "id": "eden-cheese-165g-block",
    "name": "Eden Cheese",
    "size": "165g block",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 78,
    "srp": 95,
    "packSize": 6,
    "aliases": [
      "dairy products"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/864/702/0094/front_en.35.200.jpg"
  },
  {
    "id": "anchor-butter-small",
    "name": "Anchor Butter",
    "size": "Small",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 95,
    "srp": 115,
    "packSize": 6,
    "aliases": [
      "dairy products"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/500/024/672/8725/front_en.52.200.jpg"
  },
  {
    "id": "egg-large-per-tray-of-30",
    "name": "Egg, large",
    "size": "per tray of 30",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 240,
    "srp": 270,
    "packSize": 1,
    "fastMoving": true,
    "aliases": [
      "dairy products",
      "itlog"
    ]
  },
  {
    "id": "egg-per-piece",
    "name": "Egg",
    "size": "Per Piece",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 8,
    "srp": 10,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "dairy products",
      "itlog"
    ]
  },
  {
    "id": "purefoods-tender-juicy-hotdog-1kg",
    "name": "Purefoods Tender Juicy Hotdog",
    "size": "1kg",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 235,
    "srp": 270,
    "packSize": 4,
    "fastMoving": true,
    "aliases": [
      "frozen products"
    ]
  },
  {
    "id": "cdo-hotdog-classic-1kg",
    "name": "CDO Hotdog Classic",
    "size": "1kg",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 215,
    "srp": 250,
    "packSize": 4,
    "fastMoving": true,
    "aliases": [
      "frozen products"
    ]
  },
  {
    "id": "virginia-tocino-450g",
    "name": "Virginia Tocino",
    "size": "450g",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 95,
    "srp": 115,
    "packSize": 6,
    "aliases": [
      "frozen products"
    ]
  },
  {
    "id": "pampanga-s-best-longganisa-250g",
    "name": "Pampanga's Best Longganisa",
    "size": "250g",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 80,
    "srp": 98,
    "packSize": 6,
    "aliases": [
      "frozen products"
    ]
  },
  {
    "id": "magnolia-chicken-nuggets-200g",
    "name": "Magnolia Chicken Nuggets",
    "size": "200g",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 95,
    "srp": 115,
    "packSize": 6,
    "aliases": [
      "frozen products"
    ]
  },
  {
    "id": "selecta-ice-cream-1l",
    "name": "Selecta Ice Cream",
    "size": "1L",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 175,
    "srp": 210,
    "packSize": 4,
    "fastMoving": true,
    "aliases": [
      "frozen products"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/008/604/7472/front_en.3.200.jpg"
  },
  {
    "id": "selecta-cornetto-single",
    "name": "Selecta Cornetto Single",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 28,
    "srp": 38,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "frozen products"
    ]
  },
  {
    "id": "magnum-mini-single",
    "name": "Magnum Mini",
    "size": "Single",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 38,
    "srp": 50,
    "packSize": 12,
    "aliases": [
      "frozen products"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/869/063/791/0838/front_en.8.200.jpg"
  },
  {
    "id": "frozen-bangus-per-piece",
    "name": "Frozen Bangus",
    "size": "Per Piece",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 65,
    "srp": 85,
    "packSize": 6,
    "aliases": [
      "frozen products"
    ]
  },
  {
    "id": "ice-candy-per-piece-homemade",
    "name": "Ice Candy",
    "size": "per piece, homemade",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 4,
    "srp": 8,
    "packSize": 50,
    "fastMoving": true,
    "aliases": [
      "frozen products",
      "kendi",
      "matamis",
      "chocolate"
    ]
  },
  {
    "id": "silver-swan-soy-sauce-200ml",
    "name": "Silver Swan Soy Sauce",
    "size": "200ml",
    "category": "Condiments",
    "unit": "bottle",
    "costPrice": 12.5,
    "srp": 16,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "toyo"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/034/400/1970/front_en.3.200.jpg"
  },
  {
    "id": "silver-swan-soy-sauce-1l",
    "name": "Silver Swan Soy Sauce",
    "size": "1L",
    "category": "Condiments",
    "unit": "bottle",
    "costPrice": 55,
    "srp": 70,
    "packSize": 6,
    "aliases": [
      "toyo"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/034/400/1970/front_en.3.200.jpg"
  },
  {
    "id": "datu-puti-soy-sauce-200ml",
    "name": "Datu Puti Soy Sauce",
    "size": "200ml",
    "category": "Condiments",
    "unit": "bottle",
    "costPrice": 12.5,
    "srp": 16,
    "packSize": 12,
    "aliases": [
      "toyo"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/166/850/0224/front_en.28.200.jpg"
  },
  {
    "id": "silver-swan-vinegar-200ml",
    "name": "Silver Swan Vinegar",
    "size": "200ml",
    "category": "Condiments",
    "unit": "bottle",
    "costPrice": 10.5,
    "srp": 14,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "suka"
    ]
  },
  {
    "id": "datu-puti-vinegar-385ml",
    "name": "Datu Puti Vinegar",
    "size": "385ml",
    "category": "Condiments",
    "unit": "bottle",
    "costPrice": 22,
    "srp": 28,
    "packSize": 12,
    "aliases": [
      "suka"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/166/850/0293/front_en.4.200.jpg"
  },
  {
    "id": "datu-puti-patis-150ml",
    "name": "Datu Puti Patis",
    "size": "150ml",
    "category": "Condiments",
    "unit": "bottle",
    "costPrice": 16,
    "srp": 22,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "fish sauce"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/166/850/5045/front_en.4.200.jpg"
  },
  {
    "id": "ufc-banana-ketchup-pouch-200g",
    "name": "UFC Banana Ketchup Pouch",
    "size": "200g",
    "category": "Condiments",
    "unit": "pack",
    "costPrice": 20,
    "srp": 26,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "ketsup"
    ]
  },
  {
    "id": "del-monte-ketchup-pouch-200g",
    "name": "Del Monte Ketchup Pouch",
    "size": "200g",
    "category": "Condiments",
    "unit": "pack",
    "costPrice": 28,
    "srp": 36,
    "packSize": 12,
    "aliases": [
      "ketsup"
    ]
  },
  {
    "id": "mang-tomas-all-purpose-small",
    "name": "Mang Tomas All-Purpose",
    "size": "Small",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 18,
    "srp": 25,
    "packSize": 12,
    "fastMoving": true,
    "imageUrl": "https://images.openfoodfacts.org/images/products/073/796/400/0585/front_en.5.200.jpg"
  },
  {
    "id": "mama-sita-s-oyster-sauce",
    "name": "Mama Sita's Oyster Sauce",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 9,
    "srp": 13,
    "packSize": 12,
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/488/880/4233/front_en.3.200.jpg"
  },
  {
    "id": "knorr-liquid-seasoning-130ml",
    "name": "Knorr Liquid Seasoning",
    "size": "130ml",
    "category": "Condiments",
    "unit": "bottle",
    "costPrice": 52,
    "srp": 65,
    "packSize": 12,
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/868/023/0979/front_vi.27.200.jpg"
  },
  {
    "id": "heinz-mayonnaise-small-pouch",
    "name": "Heinz Mayonnaise",
    "size": "small pouch",
    "category": "Condiments",
    "unit": "pack",
    "costPrice": 18,
    "srp": 25,
    "packSize": 12,
    "imageUrl": "https://images.openfoodfacts.org/images/products/500/015/707/6397/front_en.48.200.jpg"
  },
  {
    "id": "lady-s-choice-sandwich-spread-small",
    "name": "Lady's Choice Sandwich Spread",
    "size": "Small",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 38,
    "srp": 48,
    "packSize": 6,
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/868/002/0877/front_en.19.200.jpg"
  },
  {
    "id": "bagoong-alamang-small-jar",
    "name": "Bagoong Alamang",
    "size": "small jar",
    "category": "Condiments",
    "unit": "bottle",
    "costPrice": 35,
    "srp": 45,
    "packSize": 6
  },
  {
    "id": "tabasco-style-hot-sauce-small",
    "name": "Tabasco-Style Hot Sauce",
    "size": "Small",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 32,
    "srp": 42,
    "packSize": 12,
    "imageUrl": "https://images.openfoodfacts.org/images/products/001/121/011/5255/front_en.57.200.jpg"
  },
  {
    "id": "cooking-oil-sachet-tingi-50ml",
    "name": "Cooking Oil Sachet/Tingi",
    "size": "50ml",
    "category": "Condiments",
    "unit": "sachet",
    "costPrice": 12,
    "srp": 16,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "cooking ingredients",
      "mantika",
      "oil"
    ]
  },
  {
    "id": "golden-fiesta-cooking-oil-1l",
    "name": "Golden Fiesta Cooking Oil",
    "size": "1L",
    "category": "Condiments",
    "unit": "bottle",
    "costPrice": 145,
    "srp": 170,
    "packSize": 6,
    "aliases": [
      "cooking ingredients",
      "mantika",
      "oil"
    ]
  },
  {
    "id": "palm-cooking-oil-1l",
    "name": "Palm Cooking Oil",
    "size": "1L",
    "category": "Condiments",
    "unit": "bottle",
    "costPrice": 135,
    "srp": 160,
    "packSize": 6,
    "aliases": [
      "cooking ingredients",
      "mantika",
      "oil"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/955/712/900/8819/front_en.14.200.jpg"
  },
  {
    "id": "brown-sugar-per-1-4-kg",
    "name": "Brown Sugar",
    "size": "per 1/4 kg",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 20,
    "srp": 25,
    "packSize": 1,
    "fastMoving": true,
    "aliases": [
      "cooking ingredients",
      "asukal",
      "sugar"
    ]
  },
  {
    "id": "white-sugar-per-1-4-kg",
    "name": "White Sugar",
    "size": "per 1/4 kg",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 22,
    "srp": 28,
    "packSize": 1,
    "fastMoving": true,
    "aliases": [
      "cooking ingredients",
      "asukal",
      "sugar"
    ]
  },
  {
    "id": "iodized-salt-asin-small-pack",
    "name": "Iodized Salt Asin",
    "size": "Small Pack",
    "category": "Condiments",
    "unit": "pack",
    "costPrice": 5.5,
    "srp": 8,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "cooking ingredients",
      "asin"
    ]
  },
  {
    "id": "magic-sarap-8g-sachet",
    "name": "Magic Sarap",
    "size": "8g sachet",
    "category": "Condiments",
    "unit": "sachet",
    "costPrice": 5.5,
    "srp": 8,
    "packSize": 50,
    "fastMoving": true,
    "aliases": [
      "cooking ingredients",
      "pampalasa",
      "vetsin",
      "seasoning"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/629/401/713/1404/front_en.3.200.jpg"
  },
  {
    "id": "knorr-cube-beef-pork-single",
    "name": "Knorr Cube Beef/Pork",
    "size": "Single",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 6,
    "srp": 9,
    "packSize": 50,
    "fastMoving": true,
    "aliases": [
      "cooking ingredients",
      "pampalasa",
      "vetsin",
      "seasoning"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/088/860/2725/front_en.26.200.jpg"
  },
  {
    "id": "sinigang-mix-sampaloc-22g",
    "name": "Sinigang Mix Sampaloc",
    "size": "22g",
    "category": "Condiments",
    "unit": "sachet",
    "costPrice": 14,
    "srp": 18,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "cooking ingredients",
      "pampalasa",
      "vetsin",
      "seasoning"
    ]
  },
  {
    "id": "ajinomoto-small-pack",
    "name": "Ajinomoto Small Pack",
    "category": "Condiments",
    "unit": "pack",
    "costPrice": 4.5,
    "srp": 7,
    "packSize": 30,
    "aliases": [
      "cooking ingredients",
      "pampalasa",
      "vetsin",
      "seasoning"
    ]
  },
  {
    "id": "paminta-powder-small",
    "name": "Paminta Powder",
    "size": "Small",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 5,
    "srp": 8,
    "packSize": 24,
    "aliases": [
      "cooking ingredients"
    ]
  },
  {
    "id": "bawang-per-head-retail",
    "name": "Bawang",
    "size": "per head, retail",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 8,
    "srp": 12,
    "packSize": 1,
    "aliases": [
      "cooking ingredients",
      "garlic"
    ]
  },
  {
    "id": "sibuyas-bombay-per-piece",
    "name": "Sibuyas Bombay",
    "size": "Per Piece",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 8,
    "srp": 12,
    "packSize": 1,
    "aliases": [
      "cooking ingredients",
      "onion"
    ]
  },
  {
    "id": "garlic-powder-small",
    "name": "Garlic Powder",
    "size": "Small",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 18,
    "srp": 25,
    "packSize": 12,
    "aliases": [
      "cooking ingredients"
    ]
  },
  {
    "id": "star-margarine-100g",
    "name": "Star Margarine",
    "size": "100g",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 38,
    "srp": 48,
    "packSize": 12,
    "aliases": [
      "cooking ingredients"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/535/824/5051/front_en.6.200.jpg"
  },
  {
    "id": "flour-all-purpose-1-4-kg",
    "name": "Flour All-Purpose",
    "size": "1/4 kg",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 18,
    "srp": 25,
    "packSize": 1,
    "aliases": [
      "cooking ingredients"
    ]
  },
  {
    "id": "baking-powder-small",
    "name": "Baking Powder",
    "size": "Small",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 22,
    "srp": 30,
    "packSize": 12,
    "aliases": [
      "cooking ingredients"
    ]
  },
  {
    "id": "eggs-per-piece",
    "name": "Eggs",
    "size": "Per Piece",
    "category": "Condiments",
    "unit": "pc",
    "costPrice": 8,
    "srp": 10,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "cooking ingredients",
      "itlog"
    ]
  },
  {
    "id": "safeguard-bar-soap-60g",
    "name": "Safeguard Bar Soap",
    "size": "60g",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 22,
    "srp": 28,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "sabon",
      "bath soap",
      "soap"
    ]
  },
  {
    "id": "bioderm-bar-soap-60g",
    "name": "Bioderm Bar Soap",
    "size": "60g",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 18,
    "srp": 24,
    "packSize": 24,
    "aliases": [
      "sabon",
      "bath soap",
      "soap"
    ]
  },
  {
    "id": "silka-papaya-soap-75g",
    "name": "Silka Papaya Soap",
    "size": "75g",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 35,
    "srp": 45,
    "packSize": 24,
    "aliases": [
      "sabon",
      "bath soap",
      "soap"
    ]
  },
  {
    "id": "sunsilk-shampoo-sachet-12ml",
    "name": "Sunsilk Shampoo Sachet",
    "size": "12ml",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 7.5,
    "srp": 11,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "shampoo"
    ]
  },
  {
    "id": "palmolive-shampoo-sachet",
    "name": "Palmolive Shampoo Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 7.5,
    "srp": 11,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "shampoo"
    ]
  },
  {
    "id": "pantene-shampoo-sachet",
    "name": "Pantene Shampoo Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 8,
    "srp": 12,
    "packSize": 24,
    "aliases": [
      "shampoo"
    ]
  },
  {
    "id": "creamsilk-conditioner-sachet",
    "name": "Creamsilk Conditioner Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "shampoo"
    ]
  },
  {
    "id": "colgate-toothpaste-sachet-4g",
    "name": "Colgate Toothpaste Sachet",
    "size": "4g",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 4,
    "srp": 7,
    "packSize": 50,
    "fastMoving": true,
    "aliases": [
      "toothpaste",
      "sipilyo"
    ]
  },
  {
    "id": "colgate-toothpaste-75g-tube",
    "name": "Colgate Toothpaste",
    "size": "75g Tube",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 35,
    "srp": 45,
    "packSize": 12,
    "aliases": [
      "toothpaste",
      "sipilyo"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/003/500/097/1654/front_en.3.200.jpg"
  },
  {
    "id": "close-up-toothpaste-sachet",
    "name": "Close-Up Toothpaste Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 4,
    "srp": 7,
    "packSize": 50,
    "aliases": [
      "toothpaste",
      "sipilyo"
    ]
  },
  {
    "id": "toothbrush-single-generic",
    "name": "Toothbrush",
    "size": "single, generic",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 12,
    "srp": 18,
    "packSize": 24
  },
  {
    "id": "modess-sanitary-pad-single",
    "name": "Modess Sanitary Pad",
    "size": "Single",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "napkin",
      "sanitary pad"
    ]
  },
  {
    "id": "whisper-sanitary-pad-single",
    "name": "Whisper Sanitary Pad",
    "size": "Single",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 8.5,
    "srp": 12,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "napkin",
      "sanitary pad"
    ]
  },
  {
    "id": "rexona-deodorant-sachet",
    "name": "Rexona Deodorant Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 11,
    "srp": 15,
    "packSize": 24,
    "fastMoving": true
  },
  {
    "id": "bench-cologne-small",
    "name": "Bench Cologne",
    "size": "Small",
    "category": "Toiletries",
    "unit": "bottle",
    "costPrice": 38,
    "srp": 50,
    "packSize": 12
  },
  {
    "id": "baby-powder-small-50g",
    "name": "Baby Powder Small",
    "size": "50g",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 22,
    "srp": 30,
    "packSize": 12
  },
  {
    "id": "cotton-buds-small-pack",
    "name": "Cotton Buds",
    "size": "Small Pack",
    "category": "Toiletries",
    "unit": "pack",
    "costPrice": 10,
    "srp": 15,
    "packSize": 24
  },
  {
    "id": "cotton-balls-small-pack",
    "name": "Cotton Balls",
    "size": "Small Pack",
    "category": "Toiletries",
    "unit": "pack",
    "costPrice": 12,
    "srp": 18,
    "packSize": 24
  },
  {
    "id": "razor-disposable-single",
    "name": "Razor Disposable",
    "size": "Single",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 12,
    "srp": 18,
    "packSize": 24
  },
  {
    "id": "alcohol-40-ethyl-250ml",
    "name": "Alcohol 40% Ethyl",
    "size": "250ml",
    "category": "Toiletries",
    "unit": "bottle",
    "costPrice": 32,
    "srp": 42,
    "packSize": 12,
    "fastMoving": true
  },
  {
    "id": "hand-sanitizer-small",
    "name": "Hand Sanitizer",
    "size": "Small",
    "category": "Toiletries",
    "unit": "bottle",
    "costPrice": 25,
    "srp": 35,
    "packSize": 12
  },
  {
    "id": "surf-powder-twin-pack-60g",
    "name": "Surf Powder Twin Pack",
    "size": "60g",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 12.5,
    "srp": 17,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "laundry products",
      "sabon panlaba",
      "detergent",
      "laba"
    ]
  },
  {
    "id": "ariel-powder-twin-pack-66g",
    "name": "Ariel Powder Twin Pack",
    "size": "66g",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 13,
    "srp": 18,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "laundry products",
      "sabon panlaba",
      "detergent",
      "laba"
    ]
  },
  {
    "id": "tide-powder-twin-pack-61g",
    "name": "Tide Powder Twin Pack",
    "size": "61g",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 12.5,
    "srp": 17,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "laundry products",
      "sabon panlaba",
      "detergent",
      "laba"
    ]
  },
  {
    "id": "breeze-powder-twin-pack",
    "name": "Breeze Powder Twin Pack",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 11.5,
    "srp": 16,
    "packSize": 24,
    "aliases": [
      "laundry products",
      "sabon panlaba",
      "detergent",
      "laba"
    ]
  },
  {
    "id": "wings-powder-twin-pack",
    "name": "Wings Powder Twin Pack",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 9,
    "srp": 13,
    "packSize": 24,
    "aliases": [
      "laundry products",
      "sabon panlaba",
      "detergent",
      "laba"
    ]
  },
  {
    "id": "surf-bar-soap-long-bar",
    "name": "Surf Bar Soap",
    "size": "Long Bar",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 22,
    "srp": 30,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "laundry products",
      "sabon panlaba",
      "detergent",
      "laba"
    ]
  },
  {
    "id": "pride-detergent-bar",
    "name": "Pride Detergent Bar",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 8,
    "srp": 12,
    "packSize": 12,
    "aliases": [
      "laundry products",
      "sabon panlaba",
      "detergent",
      "laba"
    ]
  },
  {
    "id": "champion-detergent-bar",
    "name": "Champion Detergent Bar",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 9,
    "srp": 13,
    "packSize": 12,
    "aliases": [
      "laundry products",
      "sabon panlaba",
      "detergent",
      "laba"
    ]
  },
  {
    "id": "downy-fabric-conditioner-sachet",
    "name": "Downy Fabric Conditioner Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 7.5,
    "srp": 11,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "laundry products",
      "shampoo",
      "fabcon",
      "fabric conditioner"
    ]
  },
  {
    "id": "surf-fabric-conditioner-sachet",
    "name": "Surf Fabric Conditioner Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 7.5,
    "srp": 11,
    "packSize": 24,
    "aliases": [
      "laundry products",
      "shampoo",
      "sabon panlaba",
      "detergent",
      "laba"
    ]
  },
  {
    "id": "del-rosa-fabric-conditioner-1l",
    "name": "Del Rosa Fabric Conditioner",
    "size": "1L",
    "category": "Toiletries",
    "unit": "bottle",
    "costPrice": 52,
    "srp": 65,
    "packSize": 6,
    "aliases": [
      "laundry products",
      "shampoo",
      "fabcon",
      "fabric conditioner"
    ]
  },
  {
    "id": "zonrox-bleach-250ml",
    "name": "Zonrox Bleach",
    "size": "250ml",
    "category": "Toiletries",
    "unit": "bottle",
    "costPrice": 18,
    "srp": 24,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "laundry products",
      "bleach",
      "pampaputi"
    ]
  },
  {
    "id": "zonrox-color-safe-500ml",
    "name": "Zonrox Color Safe",
    "size": "500ml",
    "category": "Toiletries",
    "unit": "bottle",
    "costPrice": 38,
    "srp": 50,
    "packSize": 12,
    "aliases": [
      "laundry products",
      "bleach",
      "pampaputi"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/480/004/784/1729/front_en.5.200.jpg"
  },
  {
    "id": "ariel-liquid-detergent-sachet",
    "name": "Ariel Liquid Detergent Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 8,
    "srp": 12,
    "packSize": 24,
    "aliases": [
      "laundry products",
      "sabon panlaba",
      "detergent",
      "laba"
    ]
  },
  {
    "id": "joy-dishwashing-liquid-sachet",
    "name": "Joy Dishwashing Liquid Sachet",
    "category": "Sari-Sari",
    "unit": "sachet",
    "costPrice": 12,
    "srp": 16,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "household supplies",
      "sabon panghugas",
      "dishwashing"
    ]
  },
  {
    "id": "joy-dishwashing-liquid-250ml",
    "name": "Joy Dishwashing Liquid",
    "size": "250ml",
    "category": "Sari-Sari",
    "unit": "bottle",
    "costPrice": 45,
    "srp": 58,
    "packSize": 12,
    "aliases": [
      "household supplies",
      "sabon panghugas",
      "dishwashing"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/490/243/043/4393/front_en.3.200.jpg"
  },
  {
    "id": "scotch-brite-scouring-pad",
    "name": "Scotch-Brite Scouring Pad",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 15,
    "srp": 22,
    "packSize": 24,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "steel-wool-per-pack",
    "name": "Steel Wool",
    "size": "per pack",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 8,
    "srp": 12,
    "packSize": 24,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "domex-toilet-cleaner-small",
    "name": "Domex Toilet Cleaner",
    "size": "Small",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 42,
    "srp": 52,
    "packSize": 12,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "lysol-disinfectant-spray-small",
    "name": "Lysol Disinfectant Spray",
    "size": "Small",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 95,
    "srp": 120,
    "packSize": 12,
    "aliases": [
      "household supplies"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/001/920/074/1866/front_en.4.200.jpg"
  },
  {
    "id": "glade-air-freshener-small",
    "name": "Glade Air Freshener",
    "size": "Small",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 75,
    "srp": 95,
    "packSize": 12,
    "aliases": [
      "household supplies"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/600/129/870/1161/front_en.3.200.jpg"
  },
  {
    "id": "toilet-paper-tissue-per-roll",
    "name": "Toilet Paper Tissue",
    "size": "per roll",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 14,
    "srp": 20,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "paper-towel-single-roll",
    "name": "Paper Towel",
    "size": "single roll",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 32,
    "srp": 45,
    "packSize": 12,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "candle-white-small-per-piece",
    "name": "Candle, white small",
    "size": "Per Piece",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 4,
    "srp": 7,
    "packSize": 50,
    "fastMoving": true,
    "aliases": [
      "household supplies",
      "kandila"
    ]
  },
  {
    "id": "matches-per-box",
    "name": "Matches",
    "size": "per box",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 3,
    "srp": 5,
    "packSize": 100,
    "fastMoving": true,
    "aliases": [
      "household supplies",
      "posporo"
    ]
  },
  {
    "id": "disposable-lighter",
    "name": "Disposable Lighter",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 12,
    "srp": 20,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "household supplies",
      "panindi"
    ]
  },
  {
    "id": "katol-mosquito-coil-per-coil",
    "name": "Katol Mosquito Coil",
    "size": "per coil",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 2.5,
    "srp": 5,
    "packSize": 50,
    "fastMoving": true,
    "aliases": [
      "household supplies",
      "mosquito coil",
      "lamok"
    ]
  },
  {
    "id": "off-lotion-sachet",
    "name": "Off Lotion Sachet",
    "category": "Sari-Sari",
    "unit": "sachet",
    "costPrice": 9,
    "srp": 12,
    "packSize": 24,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "baygon-spray-small",
    "name": "Baygon Spray",
    "size": "Small",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 95,
    "srp": 120,
    "packSize": 6,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "eveready-battery-aa-pair",
    "name": "Eveready Battery AA",
    "size": "pair",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 32,
    "srp": 45,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "eveready-battery-aaa-pair",
    "name": "Eveready Battery AAA",
    "size": "pair",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 32,
    "srp": 45,
    "packSize": 24,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "plastic-cup-pack-of-50",
    "name": "Plastic Cup",
    "size": "pack of 50",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 27,
    "srp": 38,
    "packSize": 12,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "plastic-spoon-fork-pack",
    "name": "Plastic Spoon & Fork",
    "size": "pack",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 27,
    "srp": 38,
    "packSize": 12,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "plastic-bag-per-bundle",
    "name": "Plastic Bag",
    "size": "per bundle",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 18,
    "srp": 28,
    "packSize": 12,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "aluminum-foil-small-roll",
    "name": "Aluminum Foil",
    "size": "small roll",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 35,
    "srp": 48,
    "packSize": 12,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "clothes-hanger-per-piece",
    "name": "Clothes Hanger",
    "size": "Per Piece",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 5,
    "srp": 8,
    "packSize": 50,
    "aliases": [
      "household supplies"
    ]
  },
  {
    "id": "eq-diaper-medium-single",
    "name": "EQ Diaper Medium",
    "size": "Single",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 9,
    "srp": 13,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "baby products",
      "lampin",
      "diaper"
    ]
  },
  {
    "id": "eq-diaper-large-single",
    "name": "EQ Diaper Large",
    "size": "Single",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 10,
    "srp": 14,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "baby products",
      "lampin",
      "diaper"
    ]
  },
  {
    "id": "pampers-baby-dry-medium-single",
    "name": "Pampers Baby-Dry Medium",
    "size": "Single",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 12,
    "srp": 16,
    "packSize": 24,
    "aliases": [
      "baby products",
      "lampin",
      "diaper"
    ]
  },
  {
    "id": "huggies-dry-medium-single",
    "name": "Huggies Dry Medium",
    "size": "Single",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 11,
    "srp": 15,
    "packSize": 24,
    "aliases": [
      "baby products",
      "lampin",
      "diaper"
    ]
  },
  {
    "id": "cycles-baby-detergent-sachet",
    "name": "Cycles Baby Detergent Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 9,
    "srp": 13,
    "packSize": 24,
    "aliases": [
      "baby products"
    ]
  },
  {
    "id": "johnson-s-baby-powder-50g",
    "name": "Johnson's Baby Powder",
    "size": "50g",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 32,
    "srp": 42,
    "packSize": 12,
    "aliases": [
      "baby products"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/357/466/172/8018/front_en.3.200.jpg"
  },
  {
    "id": "johnson-s-baby-shampoo-50ml",
    "name": "Johnson's Baby Shampoo",
    "size": "50ml",
    "category": "Toiletries",
    "unit": "bottle",
    "costPrice": 38,
    "srp": 50,
    "packSize": 12,
    "aliases": [
      "baby products",
      "shampoo"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/038/137/117/7301/front_en.5.200.jpg"
  },
  {
    "id": "johnson-s-baby-cologne-small",
    "name": "Johnson's Baby Cologne",
    "size": "Small",
    "category": "Toiletries",
    "unit": "bottle",
    "costPrice": 45,
    "srp": 58,
    "packSize": 12,
    "aliases": [
      "baby products"
    ]
  },
  {
    "id": "baby-wipes-small-pack-30s",
    "name": "Baby Wipes",
    "size": "small pack 30s",
    "category": "Toiletries",
    "unit": "pack",
    "costPrice": 22,
    "srp": 32,
    "packSize": 12,
    "fastMoving": true,
    "aliases": [
      "baby products"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/800/653/013/5269/front_en.3.200.jpg"
  },
  {
    "id": "lactum-0-6-6-12-sachet",
    "name": "Lactum 0-6 / 6-12 Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 28,
    "srp": 38,
    "packSize": 24,
    "aliases": [
      "baby products"
    ]
  },
  {
    "id": "promil-gold-sachet",
    "name": "Promil Gold Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 32,
    "srp": 42,
    "packSize": 24,
    "aliases": [
      "baby products"
    ]
  },
  {
    "id": "bonna-sachet",
    "name": "Bonna Sachet",
    "category": "Toiletries",
    "unit": "sachet",
    "costPrice": 28,
    "srp": 38,
    "packSize": 24,
    "aliases": [
      "baby products"
    ]
  },
  {
    "id": "feeding-bottle-small",
    "name": "Feeding Bottle",
    "size": "Small",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 65,
    "srp": 85,
    "packSize": 12,
    "aliases": [
      "baby products"
    ]
  },
  {
    "id": "pacifier-single",
    "name": "Pacifier",
    "size": "Single",
    "category": "Toiletries",
    "unit": "pc",
    "costPrice": 35,
    "srp": 50,
    "packSize": 12,
    "aliases": [
      "baby products"
    ]
  },
  {
    "id": "panda-ballpen-black-blue",
    "name": "Panda Ballpen Black/Blue",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 5,
    "srp": 8,
    "packSize": 50,
    "fastMoving": true,
    "aliases": [
      "school supplies",
      "papel",
      "panulat"
    ]
  },
  {
    "id": "hbw-ballpen-black-blue",
    "name": "HBW Ballpen Black/Blue",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 6,
    "srp": 10,
    "packSize": 50,
    "fastMoving": true,
    "aliases": [
      "school supplies",
      "papel",
      "panulat"
    ]
  },
  {
    "id": "pilot-pen-single",
    "name": "Pilot Pen",
    "size": "Single",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 22,
    "srp": 30,
    "packSize": 24,
    "aliases": [
      "school supplies"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/490/250/546/6267/front_en.8.200.jpg"
  },
  {
    "id": "pencil-mongol-no-2",
    "name": "Pencil Mongol No. 2",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 6,
    "srp": 10,
    "packSize": 50,
    "fastMoving": true,
    "aliases": [
      "school supplies",
      "papel",
      "panulat"
    ]
  },
  {
    "id": "eraser-single",
    "name": "Eraser",
    "size": "Single",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 4,
    "srp": 7,
    "packSize": 50,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "pencil-sharpener-single",
    "name": "Pencil Sharpener",
    "size": "Single",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 8,
    "srp": 12,
    "packSize": 24,
    "aliases": [
      "school supplies",
      "papel",
      "panulat"
    ]
  },
  {
    "id": "notebook-80-pages-single",
    "name": "Notebook 80 pages",
    "size": "Single",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 18,
    "srp": 25,
    "packSize": 30,
    "fastMoving": true,
    "aliases": [
      "school supplies",
      "papel",
      "panulat"
    ]
  },
  {
    "id": "spiral-notebook-80-lvs",
    "name": "Spiral Notebook 80 lvs",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 28,
    "srp": 38,
    "packSize": 24,
    "aliases": [
      "school supplies",
      "papel",
      "panulat"
    ]
  },
  {
    "id": "yellow-pad-paper-50s",
    "name": "Yellow Pad Paper",
    "size": "50s",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 35,
    "srp": 48,
    "packSize": 24,
    "aliases": [
      "school supplies",
      "papel",
      "panulat"
    ]
  },
  {
    "id": "bond-paper-long-per-piece",
    "name": "Bond Paper Long",
    "size": "Per Piece",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 1.5,
    "srp": 3,
    "packSize": 100,
    "aliases": [
      "school supplies",
      "papel",
      "panulat"
    ]
  },
  {
    "id": "ruler-12-inch",
    "name": "Ruler 12-inch",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 12,
    "srp": 18,
    "packSize": 24,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "scissors-small",
    "name": "Scissors",
    "size": "Small",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 25,
    "srp": 38,
    "packSize": 12,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "glue-stick-small",
    "name": "Glue Stick",
    "size": "Small",
    "category": "Sari-Sari",
    "unit": "sachet",
    "costPrice": 12,
    "srp": 18,
    "packSize": 24,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "elmer-s-glue-small",
    "name": "Elmer's Glue",
    "size": "Small",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 18,
    "srp": 25,
    "packSize": 24,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "crayons-8-colors",
    "name": "Crayons 8 colors",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 35,
    "srp": 48,
    "packSize": 24,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "pentel-pen-single",
    "name": "Pentel Pen",
    "size": "Single",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 28,
    "srp": 38,
    "packSize": 24,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "folder-plastic-single",
    "name": "Folder Plastic",
    "size": "Single",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 9,
    "srp": 14,
    "packSize": 24,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "brown-envelope-long",
    "name": "Brown Envelope Long",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 4,
    "srp": 7,
    "packSize": 50,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "index-card-3x5-per-pack",
    "name": "Index Card 3x5",
    "size": "per pack",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 18,
    "srp": 25,
    "packSize": 12,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "manila-paper-single-sheet",
    "name": "Manila Paper",
    "size": "single sheet",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 5,
    "srp": 8,
    "packSize": 50,
    "aliases": [
      "school supplies"
    ]
  },
  {
    "id": "pedigree-adult-dog-sachet-130g",
    "name": "Pedigree Adult Dog Sachet",
    "size": "130g",
    "category": "Sari-Sari",
    "unit": "sachet",
    "costPrice": 22,
    "srp": 30,
    "packSize": 24,
    "fastMoving": true,
    "aliases": [
      "pet food",
      "dog food",
      "cat food"
    ]
  },
  {
    "id": "pedigree-puppy-sachet-130g",
    "name": "Pedigree Puppy Sachet",
    "size": "130g",
    "category": "Sari-Sari",
    "unit": "sachet",
    "costPrice": 24,
    "srp": 32,
    "packSize": 24,
    "aliases": [
      "pet food",
      "dog food",
      "cat food"
    ]
  },
  {
    "id": "vitality-adult-dog-sachet",
    "name": "Vitality Adult Dog Sachet",
    "category": "Sari-Sari",
    "unit": "sachet",
    "costPrice": 18,
    "srp": 26,
    "packSize": 24,
    "aliases": [
      "pet food",
      "dog food",
      "cat food"
    ]
  },
  {
    "id": "aozi-premium-dog-sachet",
    "name": "Aozi Premium Dog",
    "size": "sachet",
    "category": "Sari-Sari",
    "unit": "sachet",
    "costPrice": 16,
    "srp": 24,
    "packSize": 24,
    "aliases": [
      "pet food",
      "dog food",
      "cat food"
    ]
  },
  {
    "id": "whiskas-cat-food-sachet-80g",
    "name": "Whiskas Cat Food Sachet",
    "size": "80g",
    "category": "Sari-Sari",
    "unit": "sachet",
    "costPrice": 22,
    "srp": 30,
    "packSize": 24,
    "aliases": [
      "pet food",
      "dog food",
      "cat food"
    ]
  },
  {
    "id": "friskies-cat-food-sachet",
    "name": "Friskies Cat Food Sachet",
    "category": "Sari-Sari",
    "unit": "sachet",
    "costPrice": 18,
    "srp": 26,
    "packSize": 24,
    "aliases": [
      "pet food",
      "dog food",
      "cat food"
    ]
  },
  {
    "id": "vitakraft-bird-seed-small",
    "name": "Vitakraft Bird Seed",
    "size": "Small",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 65,
    "srp": 85,
    "packSize": 6,
    "aliases": [
      "pet food"
    ]
  },
  {
    "id": "cat-litter-1kg-pack",
    "name": "Cat Litter",
    "size": "1kg pack",
    "category": "Sari-Sari",
    "unit": "pack",
    "costPrice": 55,
    "srp": 75,
    "packSize": 6,
    "aliases": [
      "pet food"
    ],
    "imageUrl": "https://images.openfoodfacts.org/images/products/004/130/304/3400/front_en.3.200.jpg"
  },
  {
    "id": "smart-tnt-load-per-peso",
    "name": "Smart/TNT Load",
    "size": "per peso",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 0.97,
    "srp": 1,
    "packSize": 1,
    "fastMoving": true,
    "aliases": [
      "mobile load and digital services",
      "eload",
      "load",
      "gcash"
    ]
  },
  {
    "id": "globe-tm-load-per-peso",
    "name": "Globe/TM Load",
    "size": "per peso",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 0.97,
    "srp": 1,
    "packSize": 1,
    "fastMoving": true,
    "aliases": [
      "mobile load and digital services",
      "eload",
      "load",
      "gcash"
    ]
  },
  {
    "id": "dito-load-per-peso",
    "name": "DITO Load",
    "size": "per peso",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 0.97,
    "srp": 1,
    "packSize": 1,
    "aliases": [
      "mobile load and digital services",
      "eload",
      "load",
      "gcash"
    ]
  },
  {
    "id": "smart-globe-promo-load-e-g-giga-50",
    "name": "Smart/Globe Promo Load (e.g., GIGA 50)",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 48,
    "srp": 50,
    "packSize": 1,
    "fastMoving": true,
    "aliases": [
      "mobile load and digital services",
      "eload",
      "load",
      "gcash"
    ]
  },
  {
    "id": "gcash-cash-in-service-fee",
    "name": "GCash Cash-In Service Fee",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 0,
    "srp": 10,
    "packSize": 1,
    "fastMoving": true,
    "aliases": [
      "mobile load and digital services",
      "eload",
      "load",
      "gcash"
    ]
  },
  {
    "id": "gcash-cash-out-service-fee",
    "name": "GCash Cash-Out Service Fee",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 0,
    "srp": 20,
    "packSize": 1,
    "fastMoving": true,
    "aliases": [
      "mobile load and digital services",
      "eload",
      "load",
      "gcash"
    ]
  },
  {
    "id": "bills-payment-service-fee-meralco-water",
    "name": "Bills Payment Service Fee",
    "size": "Meralco, water",
    "category": "Sari-Sari",
    "unit": "bottle",
    "costPrice": 0,
    "srp": 15,
    "packSize": 1,
    "aliases": [
      "mobile load and digital services",
      "tubig",
      "mineral water",
      "bottled water"
    ]
  },
  {
    "id": "cignal-satlite-load",
    "name": "Cignal/SatLite Load",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 95,
    "srp": 100,
    "packSize": 1,
    "aliases": [
      "mobile load and digital services",
      "eload",
      "load",
      "gcash"
    ]
  },
  {
    "id": "ml-diamonds-game-pin-small",
    "name": "ML Diamonds / Game Pin",
    "size": "Small",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 95,
    "srp": 105,
    "packSize": 1,
    "aliases": [
      "mobile load and digital services"
    ]
  },
  {
    "id": "sim-card-per-piece-smart-globe-dito",
    "name": "Sim Card",
    "size": "per piece, Smart/Globe/DITO",
    "category": "Sari-Sari",
    "unit": "pc",
    "costPrice": 35,
    "srp": 50,
    "packSize": 12,
    "aliases": [
      "mobile load and digital services"
    ]
  }
];
