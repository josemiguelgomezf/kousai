import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { catalogMeta, products } from "@/data/products";

const categoryMeta: Record<string, { title: string; description: string }> = {
  sudaderas: { title: "Sudaderas", description: "Sudaderas comodas y con estilo streetwear" },
  hoodies: { title: "Hoodies", description: "Hoodies listos para la proxima coleccion" },
  productos: { title: "Todos los Productos", description: "Explora toda la coleccion activa de Kousai" },
};

const CategoryPage = () => {
  const { category } = useParams<{ category: string }>();
  const meta = categoryMeta[category || ""] || categoryMeta.productos;

  const filtered =
    category === "productos" ? products : products.filter((p) => p.category.toLowerCase() === category?.toLowerCase());

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="pt-28 pb-24">
        <div className="container mx-auto px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-body text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={16} /> Volver al inicio
          </Link>

          <div className="text-center mb-16">
            <p className="font-body text-sm tracking-[0.3em] text-primary mb-3">
              {`${catalogMeta.title.toUpperCase()} ${catalogMeta.year} - ${catalogMeta.seasonLabel.toUpperCase()}`}
            </p>
            <h1 className="font-heading text-5xl md:text-7xl text-foreground">{meta.title}</h1>
            <p className="font-body text-muted-foreground mt-4 max-w-md mx-auto">{meta.description}</p>
          </div>

          {filtered.length === 0 ? (
            <p className="text-center font-body text-muted-foreground text-lg">No hay productos en esta categoria todavia.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((product, i) => (
                <div key={product.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                  <ProductCard {...product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default CategoryPage;
