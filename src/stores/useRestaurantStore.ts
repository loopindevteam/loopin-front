import { create } from "zustand";
import { Sucursal } from "@/types/sucursal";

export type RestaurantSelection = {
    suc_id: number;
    neg_id: number;
    suc_nom?: string;
    /** Product to highlight after join (home Sumarme). */
    pro_id?: number;
};

interface RestaurantState {
    restaurants: Sucursal[];
    idRestaurant: number;
    loading: boolean;
    error: string | null;
    setIdRestaurant: (id: number) => void;

    idRestaurantSelected: RestaurantSelection | undefined;
    setIdRestaurantSelected: (
        suc_id: number,
        neg_id: number,
        suc_nom?: string,
        pro_id?: number
    ) => void;
    clearIdRestaurantSelected: () => void;
}

export const useRestaurantStore = create<RestaurantState>((set, _get) => ({
    restaurants: [],
    idRestaurant: 0,
    loading: false,
    error: null,
    idRestaurantSelected: undefined,

    setIdRestaurant: (id: number) => {
        set({ idRestaurant: id });
    },

    setIdRestaurantSelected: (
        suc_id: number,
        neg_id: number,
        suc_nom?: string,
        pro_id?: number
    ) => {
        set({
            idRestaurantSelected: {
                suc_id,
                neg_id,
                ...(suc_nom ? { suc_nom } : {}),
                ...(pro_id != null ? { pro_id } : {}),
            },
        });
    },

    clearIdRestaurantSelected: () => {
        set({ idRestaurantSelected: undefined });
    },
}));
