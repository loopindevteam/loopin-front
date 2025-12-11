import Filters from "./Filters";
import { useCategorias } from "@/hooks/useCategoria";
import { useSearchStore } from "@/stores/useSearchStore";
import { Rubros } from "@/types/CategoriaProducto";
import { Select } from "./ui/inputs/Select";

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
    const pointsSortOrder = useSearchStore((s) => s.pointsSortOrder);

    // Función para manejar cambio de categoría
    const handleCategoryChange = (value: string | number) => {
        if (value === 0 || value === '0') {
            setSelectedCategory(null);
        } else {
            const categoryId = typeof value === 'number' ? value : Number(value);
            setSelectedCategory(categoryId);
        }
    };

    const formattedRubros = formatRubros(rubros);

    const allCategories = [
        { id: null, icon: "✱", label: "Todas", description: "Todos los productos" },
        ...formattedRubros
    ];

    // Preparar opciones para el Select con iconos en el label
    const selectOptions = allCategories.map((category) => ({
        value: category.id || 0,
        label: `${category.icon} ${category.label}`
    }));

    // Obtener el valor seleccionado para el Select
    const selectedValue = selectedCategoryId || 0;

    if (isLoadingRubros) {
        return (
            <div className="w-full flex flex-col gap-4">
                <div className="w-full">
                    <div className="h-12 bg-gray-200 rounded-lg animate-pulse" />
                </div>
                <Filters />
            </div>
        );
    }

    if (errorRubros) {
        console.error('Error loading rubros:', errorRubros);
        const defaultOptions = [
            { value: 0, label: "✱ Todas" }
        ];

        return (
            <div className="w-full flex flex-col gap-4">
                <Select
                    options={defaultOptions}
                    placeholder="Seleccionar categoría"
                    variant="desktop"
                    value={0}
                    onCustomChange={handleCategoryChange}
                />
                <Filters />
            </div>
        );
    }

    return (
        <div className="w-full flex flex-col gap-4">
            {/* Select para categorías - Mobile y Desktop */}
            <div className="w-full">
                <Select
                    options={selectOptions}
                    placeholder="Seleccionar categoría"
                    variant="desktop"
                    value={selectedValue}
                    onCustomChange={handleCategoryChange}
                />
            </div>

            {/* Label de ordenamiento activo */}
            {pointsSortOrder !== 'none' && (
                <div className="w-full px-3 py-2 rounded-lg" style={{ backgroundColor: 'var(--violet-50)', border: '1px solid var(--violet-100)' }}>
                    <p className="text-sm font-medium" style={{ color: 'var(--violet)' }}>
                        Ordenado por puntos: <span className="font-semibold">
                            {pointsSortOrder === 'asc' ? 'Menor a mayor' : 'Mayor a menor'}
                        </span>
                    </p>
                </div>
            )}

            <Filters />
        </div>
    );
}