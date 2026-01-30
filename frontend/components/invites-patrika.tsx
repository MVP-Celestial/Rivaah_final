"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Eye, X } from "lucide-react";

const patrikaDesigns = [
  { id: 1, title: "Traditional Patrika", image: "/images/patrika-traditional.jpg" },
  { id: 2, title: "Temple Style Invite", image: "/images/patrika-temple.jpg" },
  { id: 3, title: "Minimal Hindu Invite", image: "/images/patrika-minimal.jpg" },
  { id: 4, title: "Royal Red Theme", image: "/images/patrika-royal.jpg" },
  { id: 5, title: "Floral Indian Invite", image: "/images/patrika-floral.jpg" },
  { id: 6, title: "Classic Sanskrit Style", image: "/images/patrika-sanskrit.jpg" },
];

export default function InvitesPatrika() {
  const [previewImage, setPreviewImage] = useState<{ image: string; title: string } | null>(null);

  const openPreview = (image: string, title: string) => {
    setPreviewImage({ image, title });
    document.body.style.overflow = "hidden";
  };

  const closePreview = () => {
    setPreviewImage(null);
    document.body.style.overflow = "auto";
  };

  return (
    <section className="py-8">
      {/* Fullscreen Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={closePreview}
        >
          <button
            onClick={closePreview}
            className="absolute top-6 right-6 text-white hover:text-primary transition-colors z-50"
            aria-label="Close preview"
          >
            <X className="w-8 h-8" />
          </button>
          <div
            className="relative w-full max-w-3xl h-[85vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={previewImage.image || "/placeholder.svg"}
              alt={previewImage.title}
              fill
              className="object-contain"
              priority
            />
          </div>
          <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white text-lg font-medium">
            {previewImage.title}
          </p>
        </div>
      )}

      {/* Heading */}
      <div className="text-center mb-12">
        <h1 className="font-serif text-4xl font-bold text-foreground">
          Invites & Patrika Inspirations
        </h1>
        <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
          Discover traditional and modern Indian invitation styles for your special day
        </p>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {patrikaDesigns.map((item) => (
          <Card
            key={item.id}
            className="group overflow-hidden border-border bg-card rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/50"
          >
            {/* Image */}
            <div className="relative h-56 bg-muted overflow-hidden">
              <Image
                src={item.image || "/placeholder.svg"}
                alt={item.title}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/40 transition-colors duration-300 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
                <Button
                  size="sm"
                  variant="secondary"
                  className="gap-2"
                  onClick={() => openPreview(item.image, item.title)}
                >
                  <Eye className="w-4 h-4" />
                  Preview
                </Button>
                <Button size="sm" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Download className="w-4 h-4" />
                  Use
                </Button>
              </div>
            </div>

            {/* Title */}
            <CardContent className="p-4 text-center">
              <h3 className="text-sm font-medium text-foreground">
                {item.title}
              </h3>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* CTA Section */}
      <div className="mt-16 text-center">
        <Card className="bg-card border-border p-8 max-w-2xl mx-auto">
          <h2 className="font-serif text-2xl font-semibold text-foreground mb-3">
            Need a Custom Design?
          </h2>
          <p className="text-muted-foreground mb-6">
            Our designers can create personalized invitations that perfectly match your wedding theme
          </p>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            Request Custom Design
          </Button>
        </Card>
      </div>
    </section>
  );
}
