"use client";

import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ProductoFormData, CreateProductResponse } from '../types/product';
import { logger } from '@/utils/logger';
import {
    createProductoAction,
    deleteProductoAction,
    updateProductoDataAction,
    updateProductoPhotoAction,
} from '@/actions/encargado/productos';
import { unwrapActionResult } from '@/types/api/action-result';
import { invalidateSidebarCounts } from '@/hooks/business/useSidebarCounts';

export interface ProductoUpdateData {
    data: ProductoFormData;
    foto?: File;
}

export interface UseProductoMutationsConfig {
    /** Solo `mode === 'sucursal'` puede mutar productos — se preserva el guard del hook original. */
    mode?: 'general' | 'sucursal' | 'by_sucursal_id';
}

export interface UseProductoMutationsReturn {
    createProducto: (data: FormData) => Promise<CreateProductResponse>;
    updateProducto: (id: number, data: ProductoUpdateData) => Promise<void>;
    deleteProducto: (id: number) => Promise<void>;
    isCreating: boolean;
    isUpdating: boolean;
    isDeleting: boolean;
}

/** Mutations CRUD de productos (crear/actualizar/eliminar) — solo válidas en `mode: 'sucursal'`. */
export const useProductoMutations = ({
    mode = 'sucursal',
}: UseProductoMutationsConfig = {}): UseProductoMutationsReturn => {
    const queryClient = useQueryClient();

    const createMutation = useMutation({
        mutationFn: async (data: FormData) => {
            if (mode !== 'sucursal') {
                throw new Error('La creación de productos solo está disponible para encargados de sucursal');
            }
            return unwrapActionResult(await createProductoAction(data));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['productos'] });
            void invalidateSidebarCounts(queryClient);
        },
        onError: (error) => {
            logger.error('❌ Error creando producto:', error);
        }
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, updateData }: { id: number; updateData: ProductoUpdateData }) => {
            if (mode !== 'sucursal') {
                throw new Error('La actualización de productos solo está disponible para encargados de sucursal');
            }

            if (updateData.foto) {
                const formData = new FormData();
                formData.append('file', updateData.foto);
                unwrapActionResult(await updateProductoPhotoAction(id, formData));
            }

            return unwrapActionResult(
                await updateProductoDataAction(id, updateData.data)
            );
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['productos'] });
            void invalidateSidebarCounts(queryClient);
            logger.log('✅ Producto actualizado exitosamente');
        },
        onError: (error) => {
            logger.error('❌ Error actualizando producto:', error);
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            if (mode !== 'sucursal') {
                throw new Error('La eliminación de productos solo está disponible para encargados de sucursal');
            }
            return unwrapActionResult(await deleteProductoAction(id));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['productos'] });
            void invalidateSidebarCounts(queryClient);
        },
        onError: (error) => {
            logger.error('❌ Error eliminando producto:', error);
        }
    });

    const createProducto = useCallback(async (data: FormData) => {
        return await createMutation.mutateAsync(data);
    }, [createMutation]);

    const updateProducto = useCallback(async (id: number, updateData: ProductoUpdateData) => {
        await updateMutation.mutateAsync({ id, updateData });
    }, [updateMutation]);

    const deleteProducto = useCallback(async (id: number) => {
        await deleteMutation.mutateAsync(id);
    }, [deleteMutation]);

    return {
        createProducto,
        updateProducto,
        deleteProducto,
        isCreating: createMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
    };
};
