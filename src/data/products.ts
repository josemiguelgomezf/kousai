export interface ProductVariant {
  color: string;
  price: number | null;
  image: string;
  gallery: string[];
  sizes: string[];
  isNew?: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number | null;
  image: string;
  gallery: string[];
  category: "Sudaderas" | "Hoodies" | "Camisetas";
  isNew: boolean;
  description?: string;
  variants: ProductVariant[];
}

export type ProductCategory = Product["category"];

const sizeOptions = ["Adulto", "Niño"];

const createProduct = (data: Omit<Product, "price" | "image" | "gallery" | "isNew">): Product => {
  const primaryVariant = data.variants[0];
  const primaryImage = primaryVariant?.image ?? "";
  const primaryGallery = primaryVariant?.gallery?.length
    ? primaryVariant.gallery
    : primaryImage
      ? [primaryImage]
      : [];

  return {
    ...data,
    price: primaryVariant?.price ?? null,
    image: primaryImage,
    gallery: primaryGallery,
    isNew: data.variants.some((variant) => variant.isNew),
  };
};

export const catalogMeta = {
  id: "collection-2026-drop-hoodies",
  title: "Coleccion 2026",
  seasonLabel: "Temporada Primavera - Verano",
  year: 2026,
};

export const products: Product[] = [
  createProduct({
    id: "sudadera-kousai",
    name: "Sudadera Kousai",
    category: "Sudaderas",
    description: "Sudadera Kousai con colores urbanos y tejido comodo para uso diario.",
    variants: [
      {
        color: "Coral",
        price: 32.5,
        image: "/images/products/SudaderaNaranja1.JPG",
        gallery: [
          "/images/products/SudaderaNaranja1.JPG",
          "/images/products/SudaderaNaranja2.JPG",
          "/images/products/SudaderaNaranja3.JPG",
          "/images/products/SudaderaNaranja4.JPG",
        ],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Gris",
        price: 30.5,
        image: "/images/products/HoodieGris.jpeg",
        gallery: ["/images/products/HoodieGris.jpeg", "/images/products/HoodieGris2.jpeg"],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Negro",
        price: 32.5,
        image: "/images/products/SudaderaNegraHombre.JPG",
        gallery: ["/images/products/SudaderaNegraHombre.JPG"],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Blanco",
        price: 30.5,
        image: "/images/products/SudaderaNaranja1.JPG",
        gallery: ["/images/products/SudaderaNaranja1.JPG"],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Azul Marino",
        price: 30.5,
        image: "/images/products/SudaderaNaranja1.JPG",
        gallery: ["/images/products/SudaderaNaranja1.JPG"],
        sizes: sizeOptions,
        isNew: true,
      },
    ],
  }),
  createProduct({
    id: "hoodie-kousai",
    name: "Hoodie Kousai",
    category: "Hoodies",
    description: "Hoodie Kousai con tacto suave y colores listos para el dia a dia.",
    variants: [
      {
        color: "Verde",
        price: 33.95,
        image: "/images/products/SudaderaVerdeFrontal.JPG",
        gallery: [
          "/images/products/SudaderaVerdeFrontal.JPG",
          "/images/products/SudaderaVerde1.JPG",
          "/images/products/SudaderaVerde2.JPG",
          "/images/products/SudaderaVerde3.JPG",
        ],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Gris",
        price: 33.95,
        image: "/images/products/SudaderaGris.jpeg",
        gallery: ["/images/products/SudaderaGris.jpeg"],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Coral",
        price: 30.5,
        image: "",
        gallery: [],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Negro",
        price: 30.5,
        image: "",
        gallery: [],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Blanco",
        price: 30.5,
        image: "",
        gallery: [],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Verde",
        price: 30.5,
        image: "",
        gallery: [],
        sizes: sizeOptions,
        isNew: true,
      },
    ],
  }),
  createProduct({
    id: "camiseta-kousai",
    name: "Camiseta Kousai",
    category: "Camisetas",
    description: "Camiseta Kousai con logo frontal original y logo trasero personalizable.",
    variants: [
      {
        color: "Blanco",
        price: 29.99,
        image: new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.29.jpeg", import.meta.url).href,
        gallery: [
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.29.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.38.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.53.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.58.25.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.58.54.jpeg", import.meta.url).href,
        ],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Gris",
        price: 29.99,
        image: new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.29.jpeg", import.meta.url).href,
        gallery: [
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.29.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.38.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.53.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.58.25.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.58.54.jpeg", import.meta.url).href,
        ],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Verde",
        price: 29.99,
        image: new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.29.jpeg", import.meta.url).href,
        gallery: [
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.29.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.38.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.53.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.58.25.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.58.54.jpeg", import.meta.url).href,
        ],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Azul Celeste",
        price: 29.99,
        image: new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.29.jpeg", import.meta.url).href,
        gallery: [
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.29.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.38.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.53.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.58.25.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.58.54.jpeg", import.meta.url).href,
        ],
        sizes: sizeOptions,
        isNew: true,
      },
      {
        color: "Teja",
        price: 29.99,
        image: new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.29.jpeg", import.meta.url).href,
        gallery: [
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.29.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.38.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.57.53.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.58.25.jpeg", import.meta.url).href,
          new URL("../imagenes_camisetas/WhatsApp Image 2026-06-01 at 13.58.54.jpeg", import.meta.url).href,
        ],
        sizes: sizeOptions,
        isNew: true,
      },
    ],
  }),
];

export const getProductById = (productId: string) => products.find((product) => product.id === productId);

export const getProductsByCategory = (category: ProductCategory) =>
  products.filter((product) => product.category === category);

export const categoryOrder: ProductCategory[] = ["Hoodies", "Sudaderas", "Camisetas"];

export const categoryCounts: Record<ProductCategory, number> = {
  Sudaderas: getProductsByCategory("Sudaderas").length,
  Hoodies: getProductsByCategory("Hoodies").length,
  Camisetas: getProductsByCategory("Camisetas").length,
};
