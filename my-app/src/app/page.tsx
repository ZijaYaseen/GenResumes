// src/app/page.tsx
import HeroSection from "../components/HeroSection";
import ThreeStepsSection from "../components/ThreeStepsSection";
import Footer from "../components/Footer";
import Header from "../components/Header";
import TemplateSection from "../components/TemplateSection";
import WhyChooseSection from "../components/WhyChooseSection";
import ReviewsSection from "../components/ReviewsSection";
import FAQAccordion from "../components/FAQAccordion";
import SubFooter from "../components/Sub-Footer";

export default function Home() {
  return (
    <div>
      <main>
        <Header />
        <HeroSection />
        <ThreeStepsSection />
        <TemplateSection />
        <WhyChooseSection />
        <ReviewsSection />
        <FAQAccordion />
        <SubFooter />
        <Footer />
        
        
      </main>
    </div>
  );
}
