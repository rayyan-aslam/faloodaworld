"use client";

import React, { useState, useEffect, useMemo } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { useAuth } from "@/components/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/navigation";
import { Calendar, Clock, MapPin, ShoppingBag, ArrowRight, Loader2, CheckCircle2, ChevronRight, ChevronLeft } from "lucide-react";


const BRANCH_COORDINATES = {
  Thalassery: { lat: 11.7481, lng: 75.4894 },
  Nadapuram: { lat: 11.6811, lng: 75.6427 },
  Mahe: { lat: 11.7002, lng: 75.5341 },
  Palloor: { lat: 11.7169, lng: 75.5539 },
};

export default function CheckoutPage() {
  const { items, clearCart, specialRequest } = useCartStore();
  const { user } = useAuth();
  const router = useRouter();

  const [deliveryType, setDeliveryType] = useState<"Pickup" | "Home Delivery">("Pickup");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const [customerInfo, setCustomerInfo] = useState({
    name: user?.user_metadata?.full_name || "",
    email: user?.email || "",
    phone: "",
    houseName: "",
    street: "",
    city: "",
    pincode: "",
    landmark: "",
    lat: null as number | null,
    lng: null as number | null,
  });

  const [deliveryError, setDeliveryError] = useState("");
  const [deliveryDuration, setDeliveryDuration] = useState(0);
  const [isCalculatingDistance, setIsCalculatingDistance] = useState(false);

  const [itemDetails, setItemDetails] = useState<any[]>([]);

  // Fetch full item details (categories/badges) from Supabase
  useEffect(() => {
    const fetchDetails = async () => {
      if (items.length === 0) return;
      
      const names = items.map(i => i.name);
      const { data, error } = await supabase
        .from("products")
        .select("name, category, badge")
        .in("name", names);

      if (!error && data) {
        setItemDetails(data);
      }
    };
    fetchDetails();
  }, [items]);

  // Distance Matrix Logic
  useEffect(() => {
    if (deliveryType !== "Home Delivery" || !customerInfo.lat || !customerInfo.lng) {
      setDeliveryError("");
      setDeliveryDuration(0);
      setIsCalculatingDistance(false);
      return;
    }

    const google = (window as any).google;
    if (!google || !google.maps) {
      return;
    }

    setIsCalculatingDistance(true);
    setDeliveryError("");

    const service = new google.maps.DistanceMatrixService();
    const origin = { lat: customerInfo.lat, lng: customerInfo.lng };
    const destinations = Object.values(BRANCH_COORDINATES);

    service.getDistanceMatrix(
      {
        origins: [origin],
        destinations: destinations,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (response: any, status: any) => {
        setIsCalculatingDistance(false);
        if (status === google.maps.DistanceMatrixStatus.OK && response) {
          const results = response.rows[0].elements;
          let minDistance = Infinity;
          let minDuration = 0;

          results.forEach((element: any) => {
            if (element.status === "OK") {
              if (element.distance.value < minDistance) {
                minDistance = element.distance.value;
                minDuration = Math.ceil(element.duration.value / 60); // Convert seconds to minutes
              }
            }
          });

          if (minDistance > 10000) { // 10 km
            setDeliveryError("Sorry, we only deliver within a 10km radius of our outlets. Please select \"Store Pickup\" or try a different address.");
            setDeliveryDuration(0);
          } else {
            setDeliveryError("");
            setDeliveryDuration(minDuration);
          }
        } else {
          setDeliveryError("Failed to calculate delivery distance. Please try again.");
          setDeliveryDuration(0);
        }
      }
    );
  }, [deliveryType, customerInfo.lat, customerInfo.lng]);

  // Lead Time Logic
  const minTime = useMemo(() => {
    const now = new Date();
    let bufferMinutes = 60; // Base 1 hour

    if (deliveryType === "Home Delivery") {
      bufferMinutes += deliveryDuration > 0 ? deliveryDuration : 30; // Use dynamic duration, fallback to 30
    }

    const hasPremiumOrCustom = items.some(cartItem => {
      const detail = itemDetails.find(d => d.name === cartItem.name);
      return detail?.category === "Premium Cakes" || detail?.badge === "Premium" || detail?.badge === "Custom";
    });

    if (hasPremiumOrCustom) {
      bufferMinutes += 60; // +1 hour for premium/custom
    }

    return new Date(now.getTime() + bufferMinutes * 60000);
  }, [deliveryType, items, itemDetails, deliveryDuration]);

  // Helper to get local YYYY-MM-DD string
  const getLocalDateString = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  // Generate the next 14 days for selection
  const availableDates = useMemo(() => {
    const dates = [];
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    for (let i = 0; i < 14; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      dates.push(d);
    }
    return dates;
  }, []);

  // Default to first available date (local string)
  useEffect(() => {
    if (!scheduledDate && availableDates.length > 0) {
      setScheduledDate(getLocalDateString(availableDates[0]));
    }
  }, [availableDates, scheduledDate]);

  // Generate available time slots (every 30 mins)
  const timeSlots = useMemo(() => {
    if (!scheduledDate) return [];
    
    const slots = [];
    const [year, month, day] = scheduledDate.split("-").map(Number);
    
    // Operating hours: 9 AM to 11 PM
    for (let h = 9; h <= 23; h++) {
      for (let m of [0, 30]) {
        if (h === 23 && m === 30) break;
        
        const slot = new Date(year, month - 1, day, h, m, 0, 0);
        
        // Only include slots that are after the minimum lead time
        if (slot.getTime() > minTime.getTime()) {
          const timeStr = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
          slots.push(timeStr);
        }
      }
    }
    return slots;
  }, [scheduledDate, minTime]);

  // Auto-select first available time slot if current one becomes invalid
  useEffect(() => {
    if (timeSlots.length > 0 && (!scheduledTime || !timeSlots.includes(scheduledTime))) {
      setScheduledTime(timeSlots[0]);
    }
  }, [timeSlots, scheduledTime]);

  const totalPrice = items.reduce((acc, item) => {
    const match = item.price.match(/\d+(?:,\d+)*(?:\.\d+)?/);
    const priceVal = match ? parseFloat(match[0].replace(/,/g, "")) : 0;
    return acc + priceVal * item.quantity;
  }, 0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCustomerInfo({ ...customerInfo, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!scheduledDate || !scheduledTime) {
      setError("Please select both a date and time.");
      return;
    }

    const selectedDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
    if (selectedDateTime < minTime) {
      setError(`Minimum lead time required. Please select a time after ${minTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`);
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const { error: submitError } = await supabase.from("orders").insert({
        user_id: user?.id || null,
        customer_name: customerInfo.name,
        customer_email: customerInfo.email,
        customer_phone: customerInfo.phone,
        total_amount: totalPrice,
        order_type: "cake",
        order_items: items.map(i => ({
          ...i,
          selected_weight: i.weight
        })),
        special_request: specialRequest,
        selected_weight: items[0]?.weight,
        delivery_scheduled_at: selectedDateTime.toISOString(),
        customer_address: deliveryType === "Home Delivery" ? `${customerInfo.houseName}, ${customerInfo.street}, ${customerInfo.city}, Pincode: ${customerInfo.pincode}${customerInfo.landmark ? ` (Landmark: ${customerInfo.landmark})` : ''}` : "Pickup",
        delivery_lat: deliveryType === "Home Delivery" ? customerInfo.lat : null,
        delivery_lng: deliveryType === "Home Delivery" ? customerInfo.lng : null,
      });

      if (submitError) throw submitError;

      setIsSuccess(true);
      setTimeout(() => {
        clearCart();
        router.push("/");
      }, 3000);
    } catch (err: any) {
      setError(err.message || "Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0 && !isSuccess) {
    return (
      <div className="min-h-screen bg-arya-bg flex items-center justify-center p-8">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 text-arya-text-muted mx-auto mb-4" />
          <h1 className="font-serif text-2xl text-arya-text mb-2">Your cart is empty</h1>
          <p className="text-arya-text-muted mb-6 font-sans">Add some delicious cakes before checking out.</p>
          <button onClick={() => router.push("/cakes")} className="px-8 py-3 min-h-[44px] border border-[rgba(255,255,255,0.12)] text-arya-text font-sans rounded-lg font-bold uppercase tracking-widest text-xs hover:border-arya-gold hover:text-arya-gold transition-all duration-300">
            Browse Cakes
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F3EE] pt-32 pb-20 px-6 md:px-14 lg:px-20">
      <Navbar />
      
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Form */}
        <div className="lg:col-span-7 space-y-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-serif text-4xl md:text-5xl text-stone-800 font-bold mb-2 tracking-tight">Checkout</h1>
            <p className="text-stone-500 font-sans font-light">Confirm your details and schedule your sweet indulgence.</p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Order Type Selection */}
            <section className="bg-white rounded-[2rem] p-8 shadow-[0_4px_30px_rgba(0,0,0,0.03)] border border-stone-100">
              <h2 className="font-serif text-xl text-stone-800 font-bold mb-6 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-rose-500" />
                </div> 
                Delivery Method
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(["Pickup", "Home Delivery"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDeliveryType(type)}
                    className={`relative p-5 rounded-2xl border-2 transition-all text-left overflow-hidden group ${
                      deliveryType === type
                        ? "border-rose-500 bg-rose-50/30"
                        : "border-stone-100 hover:border-stone-200"
                    }`}
                  >
                    <p className={`font-bold tracking-widest uppercase text-[10px] mb-1 ${deliveryType === type ? "text-rose-500" : "text-stone-400"}`}>
                      {type}
                    </p>
                    <p className="font-serif text-lg text-stone-800 font-semibold">
                      {type === "Pickup" ? "I'll pick it up" : "Deliver to me"}
                    </p>
                    {deliveryType === type && (
                      <motion.div layoutId="type-check" className="absolute top-4 right-4">
                        <div className="w-5 h-5 bg-rose-500 rounded-full flex items-center justify-center">
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        </div>
                      </motion.div>
                    )}
                  </button>
                ))}
              </div>
              
              <AnimatePresence>
                {deliveryType === "Home Delivery" && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0, marginTop: 0 }} 
                    animate={{ opacity: 1, height: "auto", marginTop: 24 }} 
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    className="overflow-hidden space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-2 ml-1">House Name / Flat No. *</label>
                        <input
                          type="text"
                          name="houseName"
                          required
                          value={customerInfo.houseName}
                          onChange={handleInputChange}
                          placeholder="e.g. 101, Rose Apartments"
                          className="w-full p-4 bg-stone-50 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-stone-800 font-sans"
                        />
                      </div>
                      
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-2 ml-1">Street / Area *</label>
                        <input
                          type="text"
                          name="street"
                          required
                          value={customerInfo.street}
                          onChange={handleInputChange}
                          placeholder="Search your street or area..."
                          className="w-full p-4 bg-stone-50 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-stone-800 font-sans"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-2 ml-1">City *</label>
                        <input
                          type="text"
                          name="city"
                          required
                          value={customerInfo.city}
                          onChange={handleInputChange}
                          placeholder="e.g. Thalassery"
                          className="w-full p-4 bg-stone-50 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-stone-800 font-sans"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-2 ml-1">Pincode *</label>
                        <input
                          type="text"
                          name="pincode"
                          required
                          value={customerInfo.pincode}
                          onChange={handleInputChange}
                          placeholder="e.g. 670101"
                          className="w-full p-4 bg-stone-50 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-stone-800 font-sans"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-2 ml-1">Landmark / Apartment Name (Optional)</label>
                        <input
                          type="text"
                          name="landmark"
                          value={customerInfo.landmark}
                          onChange={handleInputChange}
                          placeholder="e.g. Near Post Office"
                          className="w-full p-4 bg-stone-50 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-stone-800 font-sans"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            {/* Premium Schedule Section */}
            <section className="bg-white rounded-[2rem] p-8 shadow-[0_4px_30px_rgba(0,0,0,0.03)] border border-stone-100">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-serif text-xl text-stone-800 font-bold flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-rose-500" />
                  </div>
                  Scheduling
                </h2>
                <div className="text-right">
                   <p className="text-[10px] font-bold tracking-widest uppercase text-rose-400">Earliest Ready</p>
                   <p className="text-sm font-semibold text-stone-800">{minTime.toLocaleDateString([], { month: 'short', day: 'numeric' })}, {minTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>

              {/* Custom Date Picker */}
              <div className="mb-8">
                <label className="block text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-4 ml-1">Select Date</label>
                <div className="flex gap-3 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {availableDates.map((date) => {
                    const dateStr = getLocalDateString(date);
                    const isSelected = scheduledDate === dateStr;
                    const isToday = new Date().toDateString() === date.toDateString();
                    
                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => setScheduledDate(dateStr)}
                        className={`shrink-0 w-20 h-24 rounded-2xl border-2 flex flex-col items-center justify-center transition-all ${
                          isSelected 
                            ? "border-rose-500 bg-rose-500 text-white shadow-lg shadow-rose-200" 
                            : "border-stone-100 bg-stone-50/50 hover:border-stone-200"
                        }`}
                      >
                        <span className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${isSelected ? "text-rose-100" : "text-stone-400"}`}>
                          {date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </span>
                        <span className="text-2xl font-serif font-bold leading-none">
                          {date.getDate()}
                        </span>
                        {isToday && (
                           <span className={`text-[9px] font-bold mt-1 uppercase ${isSelected ? "text-white" : "text-rose-400"}`}>Today</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Time Grid */}
              <div>
                <label className="block text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-4 ml-1">Select Time</label>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                   {timeSlots.map((time) => {
                     const isSelected = scheduledTime === time;
                     return (
                       <button
                         key={time}
                         type="button"
                         onClick={() => setScheduledTime(time)}
                         className={`py-3 rounded-xl border-2 text-xs font-bold font-sans transition-all ${
                           isSelected
                            ? "border-rose-500 bg-rose-500 text-white shadow-md shadow-rose-100"
                            : "border-stone-100 bg-stone-50/50 hover:border-stone-200 text-stone-600"
                         }`}
                       >
                         {time}
                       </button>
                     );
                   })}
                   {timeSlots.length === 0 && (
                      <p className="col-span-full py-4 text-center text-stone-400 text-xs bg-stone-50 rounded-xl border border-dashed border-stone-200">
                        No more slots available for this date.
                      </p>
                   )}
                </div>
              </div>

              <div className="mt-8 flex items-start gap-3 bg-amber-50/50 p-4 rounded-2xl border border-amber-100/50">
                 <span className="text-lg">✨</span>
                 <p className="text-[11px] text-stone-600 leading-relaxed font-sans">
                   <span className="font-bold text-amber-700">Artisan Buffers Applied:</span> We&apos;ve calculated a precision prep window based on your choice of cakes and delivery logistics.
                 </p>
              </div>
            </section>

            {/* Contact Information */}
            <section className="bg-white rounded-[2rem] p-8 shadow-[0_4px_30px_rgba(0,0,0,0.03)] border border-stone-100">
              <h2 className="font-serif text-xl text-stone-800 font-bold mb-8 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center text-rose-500">
                  👤
                </div>
                Contact Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-2 ml-1">Your Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={customerInfo.name}
                    onChange={handleInputChange}
                    className="w-full p-5 bg-stone-50 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-stone-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-stone-400 mb-2 ml-1">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={customerInfo.phone}
                    onChange={handleInputChange}
                    placeholder="Mobile number"
                    className="w-full p-5 bg-stone-50 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all text-stone-800"
                  />
                </div>
              </div>
            </section>

            {(error || deliveryError) && (
              <motion.p initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="p-5 bg-rose-50 text-rose-600 text-sm font-semibold rounded-2xl border border-rose-100 flex items-center gap-2">
                <span className="text-lg">⚠️</span> {error || deliveryError}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || isSuccess || timeSlots.length === 0 || !!deliveryError || isCalculatingDistance}
              className={`w-full py-6 rounded-full font-bold uppercase tracking-[0.25em] text-xs shadow-2xl transition-all flex items-center justify-center gap-4 group ${
                isSuccess
                  ? "bg-emerald-500 text-white cursor-default"
                  : "bg-rose-500 text-white hover:bg-rose-600 active:scale-[0.98] disabled:opacity-50 disabled:bg-stone-300 disabled:shadow-none"
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Finalizing Order...
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-5 h-5" /> Deliciously Booked!
                </>
              ) : (
                <>
                  Place Cake Order <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right: Summary Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-32 space-y-6">
            <section className="bg-white rounded-[2.5rem] p-10 shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-stone-100/80 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-48 h-48 bg-rose-50/40 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-amber-50/40 rounded-full blur-[60px] translate-y-1/2 -translate-x-1/2" />
              
              <h2 className="font-serif text-2xl text-stone-800 font-bold mb-8 flex items-center gap-3 relative">
                <div className="w-10 h-10 rounded-2xl bg-rose-500 flex items-center justify-center shadow-lg shadow-rose-200">
                   <ShoppingBag className="w-5 h-5 text-white" />
                </div>
                Your Order
              </h2>
              
              <div className="space-y-8 mb-10 max-h-[400px] overflow-y-auto pr-2 [scrollbar-width:thin] scrollbar-thumb-stone-200">
                {items.map((item, idx) => (
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.1 }} key={`${item.name}-${idx}`} className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <h4 className="font-serif text-stone-800 font-semibold text-lg">{item.name}</h4>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[9px] font-bold tracking-widest uppercase text-rose-500 bg-rose-50 px-3 py-1 rounded-full border border-rose-100/50">
                          {item.weight}
                        </span>
                        <span className="text-stone-400 text-xs font-medium">Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <span className="font-serif text-stone-800 font-bold">{item.price}</span>
                  </motion.div>
                ))}
              </div>

              <div className="space-y-4 pt-8 border-t border-stone-100 relative">
                <div className="flex justify-between text-stone-400 text-sm font-sans tracking-wide">
                  <span>Subtotal</span>
                  <span className="font-medium text-stone-600">₹ {totalPrice.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-stone-400 text-sm font-sans tracking-wide">
                  <span>{deliveryType}</span>
                  <span className="font-medium text-stone-600">{deliveryType === "Home Delivery" ? "₹ 50" : "Free"}</span>
                </div>
                <div className="flex justify-between pt-4 text-stone-800">
                  <div className="flex flex-col">
                    <span className="font-serif text-2xl font-bold">Total</span>
                    <span className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">Incl. all taxes</span>
                  </div>
                  <span className="font-serif text-3xl font-bold text-rose-500">
                    ₹ {(totalPrice + (deliveryType === "Home Delivery" ? 50 : 0)).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </section>

            {/* Quick Policy Note */}
            <div className="bg-arya-surface rounded-3xl p-6 text-arya-text border border-white/5">
               <div className="flex items-center gap-3 mb-3">
                 <div className="w-6 h-6 rounded-full bg-arya-gold/10 flex items-center justify-center text-xs">✨</div>
                 <h4 className="font-serif font-bold text-arya-text">Freshness Promise</h4>
               </div>
               <p className="text-[11px] font-sans font-light leading-relaxed text-arya-text-muted">
                 Every cake is baked-to-order. Your selection of <span className="text-arya-gold font-medium">{scheduledTime}</span> on <span className="text-arya-gold font-medium">{scheduledDate ? new Date(scheduledDate).toLocaleDateString([], { month: 'long', day: 'numeric' }) : '...'}</span> ensures peak freshness upon arrival.
               </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full Screen Success Modal */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-xl p-6"
          >
            <motion.div
              initial={{ scale: 0.8, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="bg-arya-surface rounded-[3rem] p-12 text-center max-w-lg w-full border border-white/5"
            >
              <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-10 relative">
                 <motion.div 
                   initial={{ scale: 0 }}
                   animate={{ scale: 1 }}
                   transition={{ delay: 0.2, type: "spring" }}
                   className="w-16 h-16 bg-rose-500 rounded-full flex items-center justify-center"
                 >
                    <CheckCircle2 className="w-8 h-8 text-white" />
                 </motion.div>
                 <motion.div 
                   animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0, 0.3] }}
                   transition={{ repeat: Infinity, duration: 2 }}
                   className="absolute inset-0 border-4 border-rose-500 rounded-full"
                 />
              </div>
              
              <h2 className="font-serif text-4xl text-arya-text font-bold mb-4 tracking-tight">Indulgence Booked!</h2>
              <p className="text-arya-text-muted mb-10 leading-relaxed font-sans font-light text-lg px-4">
                Your order has been confirmed. We&apos;ll have your masterpiece ready for <span className="font-bold text-arya-gold">{deliveryType === "Pickup" ? "collection" : "delivery"}</span> by the scheduled time.
              </p>
              
              <div className="space-y-4">
                <div className="h-[1px] w-16 bg-white/10 mx-auto" />
                <p className="text-[10px] text-arya-text-muted uppercase tracking-[0.3em] font-bold">Redirecting to Homepage</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
