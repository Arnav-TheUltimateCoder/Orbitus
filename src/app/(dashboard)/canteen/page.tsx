"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Utensils, Wallet, Plus, QrCode, CheckCircle2, Clock, 
  AlertTriangle, Filter, Sparkles, ChevronRight, Apple,
  Check, ArrowUpRight, Search, ShieldCheck
} from "lucide-react";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";

interface MenuItem {
  id: string;
  name: string;
  category: "Lunch" | "Snacks" | "Beverages" | "Health";
  price: number;
  calories: number;
  protein: string;
  allergens: string[];
  isVegetarian: boolean;
  imageEmoji: string;
  available: boolean;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: "m-1",
    name: "Paneer Tikka Roll & Mint Chutney",
    category: "Lunch",
    price: 85,
    calories: 340,
    protein: "14g",
    allergens: ["Dairy", "Gluten"],
    isVegetarian: true,
    imageEmoji: "🌯",
    available: true,
  },
  {
    id: "m-2",
    name: "South Indian Idli Sambar Platter (3 pcs)",
    category: "Lunch",
    price: 60,
    calories: 220,
    protein: "8g",
    allergens: [],
    isVegetarian: true,
    imageEmoji: "🍲",
    available: true,
  },
  {
    id: "m-3",
    name: "Steamed Vegetable Fried Rice & Tofu",
    category: "Lunch",
    price: 90,
    calories: 380,
    protein: "12g",
    allergens: ["Soy"],
    isVegetarian: true,
    imageEmoji: "🍚",
    available: true,
  },
  {
    id: "m-4",
    name: "Sprouted Moong Salad Bowl",
    category: "Health",
    price: 50,
    calories: 140,
    protein: "10g",
    allergens: [],
    isVegetarian: true,
    imageEmoji: "🥗",
    available: true,
  },
  {
    id: "m-5",
    name: "Fresh Pressed Sweet Lime (Mosambi) Juice",
    category: "Beverages",
    price: 40,
    calories: 95,
    protein: "1g",
    allergens: [],
    isVegetarian: true,
    imageEmoji: "🥤",
    available: true,
  },
  {
    id: "m-6",
    name: "Cold Brew Herbal Masala Chaas",
    category: "Beverages",
    price: 30,
    calories: 60,
    protein: "3g",
    allergens: ["Dairy"],
    isVegetarian: true,
    imageEmoji: "🥛",
    available: true,
  },
  {
    id: "m-7",
    name: "Baked Multigrain Samosa (Air-Fried)",
    category: "Snacks",
    price: 35,
    calories: 180,
    protein: "5g",
    allergens: ["Gluten"],
    isVegetarian: true,
    imageEmoji: "🥟",
    available: true,
  },
  {
    id: "m-8",
    name: "Whole Wheat Banana Walnut Muffin",
    category: "Snacks",
    price: 45,
    calories: 210,
    protein: "4g",
    allergens: ["Gluten", "Nuts"],
    isVegetarian: true,
    imageEmoji: "🧁",
    available: true,
  },
];

export default function CanteenPage() {
  const [walletBalance, setWalletBalance] = useState(480);
  const [dailyLimit, setDailyLimit] = useState(150);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<{ item: MenuItem; quantity: number }[]>([]);
  const [pickupSlot, setPickupSlot] = useState("Break 1 • 10:15 AM");
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState(200);

  // Filtered menu
  const filteredMenu = MENU_ITEMS.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const cartTotal = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) => (c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item.id === id ? { ...c, quantity: c.quantity - 1 } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const handlePlaceOrder = () => {
    if (cartTotal > walletBalance) {
      alert("Insufficient wallet balance. Please top up your student meal wallet.");
      return;
    }
    if (cartTotal > dailyLimit) {
      alert(`Daily spending cap is ₹${dailyLimit}. Your cart total is ₹${cartTotal}.`);
      return;
    }
    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    setWalletBalance((prev) => prev - cartTotal);
    setCart([]);
    setOrderSuccess(orderId);
  };

  const handleTopUp = () => {
    setWalletBalance((prev) => prev + topUpAmount);
    setIsTopUpOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-32 text-white">
      
      {/* Page Header */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6"
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-orbitus-gold" />
            <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-orbitus-gold">
              School Nutrition &amp; Dining
            </span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-light tracking-tight text-white">
            Smart Canteen <span className="font-serif italic font-light text-orbitus-gold">Wallet</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400 font-light">
            Zero-cash student pre-ordering, dietary safety filters, and daily nutrition tracking.
          </p>
        </div>

        {/* Wallet Pill */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-orbitus-gold/30 bg-orbitus-gold/10 px-5 py-3 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
            <Wallet className="h-5 w-5 text-orbitus-gold" />
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block leading-tight">Meal Balance</span>
              <span className="text-xl font-bold font-mono text-white leading-none">₹{walletBalance}</span>
            </div>
          </div>
          <button
            onClick={() => setIsTopUpOpen(true)}
            className="flex items-center gap-1.5 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 px-4 py-3 text-xs font-semibold text-white transition-all shadow-sm"
          >
            <Plus className="h-4 w-4 text-orbitus-gold" />
            <span>Top Up</span>
          </button>
        </div>
      </motion.div>

      {/* Main Grid: Menu (8 cols) + Order & Nutrition Enclave (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Menu Items */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Controls: Search + Category Filter */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 hide-scrollbar">
              {["All", "Lunch", "Snacks", "Beverages", "Health"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
                    selectedCategory === cat
                      ? "bg-orbitus-gold text-black shadow-[0_0_15px_rgba(212,175,55,0.3)] font-bold"
                      : "bg-white/[0.04] text-zinc-400 border border-white/10 hover:text-white hover:bg-white/[0.08]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Box */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search menu..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 rounded-full border border-white/10 bg-white/[0.03] pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-orbitus-gold/50"
              />
            </div>
          </div>

          {/* Menu Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredMenu.map((item) => {
              const inCart = cart.find((c) => c.item.id === item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-3xl border border-white/[0.07] bg-[#0A0A0E] p-5 flex flex-col justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] hover:border-orbitus-gold/30 transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-3xl p-2 rounded-2xl bg-white/[0.04] border border-white/5">
                        {item.imageEmoji}
                      </span>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 bg-white/[0.03] px-2.5 py-1 rounded-full border border-white/5">
                        <span>{item.calories} kcal</span>
                        <span>•</span>
                        <span className="text-orbitus-gold">{item.protein}</span>
                      </div>
                    </div>

                    <h3 className="text-sm font-semibold text-white tracking-tight group-hover:text-orbitus-gold transition-colors">
                      {item.name}
                    </h3>

                    {/* Allergens & Tags */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {item.isVegetarian && (
                        <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                          Pure Veg
                        </span>
                      )}
                      {item.allergens.map((al) => (
                        <span
                          key={al}
                          className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full flex items-center gap-1"
                        >
                          <AlertTriangle className="h-2.5 w-2.5" />
                          Contains {al}
                        </span>
                      ))}
                      {item.allergens.length === 0 && (
                        <span className="text-[10px] font-semibold text-zinc-400 bg-white/5 border border-white/5 px-2 py-0.5 rounded-full">
                          Allergen Safe
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Price & Action */}
                  <div className="mt-5 pt-3.5 border-t border-white/5 flex items-center justify-between">
                    <span className="text-base font-bold font-mono text-white">₹{item.price}</span>

                    {inCart ? (
                      <div className="flex items-center gap-2 bg-orbitus-gold/20 border border-orbitus-gold/40 rounded-full px-2 py-1">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="h-6 w-6 rounded-full bg-black/40 text-white flex items-center justify-center font-bold text-xs hover:bg-black"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold font-mono text-orbitus-gold px-1">
                          {inCart.quantity}
                        </span>
                        <button
                          onClick={() => addToCart(item)}
                          className="h-6 w-6 rounded-full bg-orbitus-gold text-black flex items-center justify-center font-bold text-xs hover:opacity-90"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(item)}
                        className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-white px-3.5 py-1.5 text-xs font-semibold transition-all hover:border-orbitus-gold/40"
                      >
                        <Plus className="h-3 w-3 text-orbitus-gold" />
                        <span>Add</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Right Column: Today's Tray & Spending Controls */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Order Summary Card */}
          <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-orbitus-gold/10 text-orbitus-gold border border-orbitus-gold/25 flex items-center justify-center">
                  <Utensils className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Today&apos;s Meal Tray</h3>
                  <span className="text-[10px] text-zinc-400">Pre-order for pickup</span>
                </div>
              </div>
              <span className="text-xs font-mono text-zinc-400">{cart.length} items</span>
            </div>

            {/* Time Slot Picker */}
            <div className="mb-4">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 block mb-1.5">
                Pickup Slot
              </label>
              <select
                value={pickupSlot}
                onChange={(e) => setPickupSlot(e.target.value)}
                className="w-full h-10 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-white outline-none focus:border-orbitus-gold/50 cursor-pointer"
              >
                <option value="Break 1 • 10:15 AM" className="bg-[#0f0f13]">Break 1 • 10:15 AM (Morning Snack)</option>
                <option value="Break 2 • 1:00 PM" className="bg-[#0f0f13]">Break 2 • 1:00 PM (Lunch Break)</option>
                <option value="After School • 3:30 PM" className="bg-[#0f0f13]">After School • 3:30 PM (Sports / Clubs)</option>
              </select>
            </div>

            {/* Items List */}
            {cart.length === 0 ? (
              <div className="py-8 text-center text-zinc-500 text-xs">
                Your tray is currently empty. <br />
                Add nutritious meals from the menu.
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cart.map(({ item, quantity }) => (
                  <div key={item.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5">
                    <div>
                      <div className="font-semibold text-white">{item.name}</div>
                      <span className="text-[10px] text-zinc-400 font-mono">₹{item.price} × {quantity}</span>
                    </div>
                    <span className="font-bold font-mono text-white">₹{item.price * quantity}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Totals */}
            <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Subtotal</span>
                <span className="font-mono text-white">₹{cartTotal}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>School Subsidy / Tax</span>
                <span className="font-mono text-emerald-400">₹0 (Zero Fee)</span>
              </div>
              <div className="flex items-center justify-between text-sm font-bold text-white pt-2 border-t border-white/5">
                <span>Total Deducted</span>
                <span className="font-mono text-orbitus-gold">₹{cartTotal}</span>
              </div>
            </div>

            {/* Checkout Action */}
            <button
              onClick={handlePlaceOrder}
              disabled={cart.length === 0}
              className="mt-6 w-full flex items-center justify-center gap-2 rounded-2xl bg-orbitus-gold text-black py-3.5 text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-500/10 hover:opacity-95 active:scale-98 transition-all disabled:opacity-40 disabled:pointer-events-none"
            >
              <QrCode className="h-4 w-4" />
              <span>Confirm &amp; Get Pickup QR</span>
            </button>
          </div>

          {/* Parental Control & Daily Cap Card */}
          <div className="rounded-3xl border border-white/[0.08] bg-[#0A0A0E] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Dietary &amp; Budget Controls</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Parents can cap daily purchases to prevent junk-food bingeing and ensure balanced meals.
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Daily Cap:</span>
                <span className="font-bold font-mono text-white">₹{dailyLimit} / day</span>
              </div>
              <input
                type="range"
                min="50"
                max="300"
                step="25"
                value={dailyLimit}
                onChange={(e) => setDailyLimit(Number(e.target.value))}
                className="w-full accent-[#D4AF37] cursor-pointer"
              />
            </div>
          </div>

        </div>

      </div>

      {/* Top Up Modal */}
      <AnimatePresence>
        {isTopUpOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c0c10] p-6 shadow-2xl"
            >
              <h3 className="text-lg font-bold text-white mb-2">Recharge Student Meal Wallet</h3>
              <p className="text-xs text-zinc-400 mb-6">
                Direct zero-fee top up via instant UPI or Net Banking. Funds are credited instantly.
              </p>

              <div className="grid grid-cols-3 gap-3 mb-6">
                {[100, 200, 500].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setTopUpAmount(amt)}
                    className={`py-2.5 rounded-xl border text-xs font-mono font-bold transition-all ${
                      topUpAmount === amt
                        ? "border-orbitus-gold bg-orbitus-gold/20 text-orbitus-gold"
                        : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
                    }`}
                  >
                    + ₹{amt}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  onClick={() => setIsTopUpOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleTopUp}
                  className="px-5 py-2.5 rounded-xl bg-orbitus-gold text-black text-xs font-bold uppercase tracking-wider hover:opacity-90"
                >
                  Recharge ₹{topUpAmount}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Order Success Modal with Pickup QR */}
      <AnimatePresence>
        {orderSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#0c0c10] p-6 text-center shadow-2xl"
            >
              <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Meal Pre-Order Confirmed</h3>
              <p className="text-xs text-zinc-400 mt-1 mb-6">
                Your order token is ready. Present this QR at Counter #2 during your pickup slot.
              </p>

              {/* QR Mockup */}
              <div className="p-4 bg-white rounded-2xl w-44 h-44 mx-auto flex items-center justify-center mb-4 shadow-md">
                <div className="text-center font-mono">
                  <QrCode className="h-28 w-28 text-black mx-auto" />
                  <span className="text-[10px] text-zinc-800 font-bold block mt-1">{orderSuccess}</span>
                </div>
              </div>

              <div className="text-xs text-zinc-400 font-mono mb-6">
                Pickup Slot: <strong className="text-white">{pickupSlot}</strong>
              </div>

              <button
                onClick={() => setOrderSuccess(null)}
                className="w-full py-2.5 rounded-xl bg-white text-black text-xs font-bold uppercase tracking-wider hover:opacity-90"
              >
                Done
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
