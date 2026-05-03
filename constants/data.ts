export type Category = {
  id: string;
  name: string;
  nameBn: string;
  icon: string;
  color: string;
  bg: string;
};

export type Product = {
  id: string;
  name: string;
  nameBn: string;
  brand: string;
  unit: string;
  price: number;
  mrp: number;
  category: string;
  subCategory: string;
  emoji: string;
  bg: string;
  eta: number;
  inStock: boolean;
  vendorId: string;
  vendorName: string;
};

export type Vendor = {
  id: string;
  name: string;
  area: string;
  distanceKm: number;
};

export const CATEGORIES: Category[] = [
  { id: "groceries", name: "Groceries", nameBn: "মুদিখানা", icon: "shopping-cart", color: "#16A34A", bg: "#E8F7EE" },
  { id: "food", name: "Food", nameBn: "খাবার", icon: "coffee", color: "#DC2626", bg: "#FEE7E2" },
  { id: "cakes", name: "Cakes", nameBn: "কেক", icon: "gift", color: "#DB2777", bg: "#FCE7F3" },
  { id: "essentials", name: "Essentials", nameBn: "প্রয়োজনীয়", icon: "package", color: "#2563EB", bg: "#DBEAFE" },
];

export const VENDORS: Vendor[] = [
  { id: "v1", name: "Mondol Stores", area: "Park Street", distanceKm: 0.8 },
  { id: "v2", name: "Krishna Bakery", area: "Salt Lake", distanceKm: 1.4 },
  { id: "v3", name: "Sharma Kirana", area: "Gariahat", distanceKm: 2.1 },
  { id: "v4", name: "Tasty Bites Kitchen", area: "Ballygunge", distanceKm: 1.6 },
  { id: "v5", name: "Daily Needs Mart", area: "New Town", distanceKm: 2.6 },
];

export const PRODUCTS: Product[] = [
  { id: "p1", name: "Onion", nameBn: "পেঁয়াজ", brand: "Loose", unit: "1 kg", price: 38, mrp: 50, category: "groceries", subCategory: "Vegetables", emoji: "🧅", bg: "#FFE9D6", eta: 11, inStock: true, vendorId: "v1", vendorName: "Mondol Stores" },
  { id: "p2", name: "Tomato", nameBn: "টমেটো", brand: "Local", unit: "500 g", price: 24, mrp: 30, category: "groceries", subCategory: "Vegetables", emoji: "🍅", bg: "#FEE7E2", eta: 11, inStock: true, vendorId: "v1", vendorName: "Mondol Stores" },
  { id: "p3", name: "Potato", nameBn: "আলু", brand: "Loose", unit: "1 kg", price: 32, mrp: 40, category: "groceries", subCategory: "Vegetables", emoji: "🥔", bg: "#FFF1D6", eta: 11, inStock: true, vendorId: "v1", vendorName: "Mondol Stores" },
  { id: "p4", name: "Brown Eggs", nameBn: "ডিম", brand: "Farm Fresh", unit: "Pack of 6", price: 78, mrp: 90, category: "groceries", subCategory: "Dairy & Eggs", emoji: "🥚", bg: "#FFF8E1", eta: 14, inStock: true, vendorId: "v3", vendorName: "Sharma Kirana" },
  { id: "p5", name: "Amul Milk", nameBn: "দুধ", brand: "Amul Gold", unit: "1 L", price: 68, mrp: 70, category: "groceries", subCategory: "Dairy & Eggs", emoji: "🥛", bg: "#E8F0FE", eta: 12, inStock: true, vendorId: "v3", vendorName: "Sharma Kirana" },
  { id: "p6", name: "Paneer", nameBn: "পনির", brand: "Mother Dairy", unit: "200 g", price: 96, mrp: 110, category: "groceries", subCategory: "Dairy & Eggs", emoji: "🧀", bg: "#FFF0E5", eta: 12, inStock: true, vendorId: "v3", vendorName: "Sharma Kirana" },
  { id: "p7", name: "Basmati Rice", nameBn: "বাসমতি চাল", brand: "India Gate", unit: "5 kg", price: 545, mrp: 650, category: "groceries", subCategory: "Atta & Rice", emoji: "🍚", bg: "#F2EBE2", eta: 16, inStock: true, vendorId: "v3", vendorName: "Sharma Kirana" },
  { id: "p8", name: "Aashirvaad Atta", nameBn: "আটা", brand: "Aashirvaad", unit: "5 kg", price: 295, mrp: 350, category: "groceries", subCategory: "Atta & Rice", emoji: "🌾", bg: "#FFF1D6", eta: 16, inStock: true, vendorId: "v3", vendorName: "Sharma Kirana" },
  { id: "p9", name: "Mustard Oil", nameBn: "সরিষার তেল", brand: "Fortune Kachi Ghani", unit: "1 L", price: 168, mrp: 195, category: "groceries", subCategory: "Oil & Ghee", emoji: "🫙", bg: "#FFF8E1", eta: 16, inStock: true, vendorId: "v3", vendorName: "Sharma Kirana" },
  { id: "p10", name: "Banana", nameBn: "কলা", brand: "Robusta", unit: "6 pcs", price: 48, mrp: 60, category: "groceries", subCategory: "Fruits", emoji: "🍌", bg: "#FFF8E1", eta: 11, inStock: true, vendorId: "v1", vendorName: "Mondol Stores" },
  { id: "p11", name: "Apple Royal Gala", nameBn: "আপেল", brand: "Premium", unit: "4 pcs", price: 168, mrp: 220, category: "groceries", subCategory: "Fruits", emoji: "🍎", bg: "#FEE7E2", eta: 11, inStock: true, vendorId: "v1", vendorName: "Mondol Stores" },
  { id: "p12", name: "Coca Cola", nameBn: "কোকা কোলা", brand: "Coca Cola", unit: "750 ml", price: 45, mrp: 50, category: "groceries", subCategory: "Beverages", emoji: "🥤", bg: "#FEE7E2", eta: 12, inStock: true, vendorId: "v5", vendorName: "Daily Needs Mart" },

  { id: "p20", name: "Veg Biryani", nameBn: "ভেজ বিরিয়ানি", brand: "Tasty Bites", unit: "500 g", price: 199, mrp: 240, category: "food", subCategory: "Indian", emoji: "🍛", bg: "#FFF1D6", eta: 28, inStock: true, vendorId: "v4", vendorName: "Tasty Bites Kitchen" },
  { id: "p21", name: "Chicken Biryani", nameBn: "চিকেন বিরিয়ানি", brand: "Tasty Bites", unit: "650 g", price: 269, mrp: 320, category: "food", subCategory: "Indian", emoji: "🍗", bg: "#FFE9D6", eta: 28, inStock: true, vendorId: "v4", vendorName: "Tasty Bites Kitchen" },
  { id: "p22", name: "Masala Dosa", nameBn: "মসলা দোসা", brand: "Tasty Bites", unit: "1 plate", price: 129, mrp: 150, category: "food", subCategory: "South Indian", emoji: "🫓", bg: "#FFF8E1", eta: 25, inStock: true, vendorId: "v4", vendorName: "Tasty Bites Kitchen" },
  { id: "p23", name: "Paneer Butter Masala", nameBn: "পনির বাটার মশলা", brand: "Tasty Bites", unit: "300 g", price: 219, mrp: 260, category: "food", subCategory: "Indian", emoji: "🍲", bg: "#FFE9D6", eta: 28, inStock: true, vendorId: "v4", vendorName: "Tasty Bites Kitchen" },
  { id: "p24", name: "Veg Thali", nameBn: "ভেজ থালি", brand: "Tasty Bites", unit: "1 plate", price: 179, mrp: 220, category: "food", subCategory: "Indian", emoji: "🍱", bg: "#FFF1D6", eta: 30, inStock: true, vendorId: "v4", vendorName: "Tasty Bites Kitchen" },
  { id: "p25", name: "Samosa", nameBn: "সিঙ্গাড়া", brand: "Tasty Bites", unit: "Pack of 4", price: 60, mrp: 80, category: "food", subCategory: "Snacks", emoji: "🥟", bg: "#FFF1D6", eta: 22, inStock: true, vendorId: "v4", vendorName: "Tasty Bites Kitchen" },

  { id: "p30", name: "Chocolate Truffle Cake", nameBn: "চকলেট কেক", brand: "Krishna Bakery", unit: "500 g", price: 449, mrp: 550, category: "cakes", subCategory: "Chocolate", emoji: "🍰", bg: "#FCE7F3", eta: 35, inStock: true, vendorId: "v2", vendorName: "Krishna Bakery" },
  { id: "p31", name: "Black Forest Cake", nameBn: "ব্ল্যাক ফরেস্ট কেক", brand: "Krishna Bakery", unit: "500 g", price: 499, mrp: 600, category: "cakes", subCategory: "Cream", emoji: "🎂", bg: "#FCE7F3", eta: 35, inStock: true, vendorId: "v2", vendorName: "Krishna Bakery" },
  { id: "p32", name: "Red Velvet", nameBn: "রেড ভেলভেট", brand: "Krishna Bakery", unit: "500 g", price: 549, mrp: 650, category: "cakes", subCategory: "Premium", emoji: "🧁", bg: "#FEE2E2", eta: 35, inStock: true, vendorId: "v2", vendorName: "Krishna Bakery" },
  { id: "p33", name: "Pineapple Pastry", nameBn: "পাইনঅ্যাপল পেস্ট্রি", brand: "Krishna Bakery", unit: "Pack of 2", price: 99, mrp: 130, category: "cakes", subCategory: "Pastry", emoji: "🍮", bg: "#FFF8E1", eta: 30, inStock: true, vendorId: "v2", vendorName: "Krishna Bakery" },
  { id: "p34", name: "Plum Cake", nameBn: "প্লাম কেক", brand: "Krishna Bakery", unit: "400 g", price: 329, mrp: 400, category: "cakes", subCategory: "Tea Cakes", emoji: "🍰", bg: "#FFE9D6", eta: 30, inStock: true, vendorId: "v2", vendorName: "Krishna Bakery" },

  { id: "p40", name: "Colgate Toothpaste", nameBn: "টুথপেস্ট", brand: "Colgate Strong Teeth", unit: "200 g", price: 119, mrp: 145, category: "essentials", subCategory: "Personal Care", emoji: "🪥", bg: "#DBEAFE", eta: 14, inStock: true, vendorId: "v5", vendorName: "Daily Needs Mart" },
  { id: "p41", name: "Surf Excel Detergent", nameBn: "ডিটারজেন্ট", brand: "Surf Excel Matic", unit: "1 kg", price: 215, mrp: 260, category: "essentials", subCategory: "Cleaning", emoji: "🧺", bg: "#DBEAFE", eta: 14, inStock: true, vendorId: "v5", vendorName: "Daily Needs Mart" },
  { id: "p42", name: "Dove Soap", nameBn: "সাবান", brand: "Dove", unit: "Pack of 3", price: 175, mrp: 210, category: "essentials", subCategory: "Personal Care", emoji: "🧼", bg: "#E8F0FE", eta: 14, inStock: true, vendorId: "v5", vendorName: "Daily Needs Mart" },
  { id: "p43", name: "Harpic Toilet Cleaner", nameBn: "টয়লেট ক্লিনার", brand: "Harpic Power Plus", unit: "1 L", price: 129, mrp: 160, category: "essentials", subCategory: "Cleaning", emoji: "🧴", bg: "#DBEAFE", eta: 14, inStock: true, vendorId: "v5", vendorName: "Daily Needs Mart" },
  { id: "p44", name: "Tata Salt", nameBn: "নুন", brand: "Tata", unit: "1 kg", price: 28, mrp: 32, category: "essentials", subCategory: "Pantry", emoji: "🧂", bg: "#F2EBE2", eta: 14, inStock: true, vendorId: "v5", vendorName: "Daily Needs Mart" },
  { id: "p45", name: "Vim Dishwash Bar", nameBn: "বাসন ধোয়ার সাবান", brand: "Vim", unit: "Pack of 4", price: 60, mrp: 80, category: "essentials", subCategory: "Cleaning", emoji: "🧽", bg: "#E8F7EE", eta: 14, inStock: true, vendorId: "v5", vendorName: "Daily Needs Mart" },
];

export const TRENDING_QUERIES: string[] = [
  "Onion",
  "Milk",
  "Biryani",
  "Chocolate cake",
  "Atta",
  "Eggs",
  "Cold drink",
  "Toothpaste",
];

export const BENGALI_KEYWORD_MAP: Record<string, string> = {
  পেঁয়াজ: "onion",
  টমেটো: "tomato",
  আলু: "potato",
  ডিম: "egg",
  দুধ: "milk",
  পনির: "paneer",
  চাল: "rice",
  আটা: "atta",
  তেল: "oil",
  কলা: "banana",
  আপেল: "apple",
  বিরিয়ানি: "biryani",
  দোসা: "dosa",
  সিঙ্গাড়া: "samosa",
  কেক: "cake",
  সাবান: "soap",
  নুন: "salt",
};

export const OFFERS = [
  {
    id: "o1",
    title: "Fresh & Fast",
    subtitle: "Groceries in 11 mins",
    image: "groceries",
    bg: "#16A34A",
    cta: "Shop now",
    category: "groceries",
  },
  {
    id: "o2",
    title: "Hot Meals, Hot Deals",
    subtitle: "Up to 30% off on biryani",
    image: "food",
    bg: "#DC2626",
    cta: "Order food",
    category: "food",
  },
  {
    id: "o3",
    title: "Celebrate Sweetly",
    subtitle: "Cakes from ₹99",
    image: "cakes",
    bg: "#DB2777",
    cta: "Order cake",
    category: "cakes",
  },
];
