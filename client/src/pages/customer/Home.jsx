import Hero from "../../components/customer/Hero";
import BestSellers from "../../components/customer/BestSellers";

export default function Home() {
  return (
    <main className="mx-auto max-w-[1600px]
      px-4 py-6 md:px-10">

      <Hero />

      <BestSellers />

    </main>
  );
}