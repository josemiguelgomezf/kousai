import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ProductCardProps {
  id?: string;
  name: string;
  price: number | null;
  image: string;
  category: string;
  isNew?: boolean;
}

const ProductCard = ({ id, name, price, image, category, isNew }: ProductCardProps) => {
  const navigate = useNavigate();
  const [hasImage, setHasImage] = useState(Boolean(image));

  useEffect(() => {
    setHasImage(Boolean(image));
  }, [image]);

  const handleOpenProduct = () => {
    if (!id) return;
    navigate(`/producto/${id}`);
  };

  return (
    <div
      className="group cursor-pointer"
      onClick={handleOpenProduct}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleOpenProduct();
        }
      }}
    >
      <div className="relative overflow-hidden rounded-lg bg-card aspect-square mb-4">
        {hasImage ? (
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
            onError={() => setHasImage(false)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-muted text-muted-foreground gap-2">
            <ImageOff size={40} className="opacity-40" />
            <span className="font-body text-xs">Imagen aun no disponible</span>
          </div>
        )}

        {price !== null && (
          <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors duration-300" />
        )}
      </div>

      <p className="text-xs text-muted-foreground font-body uppercase tracking-wider mb-1">{category}</p>
      <h3 className="font-body font-medium text-foreground mb-1">{name}</h3>
      {price !== null ? (
        <p className="font-body font-bold text-primary">{price.toFixed(2)} EUR</p>
      ) : (
        <p className="font-body text-sm text-muted-foreground italic">Precio proximamente</p>
      )}
    </div>
  );
};

export default ProductCard;
