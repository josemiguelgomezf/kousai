import kousaiLogo from "@/assets/kousai-logo.png";
import { Instagram } from "lucide-react";

const HERO_IMAGE_URL = "/images/products/Cabecera.JPG";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0">
        <img src={HERO_IMAGE_URL} alt="Cabecera Kousai" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-background/20" />
      </div>

      <div className="relative container mx-auto px-6 pt-24">
        <div className="max-w-2xl">
          <img
            src={kousaiLogo}
            alt="Kousai logo"
            className="w-28 h-28 rounded-full mb-6 animate-fade-in-up shadow-lg"
            style={{ animationDelay: "0.1s" }}
          />
          <p
            className="font-body text-sm tracking-[0.3em] text-primary mb-4 animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            STREETWEAR - ORIGINAL - DIVERTIDO
          </p>
          <h1
            className="font-heading text-6xl md:text-8xl leading-[0.9] text-foreground mb-6 animate-fade-in-up"
            style={{ animationDelay: "0.3s" }}
          >
            Sudaderas
            <br />
            <span className="text-gradient">Kousai</span>
          </h1>
          <p
            className="font-heading text-3xl md:text-4xl text-primary mb-8 animate-fade-in-up"
            style={{ animationDelay: "0.4s" }}
          >
            #hayquereir
          </p>
          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up" style={{ animationDelay: "0.7s" }}>
            <a
              href="#productos"
              className="inline-flex items-center justify-center px-8 py-4 bg-primary text-primary-foreground font-body font-semibold text-sm tracking-wide rounded-lg hover:opacity-90 transition-all glow-primary"
            >
              VER COLECCION
            </a>
            <a
              href="https://www.instagram.com/kousaibrand/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-foreground/20 text-foreground font-body font-semibold text-sm tracking-wide rounded-lg hover:border-primary hover:text-primary transition-all"
            >
              <Instagram size={18} />
              @kousaibrand
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
