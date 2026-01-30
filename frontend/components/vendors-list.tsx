"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Phone, ArrowRight, Star, MapPin } from "lucide-react";

/* ---------------- HARD CODED DATA ---------------- */

// Indian states + cities
const INDIAN_LOCATIONS = [
  { state: "Maharashtra", cities: ["Mumbai", "Pune", "Nagpur"] },
  { state: "Delhi", cities: ["New Delhi"] },
  { state: "Karnataka", cities: ["Bengaluru", "Mysuru"] },
  { state: "Tamil Nadu", cities: ["Chennai", "Coimbatore"] },
  { state: "Gujarat", cities: ["Ahmedabad", "Surat"] },
  { state: "Rajasthan", cities: ["Jaipur", "Udaipur"] },
];

// Vendor categories
const CATEGORIES = [
  "Photographer",
  "Caterer",
  "Decorator",
  "Makeup Artist",
  "Wedding Planner",
  "DJ",
];

// Vendors (UI-safe)
const VENDORS = INDIAN_LOCATIONS.flatMap((loc, i) =>
  loc.cities.map((city, j) => ({
    id: `vendor-${i}-${j}`,
    name: `${city} Wedding ${CATEGORIES[(i + j) % CATEGORIES.length]}`,
    category: CATEGORIES[(i + j) % CATEGORIES.length],
    state: loc.state,
    city,
    rating: Number((4 + Math.random()).toFixed(1)),
    images: [
      "https://images.unsplash.com/photo-1523438885200-e635ba2c371e",
    ],
    price_range: {
      min: 50000 + i * 5000,
      max: 150000 + i * 10000,
      currency: "INR",
    },
    is_featured: (i + j) % 4 === 0,
  }))
);

/* ---------------- COMPONENT ---------------- */

export default function VendorsList() {
  const [selectedState, setSelectedState] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [vendors, setVendors] = useState<typeof VENDORS>([]);
  const [locations, setLocations] = useState(INDIAN_LOCATIONS);
  const [categories] = useState(CATEGORIES);
  const [totalVendors, setTotalVendors] = useState(0);

  /* Filter vendors safely */
  const fetchVendors = useCallback(() => {
    let data = [...VENDORS];

    if (selectedState !== "all") {
      data = data.filter((v) => v.state === selectedState);
    }

    if (selectedCity !== "all") {
      data = data.filter((v) => v.city === selectedCity);
    }

    if (selectedCategory !== "all") {
      data = data.filter((v) => v.category === selectedCategory);
    }

    setVendors(data);
    setTotalVendors(data.length);
  }, [selectedState, selectedCity, selectedCategory]);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  /* Cities for selected state (100% safe) */
  const availableCities =
    selectedState === "all"
      ? []
      : locations.find((l) => l.state === selectedState)?.cities ?? [];

  /* Reset city on state change */
  useEffect(() => {
    setSelectedCity("all");
  }, [selectedState]);

  return (
    <section className="py-8">
      {/* Heading */}
      <div className="text-center mb-10">
        <h1 className="font-serif text-4xl font-bold mb-4">
          Vendors & Services
        </h1>
        <p className="text-muted-foreground">
          {totalVendors} trusted professionals across India
        </p>
      </div>

      {/* Filters */}
      <div className="max-w-4xl mx-auto mb-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* State */}
        <Select value={selectedState} onValueChange={setSelectedState}>
          <SelectTrigger>
            <SelectValue placeholder="All States" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All States</SelectItem>
            {locations.map((l) => (
              <SelectItem key={l.state} value={l.state}>
                {l.state}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* City */}
        <Select
          value={selectedCity}
          onValueChange={setSelectedCity}
          disabled={selectedState === "all"}
        >
          <SelectTrigger>
            <SelectValue placeholder="All Cities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Cities</SelectItem>
            {availableCities.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Category */}
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger>
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Vendors Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {vendors.map((vendor) => (
          <Card key={vendor.id} className="rounded-2xl overflow-hidden">
            <img
              src={vendor.images[0]}
              alt={vendor.name}
              className="h-40 w-full object-cover"
            />
            <div className="p-4">
              <h3 className="font-semibold">{vendor.name}</h3>
              <p className="text-sm text-primary">{vendor.category}</p>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                {vendor.city}, {vendor.state}
              </div>
              <div className="flex items-center gap-1 mt-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                {vendor.rating}
              </div>
              <p className="text-sm mt-1">
                ₹{vendor.price_range.min.toLocaleString()} – ₹
                {vendor.price_range.max.toLocaleString()}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-16 text-center">
        <Card className="p-8 max-w-xl mx-auto">
          <Phone className="mx-auto mb-4" />
          <h2 className="text-2xl font-semibold">Are You a Vendor?</h2>
          <p className="text-muted-foreground mb-4">
            Join our wedding professionals network
          </p>
          <Button>
            Register as Vendor <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </Card>
      </div>
    </section>
  );
}
