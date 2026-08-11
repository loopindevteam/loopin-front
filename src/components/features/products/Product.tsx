import { Product as ProductType } from "@/types/product";
import { CodigoPromocional } from "@/types/codigos";
import { memo } from "react";
import PromoCuponCard from "./PromoCuponCard";
import { ProductCanje } from "./ProductCanje";

type ProductProps =
    | {
          variant?: "producto";
          product: ProductType;
          puntos: number;
          hasRestaurantSelected?: boolean;
          showCommerceBadge?: boolean;
      }
    | {
          variant: "promocional";
          codigoPromocional: CodigoPromocional;
      };

function ProductInner(props: ProductProps) {
    if (props.variant === "promocional") {
        return <PromoCuponCard codigoPromocional={props.codigoPromocional} />;
    }

    return (
        <ProductCanje
            product={props.product}
            puntos={props.puntos}
            hasRestaurantSelected={props.hasRestaurantSelected}
            showCommerceBadge={props.showCommerceBadge}
        />
    );
}

const Product = memo(ProductInner);
Product.displayName = "Product";

export default Product;
