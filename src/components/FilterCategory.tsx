import ButtonFilterCategory from "./ui/buttons/buttonFilterCategory";
import Filters from "./Filters";
import { useCategorias } from "@/hooks/useCategoria";
import { useSearchStore } from "@/stores/useSearchStore";
import { Rubros } from "@/types/CategoriaProducto";

const getRubroIcon = (rubroName: string): string => {
    if (!rubroName) return '🏪'
    const name = rubroName.toLowerCase();

    const rubroIconMap: Record<string, string> = {
        'gastronomia': '🍽️',
        'electronica': '📱',
        'servicios': '🛠️',
        'turismo': '✈️',
    };

    return rubroIconMap[name] || '🏪';
};

const formatRubros = (rubros: Rubros[]) => {
    return rubros.map(rubro => ({
        id: rubro.rub_id,
        icon: getRubroIcon(rubro.rub_nom),
        label: rubro.rub_nom,
        description: `Productos de ${rubro?.rub_nom?.toLowerCase() || 'categoría'}`
    }));
};

export default function FilterCategory() {
    const { rubros, isLoadingRubros, errorRubros } = useCategorias();
    const selectedCategoryId = useSearchStore((s) => s.selectedCategoryId);
    const setSelectedCategory = useSearchStore((s) => s.setSelectedCategory);

    // Función para manejar click en categoría/rubro
    const handleCategoryClick = (categoryId: number | null) => {
        // Si ya está seleccionada, deseleccionar (mostrar todas)
        if (selectedCategoryId === categoryId) {
            setSelectedCategory(null);
        } else {
            setSelectedCategory(categoryId);
        }
    };

    if (isLoadingRubros) {
        return (
            <div className="w-full flex flex-col gap-4">
                {/* Skeleton Mobile */}
                <div className="flex items-center justify-between w-full sm:hidden">
                    {[1, 2, 3, 4, 5].map((index) => (
                        <div
                            key={index}
                            className="w-12 h-12 bg-gray-200 rounded-lg animate-pulse"
                        />
                    ))}
                </div>

                {/* Skeleton Desktop */}
                <div className="hidden sm:flex items-center gap-3 w-full flex-wrap p-1">
                    {[1, 2, 3, 4, 5].map((index) => (
                        <div
                            key={index}
                            className="h-10 w-24 bg-gray-200 rounded-full animate-pulse"
                        />
                    ))}
                </div>

                <Filters />
            </div>
        );
    }

    if (errorRubros) {
        console.error('Error loading rubros:', errorRubros);
        const defaultRubros = [
            { id: 1, icon: "🍽️", label: "Todas", description: "Todos los productos" },
        ];

        return (
            <div className="w-full flex flex-col gap-4">
                {/* Error state Mobile */}
                <div className="flex items-center justify-between w-full sm:hidden">
                    {defaultRubros.map((rubro) => (
                        <ButtonFilterCategory
                            key={rubro.id}
                            icon={rubro.icon}
                            variant="mobile"
                        />
                    ))}
                </div>

                {/* Error state Desktop */}
                <div className="hidden sm:flex items-center gap-3 w-full flex-wrap p-1">
                    {defaultRubros.map((rubro) => (
                        <ButtonFilterCategory
                            key={rubro.id}
                            icon={rubro.icon}
                            label={rubro.label}
                            variant="desktop"
                        />
                    ))}
                </div>

                <Filters />
            </div>
        );
    }

    const formattedRubros = formatRubros(rubros);

    const allCategories = [
        { id: null, icon: "✱", label: "Todas", description: "Todos los productos" },
        ...formattedRubros
    ];

    return (
        <div className="w-full flex flex-col gap-4">
            {/* Vista Mobile - Botones cuadrados */}
            <div className="flex items-center gap-3 w-full sm:hidden justify-between">
                {allCategories.slice(0, 5).map((category) => (
                    <ButtonFilterCategory
                        key={category.id || "todas"}
                        icon={category.icon}
                        variant="mobile"
                        isActive={selectedCategoryId === category.id}
                        onClick={() => handleCategoryClick(category.id)}
                    />
                ))}
            </div>

            {/* Vista Desktop - Chips horizontales */}
            <div className="hidden sm:flex items-center gap-3 w-full flex-wrap p-1">
                {allCategories.map((category) => (
                    <ButtonFilterCategory
                        key={category.id || "todas"}
                        icon={category.icon}
                        label={category.label}
                        variant="desktop"
                        isActive={selectedCategoryId === category.id}
                        onClick={() => handleCategoryClick(category.id)}
                    />
                ))}
            </div>

            <Filters />
        </div>
    );
}