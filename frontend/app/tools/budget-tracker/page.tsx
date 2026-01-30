import Header from "@/components/header";
import Footer from "@/components/footer";
import BudgetTracker from "@/components/budget-tracker";

export default function BudgetTrackerPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pt-20">
        <div className="container mx-auto px-4 py-16">
          <BudgetTracker />
        </div>
      </main>
      <Footer />
    </div>
  );
}
