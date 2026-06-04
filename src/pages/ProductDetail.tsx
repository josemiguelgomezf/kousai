import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, ImageOff, ShoppingBag } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ToastAction } from "@/components/ui/toast";
import { useCart } from "@/context/CartContext";
import { getProductById } from "@/data/products";
import { toast } from "@/hooks/use-toast";

const backLogoOptions = [
  {
    id: "logo1",
    label: "Logo 1",
    image: new URL("../logos/logo1.jpeg", import.meta.url).href,
  },
  {
    id: "logo2",
    label: "Logo 2",
    image: new URL("../logos/logo2.jpeg", import.meta.url).href,
  },
  {
    id: "logo3",
    label: "Logo 3",
    image: new URL("../logos/logo3.jpeg", import.meta.url).href,
  },
];

const LETTER_SIZES_ADULT = ["XS", "S", "M", "L", "XL", "XXL"];
const LETTER_SIZES_CHILD = ["5-6 años", "7-8 años", "9-11 años", "12-14 años"];


const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const product = useMemo(() => (id ? getProductById(id) : undefined), [id]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedFit, setSelectedFit] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedBackLogo, setSelectedBackLogo] = useState("");
  const { addItem, setIsOpen } = useCart();

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <section className="pt-28 pb-24">
          <div className="container mx-auto px-6 text-center">
            <h1 className="font-heading text-4xl text-foreground mb-4">Producto no encontrado</h1>
            <Link
              to="/categoria/productos"
              className="inline-flex items-center justify-center px-6 py-3 border border-primary text-primary rounded-lg"
            >
              Volver a productos
            </Link>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  const defaultColor = product.variants[0]?.color ?? "";
  const selectedVariant = product.variants.find((variant) => variant.color === selectedColor) ?? product.variants[0];
  const { minPrice, maxPrice } = useMemo(() => {
    const prices = product.variants
      .map((variant) => variant.price)
      .filter((price): price is number => price !== null);
    if (!prices.length) {
      return { minPrice: null, maxPrice: null };
    }
    return { minPrice: Math.min(...prices), maxPrice: Math.max(...prices) };
  }, [product]);

  const normalizeSize = (value: string) =>
    value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const normalizedFit = normalizeSize(selectedFit);
  const adultKey = normalizeSize("Adulto");
  const childKey = normalizeSize("Niño");

  const selectedFitPrice =
    normalizedFit === adultKey ? maxPrice : normalizedFit === childKey ? minPrice : null;
  const displayPrice = selectedFitPrice ?? maxPrice ?? selectedVariant?.price ?? null;

  const availableLetterSizes = normalizedFit === adultKey ? LETTER_SIZES_ADULT : LETTER_SIZES_CHILD;

  useEffect(() => {
    setSelectedColor(defaultColor);
    setSelectedFit("");
    setSelectedSize("");
    setSelectedBackLogo(product?.category === "Camisetas" ? backLogoOptions[0].id : "");
    setActiveImageIndex(0);
  }, [defaultColor, product.id]);

  const variantGallery =
    selectedVariant?.gallery?.length
      ? selectedVariant.gallery
      : selectedVariant?.image
        ? [selectedVariant.image]
        : [];
  const totalImages = variantGallery.length;
  const activeImage = variantGallery[activeImageIndex] || selectedVariant?.image || product.image;

  const goToPrevious = () => {
    setActiveImageIndex((current) => (current === 0 ? totalImages - 1 : current - 1));
  };

  const goToNext = () => {
    setActiveImageIndex((current) => (current === totalImages - 1 ? 0 : current + 1));
  };

  const handleAddToCart = () => {
    if (!selectedVariant || selectedFitPrice === null || !selectedFit || !selectedSize || !selectedColor) return;
    if (product.category === "Camisetas" && !selectedBackLogo) return;
    addItem(product, 1, {
      size: selectedFit,
      subSize: selectedSize,
      color: selectedColor,
      unitPrice: selectedFitPrice,
      image: selectedVariant.image,
      backLogo: selectedBackLogo || undefined,
    });
    toast({
      title: "Añadido correctamente",
      description: `${product.name} · Color ${selectedColor} · ${selectedFit} ${selectedSize}${
        product.category === "Camisetas" && selectedBackLogo ? ` · ${selectedBackLogo}` : ""
      } · x1`,
      action: (
        <ToastAction
          altText="Ir al carrito"
          onClick={() => setIsOpen(true)}
          className="border-pink-400 text-pink-500 hover:bg-pink-50 hover:text-pink-600"
        >
          Ir al carrito
        </ToastAction>
      ),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="pt-28 pb-24">
        <div className="container mx-auto px-6">
          <Link
            to="/categoria/productos"
            className="inline-flex items-center gap-2 font-body text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={16} /> Volver a productos
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden bg-card border border-border aspect-square">
                {activeImage ? (
                  <img src={activeImage} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground gap-2">
                    <ImageOff size={36} />
                    <span className="font-body text-xs">Imagen aun no disponible</span>
                  </div>
                )}

                {totalImages > 1 && (
                  <>
                    <button
                      onClick={goToPrevious}
                      className="absolute left-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white border-2 border-black text-black flex items-center justify-center shadow"
                      aria-label="Imagen anterior"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      onClick={goToNext}
                      className="absolute right-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white border-2 border-black text-black flex items-center justify-center shadow"
                      aria-label="Imagen siguiente"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
              </div>

              {totalImages > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {variantGallery.map((image, index) => (
                    <button
                      key={`${product.id}-${selectedVariant?.color ?? "color"}-${index}`}
                      onClick={() => setActiveImageIndex(index)}
                      className={`rounded-md overflow-hidden border-2 ${
                        activeImageIndex === index ? "border-primary" : "border-transparent"
                      }`}
                    >
                      <img src={image} alt={`${product.name} ${index + 1}`} className="w-full h-24 object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-card border border-border rounded-xl p-6 lg:p-8">
              <p className="font-body text-xs uppercase tracking-wider text-muted-foreground mb-2">{product.category}</p>
              <h1 className="font-heading text-4xl text-foreground mb-4">{product.name}</h1>
              {displayPrice !== null ? (
                <p className="font-body text-2xl text-primary font-bold mb-6">{displayPrice.toFixed(2)} EUR</p>
              ) : (
                <p className="font-body text-lg text-muted-foreground italic mb-6">Precio proximamente</p>
              )}

              <div className="mb-8">
                <h2 className="font-heading text-2xl text-foreground mb-3">Color</h2>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((variant) => {
                    const isActive = selectedColor === variant.color;
                    return (
                      <button
                        key={variant.color}
                        type="button"
                        onClick={() => {
                          setSelectedColor(variant.color);
                          setSelectedFit("");
                          setSelectedSize("");
                          setActiveImageIndex(0);
                        }}
                        className={`min-w-[56px] px-4 py-2 rounded-full border text-sm font-body transition-colors ${
                          isActive
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-transparent text-foreground border-border hover:border-primary hover:text-primary"
                        }`}
                      >
                        {variant.color}
                      </button>
                    );
                  })}
                </div>
                <p className="font-body text-xs text-muted-foreground mt-3">
                  {selectedColor ? `Seleccionado: ${selectedColor}` : "Selecciona un color para continuar"}
                </p>
              </div>

              {product.category === "Camisetas" && (
                <div className="mb-8">
                  <h2 className="font-heading text-2xl text-foreground mb-3">Logo trasero</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {backLogoOptions.map((logo) => {
                      const isActive = selectedBackLogo === logo.id;
                      return (
                        <button
                          key={logo.id}
                          type="button"
                          onClick={() => setSelectedBackLogo(logo.id)}
                          className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-sm font-body transition-colors text-left ${
                            isActive
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-transparent text-foreground border-border hover:border-primary hover:text-primary"
                          }`}
                        >
                          <img src={logo.image} alt={logo.label} className="w-full h-24 object-contain" />
                          <span>{logo.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="font-body text-xs text-muted-foreground mt-3">
                    Elige el logo que quieres en la parte trasera de la camiseta.
                  </p>
                </div>
              )}

              <div className="mb-8">
                <h2 className="font-heading text-2xl text-foreground mb-3">Tipo</h2>
                <div className="flex flex-wrap gap-3">
                  {(selectedVariant?.sizes ?? []).map((size) => {
                    const isActive = selectedFit === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedFit(size);
                          setSelectedSize("");
                        }}
                        className={`min-w-[56px] px-4 py-2 rounded-full border text-sm font-body transition-colors ${
                          isActive
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-transparent text-foreground border-border hover:border-primary hover:text-primary"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                <p className="font-body text-xs text-muted-foreground mt-3">
                  {selectedFit ? `Seleccionado: ${selectedFit}` : "Selecciona Adulto o Niño"}
                </p>
              </div>

              {selectedFit && (
                <div className="mb-8">
                  <h2 className="font-heading text-2xl text-foreground mb-3">Talla</h2>
                  <div className="flex flex-wrap gap-3">
                    {availableLetterSizes.map((size) => {
                      const isActive = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[56px] px-4 py-2 rounded-full border text-sm font-body transition-colors ${
                            isActive
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-transparent text-foreground border-border hover:border-primary hover:text-primary"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                  <p className="font-body text-xs text-muted-foreground mt-3">
                    {selectedSize ? `Seleccionada: ${selectedSize}` : "Selecciona una talla"}
                  </p>
                </div>
              )}

              <div className="mb-8">
                <h2 className="font-heading text-2xl text-foreground mb-2">Descripcion</h2>
                <p className="font-body text-muted-foreground leading-relaxed">
                  {product.description || "Descripcion pendiente."}
                </p>
              </div>

              <Button
                onClick={handleAddToCart}
                className="w-full"
                size="lg"
                disabled={
                  !selectedVariant ||
                  selectedFitPrice === null ||
                  !selectedFit ||
                  !selectedSize ||
                  !selectedColor ||
                  (product.category === "Camisetas" && !selectedBackLogo)
                }
              >
                <ShoppingBag size={18} className="mr-2" />
                {selectedFitPrice === null || !selectedFit || !selectedSize ? "Elige una talla" : "Añadir al carrito"}
              </Button>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default ProductDetail;