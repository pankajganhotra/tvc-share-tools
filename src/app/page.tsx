import Link from "next/link";
import { Collage } from "@/components/Collage";

export default function Home() {
  return (
    <main>
      <header>
        <h1>Throwback collage maker</h1>
        <p>Pick your photos, choose a year, get a retro collage. Free, no login, no watermark.</p>
        <nav><Link href="/greeting">Greeting image maker</Link></nav>
      </header>
      <Collage />
      <footer>
        <p>Your photos never leave your device. Everything runs in your browser.</p>
        <p>
          <a href="https://www.thevibecoder.co.in">TVC - TheVibeCoder</a>
        </p>
      </footer>
    </main>
  );
}
