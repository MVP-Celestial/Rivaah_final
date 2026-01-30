import Header from "@/components/header";
import Footer from "@/components/footer";
import VendorsList from "@/components/vendors-list";

export default function VendorsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-20">
        <div className="container mx-auto px-4 py-16">
          <VendorsList />
        </div>
      </main>
      <Footer />
    </div>
  );
}
