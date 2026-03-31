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
            <div className="flex w-full flex-col gap-2.5">
                <div className="w-full">
                    <div className="h-9 animate-pulse rounded-lg bg-gray-200" />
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
            <div className="flex w-full flex-col gap-2.5">
                <Select
                    options={defaultOptions}
                    placeholder="Seleccionar categoría"
                    variant="desktop"
                    compact
                    value={0}
                    onCustomChange={handleCategoryChange}
                />
                <Filters />
            </div>
        );
    }

    return (
        <div className="flex w-full flex-col gap-2.5">
            {/* Select para categorías - Mobile y Desktop */}
            <div className="w-full">
                <Select
                    options={selectOptions}
                    placeholder="Seleccionar categoría"
                    variant="desktop"
                    compact
                    value={selectedValue}
                    onCustomChange={handleCategoryChange}
                />
            </div>

            {/* Label de ordenamiento activo */}
            {pointsSortOrder !== 'none' && (
                <div className="w-full rounded-md px-2 py-1" style={{ backgroundColor: 'var(--violet-50)', border: '1px solid var(--violet-100)' }}>
                    <p className="text-[11px] font-medium leading-snug sm:text-xs" style={{ color: 'var(--violet)' }}>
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