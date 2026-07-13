import { Product as ProductType } from "@/types/product";
import { CodigoPromocional } from "@/types/codigos";
import { memo } from "react";
import { ProductPromocional } from "./ProductPromocional";
import { ProductCanje } from "./ProductCanje";

type ProductProps =
    | {
          variant?: "producto";
          product: ProductType;
          puntos: number;
          hasRestaurantSelected?: boolean;
      }
    | {
          variant: "promocional";
          codigoPromocional: CodigoPromocional;
      };

function ProductInner(props: ProductProps) {
    if (props.variant === "promocional") {
        return <ProductPromocional codigoPromocional={props.codigoPromocional} />;
    }

    return (
        <ProductCanje
            product={props.product}
            puntos={props.puntos}
            hasRestaurantSelected={props.hasRestaurantSelected}
        />
    );
}

const Product = memo(ProductInner);
Product.displayName = "Product";

export default Product;
