import { Footer, Header } from "@/components/Chrome";
import WorkBody from "@/components/WorkBody";

export const metadata = { title: "Work | AISS" };

export default function Work() {
  return (
    <>
      <Header page="work" />
      <WorkBody />
      <Footer />
    </>
  );
}
