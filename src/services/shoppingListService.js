const STORAGE_KEY = "comparai:lista";

const INITIAL_ITEMS = [
    { id: "1", name: "Banana prata", unit: "1 kg", quantity: 2, unitPrice: 3.49, checked: true, market: "Supermercado A" },
    { id: "2", name: "Tomate italiano", unit: "1 kg", quantity: 1, unitPrice: 7.49, checked: false, market: "Supermercado B" },
    { id: "3", name: "Alface crespa", unit: "unidade", quantity: 2, unitPrice: 2.50, checked: false, market: "Supermercado C" },
    { id: "4", name: "Arroz branco tipo 1", unit: "5 kg", quantity: 1, unitPrice: 24.90, checked: true, market: "Supermercado D" },
    { id: "5", name: "Feijão carioca", unit: "1 kg", quantity: 2, unitPrice: 7.99, checked: false, market: "Supermercado E" },
    { id: "6", name: "Café torrado", unit: "500 g", quantity: 1, unitPrice: 18.90, checked: false, market: "Supermercado F" },
    { id: "7", name: "Azeite extra virgem", unit: "500 ml", quantity: 1, unitPrice: 32.90, checked: false, market: "Supermercado G" },
    { id: "8", name: "Leite integral", unit: "1 L", quantity: 6, unitPrice: 4.90, checked: true, market: "Supermercado H" },
    { id: "9", name: "Pão de forma integral", unit: "500 g", quantity: 2, unitPrice: 8.49, checked: false, market: "Supermercado I" },
];

function normalizeItem(item) {
    return {
        ...item,
        name: item.name?.trim() || "Produto sem nome",
        unit: typeof item.unit === "string" && item.unit.trim() !== "" ? item.unit.trim() : "un",
        quantity: Number.isFinite(Number(item.quantity)) && Number(item.quantity) > 0 ? Number(item.quantity) : 1,
        unitPrice: Number.isFinite(Number(item.unitPrice)) && Number(item.unitPrice) >= 0 ? Number(item.unitPrice) : 0,
        checked: Boolean(item.checked),
    };
}

export function loadShoppingList() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);

        if (raw === null) {
            return INITIAL_ITEMS;
        }

        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.map(normalizeItem) : [];
    } catch (error) {
        console.error("Erro ao ler a lista de compras do localStorage:", error);
        return [];
    }
}

export function saveShoppingList(shoppingList) {
    try {
        const normalized = Array.isArray(shoppingList) ? shoppingList.map(normalizeItem) : [];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch (error) {
        console.error("Erro ao salvar a lista de compras no localStorage:", error);
    }
}

export async function fetchListEstimates(items) {
    const totalEstimated = items.reduce(
        (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
        0
    );

    const remainingTotal = items
        .filter((item) => !item.checked)
        .reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0);

    return {
        totalEstimated,
        remainingTotal,
        bestMarket: totalEstimated > 0
            ? {
                name: "Supermercado A",
                distanceKm: 2.5,
                estimatedSavings: 18.75,
            }
            : null,
    };
}