import hoodie from "@/assets/product-hoodie.jpg";
import jacket from "@/assets/product-jacket.jpg";
import shirt from "@/assets/product-shirt.jpg";
import accessories from "@/assets/product-accessories.jpg";

const map: Record<string, string> = {
  "/src/assets/product-hoodie.jpg": hoodie,
  "/src/assets/product-jacket.jpg": jacket,
  "/src/assets/product-shirt.jpg": shirt,
  "/src/assets/product-accessories.jpg": accessories,
};

export const resolveImage = (src: string | undefined) => {
  if (!src) return hoodie;
  return map[src] ?? src;
};
