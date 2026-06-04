import { ShoppingBag, Menu, X, Instagram } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import kousaiLogo from "@/assets/kousai-logo.png";
import { useCart } from "@/context/CartContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { totalItems, setIsOpen: setCartOpen, salesCount } = useCart();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={kousaiLogo} alt="Kousai logo" className="w-10 h-10 rounded-full" />
          <span className="font-heading text-3xl tracking-wider text-primary">Kousai</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/categoria/productos" className="font-body text-sm text-muted-foreground hover:text-primary transition-colors">
            Productos
          </Link>
          <Link to="/categoria/hoodies" className="font-body text-sm text-muted-foreground hover:text-primary transition-colors">
            Hoodies
          </Link>
          <Link to="/categoria/sudaderas" className="font-body text-sm text-muted-foreground hover:text-primary transition-colors">
            Sudaderas
          </Link>
          <Link to="/categoria/camisetas" className="font-body text-sm text-muted-foreground hover:text-primary transition-colors">
            Camisetas
          </Link>
          <a href="/#about" className="font-body text-sm text-muted-foreground hover:text-primary transition-colors">
            Nosotros
          </a>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden md:inline-flex items-center rounded-full border border-primary/40 bg-gradient-to-r from-primary/15 via-accent/15 to-secondary/40 px-3 py-1 font-body text-[11px] font-semibold text-primary shadow-sm">
            Ventas realizadas: {salesCount}
          </span>
          <a
            href="https://www.instagram.com/kousaibrand/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground hover:text-primary transition-colors"
            aria-label="Instagram @kousaibrand"
          >
            <Instagram size={22} />
          </a>
          <button
            className="relative text-foreground hover:text-primary transition-colors"
            aria-label="Carrito"
            onClick={() => setCartOpen(true)}
          >
            <ShoppingBag size={22} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>
          <button
            className="md:hidden text-foreground"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-background border-t border-border animate-fade-in">
        <div className="flex flex-col px-6 py-4 gap-4">
          <span className="inline-flex items-center rounded-full border border-primary/40 bg-gradient-to-r from-primary/15 via-accent/15 to-secondary/40 px-3 py-1 font-body text-[11px] font-semibold text-primary shadow-sm">
            Ventas realizadas: {salesCount}
          </span>
          <Link to="/categoria/productos" className="font-body text-muted-foreground hover:text-primary transition-colors" onClick={() => setIsOpen(false)}>Productos</Link>
          <Link to="/categoria/hoodies" className="font-body text-muted-foreground hover:text-primary transition-colors" onClick={() => setIsOpen(false)}>Hoodies</Link>
          <Link to="/categoria/sudaderas" className="font-body text-muted-foreground hover:text-primary transition-colors" onClick={() => setIsOpen(false)}>Sudaderas</Link>
          <a href="/#about" className="font-body text-muted-foreground hover:text-primary transition-colors" onClick={() => setIsOpen(false)}>Nosotros</a>
          <a href="https://www.instagram.com/kousaibrand/" target="_blank" rel="noopener noreferrer" className="font-body text-muted-foreground hover:text-primary transition-colors flex items-center gap-2" onClick={() => setIsOpen(false)}><Instagram size={16} /> @kousaibrand</a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
