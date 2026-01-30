import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

const features = [
  "Vendors",
  "Events planning",
  "Budget Tracking",
  "To-Dos",
  "Pandits & Astrologers",
  "Hair and Beauty",
  "Event Planning",
  "Patrika Designs",
]

export default function Hero() {
  return (
    <section className="relative min-h-screen pt-24 pb-16 overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-40 right-20 w-48 h-48 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-2">
              <p className="text-muted-foreground text-sm tracking-wider uppercase">Your Wedding Journey Starts Here</p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight text-balance">
                Plan your Wedding <span className="text-primary">with us</span>
              </h1>
            </div>

            <p className="text-muted-foreground text-lg leading-relaxed max-w-lg">
              Lorem ipsum dolor sit amet consectetur. Diam cursus sed quisque sit arcu. Your companion to make your special day truly memorable.
            </p>

            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-3">
              {features.map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-2 text-foreground/80"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>

            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8 py-6 text-base">
              {"Let's Start"}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>

          {/* Right Content - Image */}
          <div className="relative">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl">
              <Image
                src="khadija-yousaf-lKwp3-FQomY-unsplash.jpg"
                alt="Couple holding hands at their wedding"
                fill
                className="object-cover"
                priority
              />
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent" />
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-6 -left-6 bg-card shadow-xl rounded-2xl p-4 border border-border">
              <p className="font-serif text-xl font-bold text-primary">Rivaah</p>
              <p className="text-xs text-muted-foreground">Your wedding companion</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
