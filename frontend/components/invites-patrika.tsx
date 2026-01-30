"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Eye, X, Shuffle, Loader2 } from "lucide-react";

// Wedding invitation card images only
const patrikaImages = [
  {
    url: "https://i.pinimg.com/736x/3f/8e/31/3f8e310a06632a446c78beee137db13c.jpg",
    title: "Traditional Patrika",
  },
  {
    url: "https://i.pinimg.com/736x/c6/f4/e0/c6f4e075daa134d633b9eadda7b59cd0.jpg",
    title: "Elegant Gold Invite",
  },
  {
    url: "https://i.pinimg.com/736x/da/73/87/da7387ceddc8101492b9413c896bbe3a.jpg",
    title: "Floral Wedding Card",
  },
  {
    url: "https://i.pinimg.com/736x/4d/f7/84/4df7840ca6b446dcbd04b8fcde1db617.jpg",
    title: "Minimalist Design",
  },
  {
    url: "https://i.pinimg.com/736x/3b/03/df/3b03dfbde7925a7dca13f1e2446bc607.jpg",
    title: "Classic White Invite",
  },
  {
    url: "https://i.pinimg.com/1200x/2d/85/fe/2d85fe17f465b8c97e49d2e88054a04a.jpg",
    title: "Rustic Style Card",
  },
  {
    url: "https://i.pinimg.com/736x/01/99/56/0199567aa770bd22be56393e1402429f.jpg",
    title: "Modern Typography",
  },
  {
    url: "https://i.pinimg.com/736x/93/4b/b7/934bb7ca3a30b6b88026b4604226d292.jpg",
    title: "Vintage Invitation",
  },
  {
    url: "https://i.pinimg.com/736x/2f/0b/55/2f0b55b89a27dfd9c198a0e93937716f.jpg",
    title: "Botanical Theme",
  },
  {
    url: "https://i.pinimg.com/736x/e5/c5/13/e5c5133ee52267d998226206817c47e2.jpg",
    title: "Celebration Card",
  },
  {
    url: "https://i.pinimg.com/1200x/9d/83/c3/9d83c3d95e828b6572a5a072b148c705.jpg",
    title: "Festive Design",
  },
  {
    url: "https://i.pinimg.com/736x/f0/b7/cc/f0b7cc3183f42fbc62683478db9cfcbe.jpg",
    title: "Royal Theme Invite",
  },
];


const getRandomDesigns = () => {
  const shuffled = [...patrikaImages].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 6).map((item, index) => ({
    id: index + 1,
    title: item.title,
    image: item.url,
  }));
};

export default function InvitesPatrika() {
  const [previewImage, setPreviewImage] = useState<{
    image: string;
    title: string;
  } | null>(null);
  const [designs, setDesigns] = useState(() => getRandomDesigns());
  const [isShuffling, setIsShuffling] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const openPreview = (image: string, title: string) => {
    setPreviewImage({ image, title });
    document.body.style.overflow = "hidden";
  };

  const closePreview = () => {
    setPreviewImage(null);
    document.body.style.overflow = "auto";
  };

  const shuffleDesigns = useCallback(() => {
    setIsShuffling(true);
    setTimeout(() => {
      setDesigns(getRandomDesigns());
      setIsShuffling(false);
    }, 500);
  }, []);

  const downloadImage = async (imageUrl: string, title: string, id: number) => {
    setDownloadingId(id);
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${title.toLowerCase().replace(/\s+/g, "-")}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      window.open(imageUrl, "_blank");
    } finally {
      setDownloadingId(null);
    }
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
              unoptimized
            />
          </div>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
            <p className="text-white text-lg font-medium">
              {previewImage.title}
            </p>
            <Button
              onClick={() =>
                downloadImage(previewImage.image, previewImage.title, 0)
              }
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Download className="w-4 h-4" />
              Download
            </Button>
          </div>
        </div>
      )}

      {/* Heading */}
      <div className="text-center mb-12">
        <h1 className="font-serif text-4xl font-bold text-foreground">
          Invites & Patrika Inspirations
        </h1>
        <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
          Discover traditional and modern Indian invitation styles for your
          special day
        </p>
      </div>

      {/* Shuffle Button */}
      <div className="flex justify-center mb-8">
        <Button
          onClick={shuffleDesigns}
          disabled={isShuffling}
          variant="outline"
          className="gap-2"
        >
          {isShuffling ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Shuffle className="w-4 h-4" />
          )}
          {isShuffling ? "Loading..." : "Shuffle Designs"}
        </Button>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {designs.map((item) => (
          <Card
            key={item.id}
            className={`group overflow-hidden border-border bg-card rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/50 ${
              isShuffling ? "opacity-50" : ""
            }`}
          >
            <div className="relative h-56 bg-muted overflow-hidden">
              <Image
                src={item.image || "/placeholder.svg"}
                alt={item.title}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                unoptimized
              />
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
                <Button
                  size="sm"
                  className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() =>
                    downloadImage(item.image, item.title, item.id)
                  }
                  disabled={downloadingId === item.id}
                >
                  {downloadingId === item.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  {downloadingId === item.id ? "..." : "Download"}
                </Button>
              </div>
            </div>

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
            Our designers can create personalized invitations that perfectly
            match your wedding theme
          </p>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            Request Custom Design
          </Button>
        </Card>
      </div>
    </section>
  );
}