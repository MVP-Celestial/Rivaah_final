"use client";

import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Users,
  Calendar,
  Wallet,
  CheckSquare,
  Star,
  Scissors,
  PartyPopper,
  Mail,
} from "lucide-react";
import { useRouter } from "next/navigation";

const services = [
  {
    icon: Users,
    title: "Vendors",
    description: "Find the best vendors for your special day",
  },
  {
    icon: Calendar,
    title: "Events Planning",
    description: "Plan every event with ease and precision",
  },
  {
    icon: Wallet,
    title: "Budget Tracking",
    description: "Keep your wedding budget under control",
  },
  {
    icon: CheckSquare,
    title: "To-Dos",
    description: "Never miss a task with our checklist",
  },
  {
    icon: Star,
    title: "Pandits & Astrologers",
    description: "Find trusted pandits for your ceremonies",
  },
  {
    icon: Scissors,
    title: "Hair and Beauty",
    description: "Look your best on your special day",
  },
  {
    icon: PartyPopper,
    title: "Event Planning",
    description: "Comprehensive event management tools",
  },
  {
    icon: Mail,
    title: "Patrika Designs",
    description: "Beautiful invitation designs for you",
  },
];

export default function Features() {
  const router = useRouter();

  return (
    <section className="py-24 bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4 text-balance">
            Everything for your wedding in one place
          </h2>
          <p className="text-muted-foreground text-lg">
            Rivaah is your companion to make your day memorable
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {services.map((service) => (
            <div
              key={service.title}
              className="group p-6 bg-background rounded-2xl border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <service.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">
                {service.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {service.description}
              </p>
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8"
            onClick={() => router.push("/login")}
          >
            Log in
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>

          <Button
            size="lg"
            variant="outline"
            className="border-primary text-primary hover:bg-primary/10 font-medium px-8 bg-transparent"
            onClick={() => router.push("/signup")}
          >
            Sign in
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
}
