import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";
import { catalogMeta, categoryCounts, categoryOrder, ProductCategory, products } from "@/data/products";

type ProductSection = "Todos" | ProductCategory;

const ProductGrid = () => {
  const [activeSection, setActiveSection] = useState<ProductSection>("Todos");

  const filteredProducts = useMemo(() => {
    if (activeSection === "Todos") return products;
    return products.filter((product) => product.category === activeSection);
  }, [activeSection]);

  return (
    <section id="productos" className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <div className="text-center mb-10">
          <p className="font-body text-sm tracking-[0.3em] text-primary mb-3">
            {`${catalogMeta.title.toUpperCase()} ${catalogMeta.year} - ${catalogMeta.seasonLabel.toUpperCase()}`}
          </p>
          <h2 className="font-heading text-5xl md:text-7xl text-foreground">Nuestros Productos</h2>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {(["Todos", ...categoryOrder] as ProductSection[]).map((section) => {
            const count = section === "Todos" ? products.length : categoryCounts[section];
            const isActive = section === activeSection;
            return (
              <button
                key={section}
                onClick={() => setActiveSection(section)}
                className={`px-5 py-2 rounded-full text-sm font-body border transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-transparent text-foreground border-border hover:border-primary hover:text-primary"
                }`}
              >
                {section} ({count})
              </button>
            );
          })}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-10 text-center">
            <p className="font-body text-muted-foreground">No hay productos disponibles en este apartado todavia.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product, i) => (
              <div key={product.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                <ProductCard {...product} />
              </div>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            to="/categoria/productos"
            className="inline-flex items-center justify-center px-8 py-4 border border-primary text-primary font-body font-semibold text-sm tracking-wide rounded-lg hover:bg-primary hover:text-primary-foreground transition-all"
          >
            Ver todos los productos {"->"}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProductGrid;
