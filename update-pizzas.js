import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'server', 'db.json');
const db = JSON.parse(readFileSync(dbPath, 'utf-8'));

// Новые данные пицц с размерами и граммовками
const newPizzas = [
  {
    id: "1",
    name: "Пепперони",
    description: "Классическая пицца с пикантными колбасками пепперони и моцареллой",
    category: "мясные",
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&h=500&fit=crop",
    available: true,
    popular: true,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 399, ingredients: [{ name: "пепперони", weight: 50 }, { name: "моцарелла", weight: 80 }, { name: "томатный соус", weight: 35 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 599, ingredients: [{ name: "пепперони", weight: 80 }, { name: "моцарелла", weight: 120 }, { name: "томатный соус", weight: 50 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 779, ingredients: [{ name: "пепперони", weight: 120 }, { name: "моцарелла", weight: 180 }, { name: "томатный соус", weight: 70 }] }
    ]
  },
  {
    id: "2",
    name: "Маргарита",
    description: "Традиционная итальянская пицца с томатами, моцареллой и базиликом",
    category: "вегетарианские",
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&h=500&fit=crop",
    available: true,
    popular: true,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 349, ingredients: [{ name: "моцарелла", weight: 85 }, { name: "томаты", weight: 65 }, { name: "базилик", weight: 3 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 499, ingredients: [{ name: "моцарелла", weight: 130 }, { name: "томаты", weight: 100 }, { name: "базилик", weight: 5 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 649, ingredients: [{ name: "моцарелла", weight: 190 }, { name: "томаты", weight: 150 }, { name: "базилик", weight: 8 }] }
    ]
  },
  {
    id: "3",
    name: "Четыре сыра",
    description: "Изысканное сочетание моцареллы, пармезана, горгонзолы и чеддера",
    category: "вегетарианские",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop",
    available: true,
    popular: false,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 449, ingredients: [{ name: "моцарелла", weight: 50 }, { name: "пармезан", weight: 25 }, { name: "горгонзола", weight: 25 }, { name: "чеддер", weight: 25 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 649, ingredients: [{ name: "моцарелла", weight: 80 }, { name: "пармезан", weight: 40 }, { name: "горгонзола", weight: 40 }, { name: "чеддер", weight: 40 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 844, ingredients: [{ name: "моцарелла", weight: 120 }, { name: "пармезан", weight: 60 }, { name: "горгонзола", weight: 60 }, { name: "чеддер", weight: 60 }] }
    ]
  },
  {
    id: "4",
    name: "Гавайская",
    description: "Сочная ветчина и сладкий ананас под слоем моцареллы",
    category: "мясные",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&h=500&fit=crop",
    available: true,
    popular: false,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 379, ingredients: [{ name: "ветчина", weight: 45 }, { name: "ананас", weight: 55 }, { name: "моцарелла", weight: 65 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 549, ingredients: [{ name: "ветчина", weight: 70 }, { name: "ананас", weight: 80 }, { name: "моцарелла", weight: 100 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 699, ingredients: [{ name: "ветчина", weight: 100 }, { name: "ананас", weight: 120 }, { name: "моцарелла", weight: 150 }] }
    ]
  },
  {
    id: "5",
    name: "Мясная",
    description: "Ассорти из курицы, ветчины, бекона и пепперони с моцареллой",
    category: "мясные",
    image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&h=500&fit=crop",
    available: true,
    popular: true,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 479, ingredients: [{ name: "курица", weight: 30 }, { name: "ветчина", weight: 25 }, { name: "бекон", weight: 25 }, { name: "пепперони", weight: 25 }, { name: "моцарелла", weight: 65 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 699, ingredients: [{ name: "курица", weight: 50 }, { name: "ветчина", weight: 40 }, { name: "бекон", weight: 40 }, { name: "пепперони", weight: 40 }, { name: "моцарелла", weight: 100 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 909, ingredients: [{ name: "курица", weight: 75 }, { name: "ветчина", weight: 60 }, { name: "бекон", weight: 60 }, { name: "пепперони", weight: 60 }, { name: "моцарелла", weight: 150 }] }
    ]
  },
  {
    id: "6",
    name: "Грибная",
    description: "Шампиньоны, вешенки, моцарелла и ароматные травы",
    category: "вегетарианские",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop",
    available: true,
    popular: false,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 369, ingredients: [{ name: "шампиньоны", weight: 40 }, { name: "вешенки", weight: 25 }, { name: "моцарелла", weight: 65 }, { name: "травы", weight: 2 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 529, ingredients: [{ name: "шампиньоны", weight: 60 }, { name: "вешенки", weight: 40 }, { name: "моцарелла", weight: 100 }, { name: "травы", weight: 3 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 679, ingredients: [{ name: "шампиньоны", weight: 90 }, { name: "вешенки", weight: 60 }, { name: "моцарелла", weight: 150 }, { name: "травы", weight: 5 }] }
    ]
  },
  {
    id: "7",
    name: "Диабло",
    description: "Острая пицца с халапеньо, чоризо и острым соусом",
    category: "острые",
    image: "https://images.unsplash.com/photo-1588315029754-2dd089d39a1a?w=500&h=500&fit=crop",
    available: true,
    popular: false,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 429, ingredients: [{ name: "халапеньо", weight: 20 }, { name: "чоризо", weight: 40 }, { name: "острый соус", weight: 25 }, { name: "моцарелла", weight: 65 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 629, ingredients: [{ name: "халапеньо", weight: 30 }, { name: "чоризо", weight: 60 }, { name: "острый соус", weight: 40 }, { name: "моцарелла", weight: 100 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 819, ingredients: [{ name: "халапеньо", weight: 45 }, { name: "чоризо", weight: 90 }, { name: "острый соус", weight: 60 }, { name: "моцарелла", weight: 150 }] }
    ]
  },
  {
    id: "8",
    name: "Морская",
    description: "Креветки, мидии, кальмары с моцареллой и чесночным соусом",
    category: "морепродукты",
    image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=500&h=500&fit=crop",
    available: true,
    popular: true,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 549, ingredients: [{ name: "креветки", weight: 30 }, { name: "мидии", weight: 25 }, { name: "кальмары", weight: 25 }, { name: "моцарелла", weight: 60 }, { name: "чесночный соус", weight: 25 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 799, ingredients: [{ name: "креветки", weight: 50 }, { name: "мидии", weight: 40 }, { name: "кальмары", weight: 40 }, { name: "моцарелла", weight: 90 }, { name: "чесночный соус", weight: 40 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 1039, ingredients: [{ name: "креветки", weight: 75 }, { name: "мидии", weight: 60 }, { name: "кальмары", weight: 60 }, { name: "моцарелла", weight: 135 }, { name: "чесночный соус", weight: 60 }] }
    ]
  },
  {
    id: "9",
    name: "Овощная",
    description: "Болгарский перец, помидоры, оливки, лук и моцарелла",
    category: "вегетарианские",
    image: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=500&h=500&fit=crop",
    available: true,
    popular: false,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 329, ingredients: [{ name: "болгарский перец", weight: 30 }, { name: "помидоры", weight: 40 }, { name: "оливки", weight: 20 }, { name: "лук", weight: 20 }, { name: "моцарелла", weight: 65 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 479, ingredients: [{ name: "болгарский перец", weight: 50 }, { name: "помидоры", weight: 60 }, { name: "оливки", weight: 30 }, { name: "лук", weight: 30 }, { name: "моцарелла", weight: 100 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 619, ingredients: [{ name: "болгарский перец", weight: 75 }, { name: "помидоры", weight: 90 }, { name: "оливки", weight: 45 }, { name: "лук", weight: 45 }, { name: "моцарелла", weight: 150 }] }
    ]
  },
  {
    id: "10",
    name: "BBQ",
    description: "Курица гриль, бекон, красный лук и соус барбекю",
    category: "мясные",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&h=500&fit=crop",
    available: true,
    popular: false,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 449, ingredients: [{ name: "курица гриль", weight: 45 }, { name: "бекон", weight: 25 }, { name: "красный лук", weight: 20 }, { name: "соус барбекю", weight: 35 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 649, ingredients: [{ name: "курица гриль", weight: 70 }, { name: "бекон", weight: 40 }, { name: "красный лук", weight: 30 }, { name: "соус барбекю", weight: 50 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 849, ingredients: [{ name: "курица гриль", weight: 105 }, { name: "бекон", weight: 60 }, { name: "красный лук", weight: 45 }, { name: "соус барбекю", weight: 75 }] }
    ]
  },
  {
    id: "11",
    name: "Карбонара",
    description: "Бекон, сливочный соус, пармезан и яичный желток",
    category: "мясные",
    image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&h=500&fit=crop",
    available: true,
    popular: false,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 419, ingredients: [{ name: "бекон", weight: 45 }, { name: "сливочный соус", weight: 40 }, { name: "пармезан", weight: 25 }, { name: "яичный желток", weight: 12 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 599, ingredients: [{ name: "бекон", weight: 70 }, { name: "сливочный соус", weight: 60 }, { name: "пармезан", weight: 40 }, { name: "яичный желток", weight: 20 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 779, ingredients: [{ name: "бекон", weight: 105 }, { name: "сливочный соус", weight: 90 }, { name: "пармезан", weight: 60 }, { name: "яичный желток", weight: 30 }] }
    ]
  },
  {
    id: "12",
    name: "Трюфельная",
    description: "Грибы, трюфельное масло, моцарелла и руккола",
    category: "премиум",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&h=500&fit=crop",
    available: true,
    popular: true,
    sizes: [
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 519, ingredients: [{ name: "грибы", weight: 40 }, { name: "трюфельное масло", weight: 6 }, { name: "моцарелла", weight: 65 }, { name: "руккола", weight: 10 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 749, ingredients: [{ name: "грибы", weight: 60 }, { name: "трюфельное масло", weight: 10 }, { name: "моцарелла", weight: 100 }, { name: "руккола", weight: 15 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 979, ingredients: [{ name: "грибы", weight: 90 }, { name: "трюфельное масло", weight: 15 }, { name: "моцарелла", weight: 150 }, { name: "руккола", weight: 22 }] }
    ]
  }
];

db.pizzas = newPizzas;

writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');

console.log('✅ Пиццы обновлены!');
console.log(`Всего пицц: ${db.pizzas.length}`);
console.log(`Каждая имеет 3 размера (S/M/L) с уникальными граммовками`);
