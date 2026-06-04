import { Link } from "react-router-dom";
import { categoryCounts } from "@/data/products";

const Categories = () => {
  return (
    <section className="py-16 bg-secondary">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* HOODIES */}
          <Link
            to="/categoria/hoodies"
            id="hoodies"
            className="group relative overflow-hidden rounded-xl aspect-[16/9] md:aspect-[4/3] block"
          >
            <img
              src="/images/products/SudaderaVerdeFrontal.JPG"
              alt="Hoodies Kousai"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
            <div className="absolute bottom-8 left-8">
              <p className="font-body text-sm text-primary tracking-wider mb-2">
                EXPLORA
              </p>
              <h3 className="font-heading text-5xl text-foreground mb-1">
                Hoodies
              </h3>
              <p className="font-body text-xs text-muted-foreground mb-3">
                {categoryCounts.Hoodies} productos
              </p>
              <span className="inline-block font-body text-sm text-foreground border-b border-primary pb-1 group-hover:text-primary transition-colors">
                Ver todo {"->"}
              </span>
            </div>
          </Link>

          {/* SUDADERAS */}
          <Link
            to="/categoria/sudaderas"
            id="sudaderas"
            className="group relative overflow-hidden rounded-xl aspect-[16/9] md:aspect-[4/3] block"
          >
            <img
              src="/images/products/SudaderaNegraHombre.JPG"
              alt="Sudaderas Kousai"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-background/70 via-transparent to-transparent" />
            <div className="absolute bottom-8 left-8">
              <p className="font-body text-sm text-primary tracking-wider mb-2">
                EXPLORA
              </p>
              <h3 className="font-heading text-5xl text-foreground mb-1">
                Sudaderas
              </h3>
              <p className="font-body text-xs text-muted-foreground mb-3">
                {categoryCounts.Sudaderas} productos
              </p>
              <span className="inline-block font-body text-sm text-foreground border-b border-primary pb-1 group-hover:text-primary transition-colors">
                Ver todo {"->"}
              </span>
            </div>
          </Link>

          {/* CAMISETAS */}
          <Link
            to="/categoria/camisetas"
            id="camisetas"
            className="group relative overflow-hidden rounded-xl aspect-[16/9] md:aspect-[4/3] block"
          >
            <img
              src="/images/products/CamisetaBlancaFrontal.jpeg"
              alt="Camisetas Kousai"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
            <div className="absolute bottom-8 left-8">
              <p className="font-body text-sm text-primary tracking-wider mb-2">
                EXPLORA
              </p>
              <h3 className="font-heading text-5xl text-foreground mb-1">
                Camisetas
              </h3>
              <p className="font-body text-xs text-muted-foreground mb-3">
                {categoryCounts.Camisetas} productos
              </p>
              <span className="inline-block font-body text-sm text-foreground border-b border-primary pb-1 group-hover:text-primary transition-colors">
                Ver todo {"->"}
              </span>
            </div>
          </Link>

        </div>
      </div>
    </section>
  );
};

export default Categories;