import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ForYou from "@/components/ForYou";
import Upcoming from "@/components/Upcoming";
import About from "@/components/About";
import Cta from "@/components/Cta";
import Reveal from "@/components/Reveal";
import Testimonials from "@/components/Testimonials";
import ChallengeForm from "@/components/ChallengeForm";
import MasterBook from "@/components/MasterBook";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main id="top">
      <Reveal />
      <Header />
      <Hero />
      <ForYou />
      <Upcoming />
      <About />
      <Testimonials />
      <ChallengeForm />
      <MasterBook />
      <Cta />
      <Footer />
    </main>
  );
}
