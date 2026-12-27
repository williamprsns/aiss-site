import { pageMeta } from "@/lib/meta";
import { Footer, Header } from "@/components/Chrome";
import WorkBody from "@/components/WorkBody";

export const metadata = pageMeta({
  url: "https://aiss.studio/work/",
  title: "Our work: AI tools built and running | AISS",
  description: "AI tools and automations we’ve built for real businesses, what they do, and the time they give back.",
  share: "Built, and still running",
});

export default function Work() {
  return (
    <>
      <Header page="work" />
      <WorkBody />
      <Footer />
    </>
  );
}
