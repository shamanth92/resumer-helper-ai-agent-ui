import { HomeHero } from "./components/homeHero";
import { JobSelection } from "./components/jobSelection";

export default function Home() {
  return (
    <main className="min-h-[calc(100vh-5rem)] bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center px-6 py-10">
      <div className="flex w-full max-w-6xl flex-col items-center justify-between gap-12 lg:flex-row">
        <HomeHero />
        <JobSelection />
      </div>
    </main>
  );
}
