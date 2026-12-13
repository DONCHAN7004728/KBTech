import Hero from "./components/sections/Hero.jsx";
import DocumentSection from "./components/sections/DocumentSection.jsx";
import AnswerSection from "./components/sections/AnswerSection.jsx";
import FeatureSlider from "./components/sections/FeatureSlider.jsx";
import CtaBand from "./components/sections/CtaBand.jsx";
import CompanyProfile from "./components/sections/CompanyProfile.jsx";
import HomeFaqSection from "./components/sections/HomeFaqSection.jsx";

export default function App() {
  return (
    <div className="home-page min-w-0 overflow-x-clip">
      <Hero />
      <CompanyProfile />
      <DocumentSection />
      <AnswerSection />
      <FeatureSlider />
      <HomeFaqSection />
      <CtaBand />
    </div>
  );
}
