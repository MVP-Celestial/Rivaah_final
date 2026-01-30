import Header from "@/components/header";
import Footer from "@/components/footer";
import InvitesPatrika from "@/components/invites-patrika";

export default function PatrikaPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-20">
        <div className="container mx-auto px-4 py-16">
          <InvitesPatrika />
        </div>
      </main>
      <Footer />
    </div>
  );
}
