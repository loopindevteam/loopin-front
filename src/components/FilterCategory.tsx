import Filters from "./Filters";
import { Select } from "./ui/inputs/Select";
import { TableFilterField } from "./table/TableFilterField";
import { TOOLBAR_CONTROL_SELECT_CLASS } from "./table/tableToolbarConstants";
import { logger } from "@/utils/logger";
import { useFilterCategory } from "@/hooks/useFilterCategory";

const FILTER_TOOLBAR_ROW =
    "flex w-full flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3";

function CategorySelect({
    options,
    value,
    onChange,
}: {
    options: { value: number; label: string }[];
    value: number;
    onChange: (value: number | string) => void;
}) {
    return (
        <TableFilterField>
            <Select
                options={options}
                placeholder="Seleccionar categoría"
                variant="desktop"
                compact
                value={value}
                className={TOOLBAR_CONTROL_SELECT_CLASS}
                aria-label="Categoría"
                onCustomChange={onChange}
            />
        </TableFilterField>
    );
}

export default function FilterCategory() {
    const {
        isLoadingRubros,
        errorRubros,
        pointsSortOrder,
        selectedValue,
        selectOptions,
        defaultOptions,
        handleCategoryChange,
    } = useFilterCategory();

    const sortBanner =
        pointsSortOrder !== "none" ? (
            <div
                className="w-full rounded-md px-2 py-1"
                style={{
                    backgroundColor: "var(--violet-50)",
                    border: "1px solid var(--violet-100)",
                }}
            >
                <p
                    className="text-[11px] font-medium leading-snug sm:text-xs"
                    style={{ color: "var(--violet)" }}
                >
                    Ordenado por puntos:{" "}
                    <span className="font-semibold">
                        {pointsSortOrder === "asc"
                            ? "Menor a mayor"
                            : "Mayor a menor"}
                    </span>
                </p>
            </div>
        ) : null;

    if (isLoadingRubros) {
        return (
            <div className="flex w-full flex-col gap-2.5">
                <div className={FILTER_TOOLBAR_ROW}>
                    <TableFilterField>
                        <div className="h-9 animate-pulse rounded-lg bg-gray-200" />
                    </TableFilterField>
                    <div className="min-w-0 flex-1">
                        <Filters />
                    </div>
                </div>
            </div>
        );
    }

    if (errorRubros) {
        logger.error("Error loading rubros", errorRubros, { category: "api" });
        return (
            <div className="flex w-full flex-col gap-2.5">
                <div className={FILTER_TOOLBAR_ROW}>
                    <CategorySelect
                        options={defaultOptions}
                        value={0}
                        onChange={handleCategoryChange}
                    />
                    <div className="min-w-0 flex-1">
                        <Filters />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex w-full flex-col gap-2.5">
            <div className={FILTER_TOOLBAR_ROW}>
                <CategorySelect
                    options={selectOptions}
                    value={selectedValue}
                    onChange={handleCategoryChange}
                />
                <div className="min-w-0 flex-1">
                    <Filters />
                </div>
            </div>

            {sortBanner}
        </div>
    );
}
