import { Instagram } from "lucide-react";
import { Link } from "react-router-dom";
import kousaiLogo from "@/assets/kousai-logo.png";

const Footer = () => {
  return (
    <footer className="bg-secondary border-t border-border py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-2">
              <img src={kousaiLogo} alt="Kousai logo" className="w-12 h-12 rounded-full" />
              <h3 className="font-heading text-4xl text-primary">Kousai</h3>
            </div>
            <p className="font-body text-foreground text-lg mb-4">#hayquereír 😄</p>
            <p className="font-body text-sm text-muted-foreground max-w-sm">
              Streetwear con un mensaje de alegría. Diseñado por y para quienes buscan disfrutar de la vida.
            </p>
            <p className="font-body text-xs text-muted-foreground mt-2">
              Cada venta cuenta: ¡un paso más hacia la sonrisa colectiva!
            </p>
          </div>
          <div>
            <h4 className="font-body font-semibold text-foreground mb-4">Tienda</h4>
            <ul className="space-y-2">
              <li><Link to="/categoria/hoodies" className="font-body text-sm text-muted-foreground hover:text-primary transition-colors">Hoodies</Link></li>
              <li><Link to="/categoria/productos" className="font-body text-sm text-muted-foreground hover:text-primary transition-colors">Novedades</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-body font-semibold text-foreground mb-4">Síguenos</h4>
            <a
              href="https://www.instagram.com/kousaibrand/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
            >
              <Instagram size={20} />
              <span className="font-body text-sm">@kousaibrand</span>
            </a>
          </div>
        </div>
        <div className="border-t border-border mt-12 pt-8 text-center space-y-2">
          <p className="font-body text-xs text-muted-foreground">
            © 2026 Kousai. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
