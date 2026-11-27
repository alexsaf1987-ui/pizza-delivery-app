import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'server', 'db.json');
const db = JSON.parse(readFileSync(dbPath, 'utf-8'));

// Реальные граммовки на основе стандартов пиццерий
// S=25см (~250-300г готовой), M=32см (~400-450г), L=40см (~600-700г)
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 399, ingredients: [{ name: "пепперони", weight: 60 }, { name: "моцарелла", weight: 100 }, { name: "томатный соус", weight: 45 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 599, ingredients: [{ name: "пепперони", weight: 90 }, { name: "моцарелла", weight: 150 }, { name: "томатный соус", weight: 70 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 779, ingredients: [{ name: "пепперони", weight: 140 }, { name: "моцарелла", weight: 220 }, { name: "томатный соус", weight: 100 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 349, ingredients: [{ name: "моцарелла", weight: 110 }, { name: "томаты сан-марцано", weight: 80 }, { name: "базилик", weight: 3 }, { name: "оливковое масло", weight: 10 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 499, ingredients: [{ name: "моцарелла", weight: 160 }, { name: "томаты сан-марцано", weight: 120 }, { name: "базилик", weight: 5 }, { name: "оливковое масло", weight: 15 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 649, ingredients: [{ name: "моцарелла", weight: 240 }, { name: "томаты сан-марцано", weight: 180 }, { name: "базилик", weight: 8 }, { name: "оливковое масло", weight: 20 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 449, ingredients: [{ name: "моцарелла", weight: 70 }, { name: "пармезан", weight: 30 }, { name: "горгонзола", weight: 30 }, { name: "чеддер", weight: 30 }, { name: "сливки", weight: 40 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 649, ingredients: [{ name: "моцарелла", weight: 100 }, { name: "пармезан", weight: 45 }, { name: "горгонзола", weight: 45 }, { name: "чеддер", weight: 45 }, { name: "сливки", weight: 60 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 844, ingredients: [{ name: "моцарелла", weight: 150 }, { name: "пармезан", weight: 70 }, { name: "горгонзола", weight: 70 }, { name: "чеддер", weight: 70 }, { name: "сливки", weight: 90 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 379, ingredients: [{ name: "ветчина", weight: 55 }, { name: "ананас", weight: 65 }, { name: "моцарелла", weight: 90 }, { name: "томатный соус", weight: 40 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 549, ingredients: [{ name: "ветчина", weight: 80 }, { name: "ананас", weight: 100 }, { name: "моцарелла", weight: 140 }, { name: "томатный соус", weight: 60 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 699, ingredients: [{ name: "ветчина", weight: 120 }, { name: "ананас", weight: 150 }, { name: "моцарелла", weight: 200 }, { name: "томатный соус", weight: 90 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 479, ingredients: [{ name: "куриное филе", weight: 40 }, { name: "ветчина", weight: 30 }, { name: "бекон", weight: 30 }, { name: "пепперони", weight: 30 }, { name: "моцарелла", weight: 90 }, { name: "томатный соус", weight: 40 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 699, ingredients: [{ name: "куриное филе", weight: 60 }, { name: "ветчина", weight: 45 }, { name: "бекон", weight: 45 }, { name: "пепперони", weight: 45 }, { name: "моцарелла", weight: 140 }, { name: "томатный соус", weight: 60 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 909, ingredients: [{ name: "куриное филе", weight: 90 }, { name: "ветчина", weight: 70 }, { name: "бекон", weight: 70 }, { name: "пепперони", weight: 70 }, { name: "моцарелла", weight: 200 }, { name: "томатный соус", weight: 90 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 369, ingredients: [{ name: "шампиньоны", weight: 50 }, { name: "вешенки", weight: 35 }, { name: "моцарелла", weight: 95 }, { name: "сливочный соус", weight: 40 }, { name: "травы", weight: 2 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 529, ingredients: [{ name: "шампиньоны", weight: 75 }, { name: "вешенки", weight: 55 }, { name: "моцарелла", weight: 145 }, { name: "сливочный соус", weight: 60 }, { name: "травы", weight: 3 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 679, ingredients: [{ name: "шампиньоны", weight: 110 }, { name: "вешенки", weight: 85 }, { name: "моцарелла", weight: 210 }, { name: "сливочный соус", weight: 90 }, { name: "травы", weight: 5 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 429, ingredients: [{ name: "чоризо", weight: 50 }, { name: "халапеньо", weight: 25 }, { name: "моцарелла", weight: 95 }, { name: "острый соус чили", weight: 35 }, { name: "томатный соус", weight: 35 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 629, ingredients: [{ name: "чоризо", weight: 75 }, { name: "халапеньо", weight: 40 }, { name: "моцарелла", weight: 145 }, { name: "острый соус чили", weight: 50 }, { name: "томатный соус", weight: 55 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 819, ingredients: [{ name: "чоризо", weight: 110 }, { name: "халапеньо", weight: 60 }, { name: "моцарелла", weight: 210 }, { name: "острый соус чили", weight: 75 }, { name: "томатный соус", weight: 80 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 549, ingredients: [{ name: "креветки", weight: 45 }, { name: "мидии", weight: 35 }, { name: "кальмары", weight: 35 }, { name: "моцарелла", weight: 85 }, { name: "чесночный соус", weight: 35 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 799, ingredients: [{ name: "креветки", weight: 70 }, { name: "мидии", weight: 55 }, { name: "кальмары", weight: 55 }, { name: "моцарелла", weight: 130 }, { name: "чесночный соус", weight: 50 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 1039, ingredients: [{ name: "креветки", weight: 100 }, { name: "мидии", weight: 80 }, { name: "кальмары", weight: 80 }, { name: "моцарелла", weight: 190 }, { name: "чесночный соус", weight: 75 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 329, ingredients: [{ name: "болгарский перец", weight: 40 }, { name: "помидоры", weight: 50 }, { name: "оливки", weight: 25 }, { name: "красный лук", weight: 25 }, { name: "моцарелла", weight: 90 }, { name: "томатный соус", weight: 35 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 479, ingredients: [{ name: "болгарский перец", weight: 60 }, { name: "помидоры", weight: 75 }, { name: "оливки", weight: 40 }, { name: "красный лук", weight: 40 }, { name: "моцарелла", weight: 140 }, { name: "томатный соус", weight: 55 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 619, ingredients: [{ name: "болгарский перец", weight: 90 }, { name: "помидоры", weight: 110 }, { name: "оливки", weight: 60 }, { name: "красный лук", weight: 60 }, { name: "моцарелла", weight: 200 }, { name: "томатный соус", weight: 80 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 449, ingredients: [{ name: "курица гриль", weight: 55 }, { name: "бекон", weight: 30 }, { name: "красный лук", weight: 25 }, { name: "соус барбекю", weight: 45 }, { name: "моцарелла", weight: 85 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 649, ingredients: [{ name: "курица гриль", weight: 85 }, { name: "бекон", weight: 45 }, { name: "красный лук", weight: 40 }, { name: "соус барбекю", weight: 70 }, { name: "моцарелла", weight: 130 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 849, ingredients: [{ name: "курица гриль", weight: 125 }, { name: "бекон", weight: 70 }, { name: "красный лук", weight: 60 }, { name: "соус барбекю", weight: 100 }, { name: "моцарелла", weight: 190 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 419, ingredients: [{ name: "бекон", weight: 55 }, { name: "сливочный соус", weight: 50 }, { name: "пармезан", weight: 30 }, { name: "яичный желток", weight: 18 }, { name: "моцарелла", weight: 70 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 599, ingredients: [{ name: "бекон", weight: 85 }, { name: "сливочный соус", weight: 75 }, { name: "пармезан", weight: 45 }, { name: "яичный желток", weight: 28 }, { name: "моцарелла", weight: 105 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 779, ingredients: [{ name: "бекон", weight: 125 }, { name: "сливочный соус", weight: 110 }, { name: "пармезан", weight: 70 }, { name: "яичный желток", weight: 40 }, { name: "моцарелла", weight: 155 }, { name: "тесто", weight: 420 }] }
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
      { size: "S", sizeName: "Маленькая", diameter: "25 см", price: 519, ingredients: [{ name: "шампиньоны", weight: 45 }, { name: "трюфельное масло", weight: 8 }, { name: "моцарелла", weight: 90 }, { name: "руккола", weight: 12 }, { name: "пармезан", weight: 20 }, { name: "тесто", weight: 180 }] },
      { size: "M", sizeName: "Средняя", diameter: "32 см", price: 749, ingredients: [{ name: "шампиньоны", weight: 70 }, { name: "трюфельное масло", weight: 12 }, { name: "моцарелла", weight: 140 }, { name: "руккола", weight: 18 }, { name: "пармезан", weight: 30 }, { name: "тесто", weight: 280 }] },
      { size: "L", sizeName: "Большая", diameter: "40 см", price: 979, ingredients: [{ name: "шампиньоны", weight: 100 }, { name: "трюфельное масло", weight: 18 }, { name: "моцарелла", weight: 200 }, { name: "руккола", weight: 25 }, { name: "пармезан", weight: 45 }, { name: "тесто", weight: 420 }] }
    ]
  }
];

db.pizzas = newPizzas;

writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');

console.log('✅ Пиццы обновлены с РЕАЛЬНЫМИ граммовками!\n');

// Вывод статистики по каждой пицце
db.pizzas.forEach(pizza => {
  console.log(`\n🍕 ${pizza.name}`);
  pizza.sizes.forEach(s => {
    const totalWeight = s.ingredients.reduce((sum, i) => sum + i.weight, 0);
    console.log(`   ${s.size} (${s.diameter}): ${totalWeight}г — ${s.price}₽`);
  });
});
