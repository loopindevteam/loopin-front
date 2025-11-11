import { create } from "zustand";
import { Sucursal } from "@/types/sucursal"; 

interface SucState {
    suc: Sucursal | null;
    id_suc: number;
    loading: boolean;
    error: string | null;
    setIdSuc: (id: number) => void;

    setSucEncargado: (suc: Sucursal) => void;
    clearSucEncargado: () => void;
}

export const useSucEncargadoStore = create<SucState>((set) => ({
    suc: null,
    id_suc: 0,
    loading: false,
    error: null,

    setIdSuc: (id: number) => {
        set({ id_suc: id });
    },

    setSucEncargado: (suc: Sucursal) => {
        set({ suc });
    },
    
    clearSucEncargado: () => {
        set({ suc: null });
    },
}));