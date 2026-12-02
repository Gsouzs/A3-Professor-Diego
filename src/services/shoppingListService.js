const STORAGE_KEY = "shoppingList";

const INITIAL_ITEMS = [
    { id: "1", name: "Banana prata", unit: "1 kg", quantity: 2, unitPrice: 3.49, checked: true },
    { id: "2", name: "Tomate italiano", unit: "1 kg", quantity: 1, unitPrice: 7.49, checked: false },
    { id: "3", name: "Alface crespa", unit: "unidade", quantity: 2, unitPrice: 2.50, checked: false },
    { id: "4", name: "Arroz branco tipo 1", unit: "5 kg", quantity: 1, unitPrice: 24.90, checked: true },
    { id: "5", name: "Feijão carioca", unit: "1 kg", quantity: 2, unitPrice: 7.99, checked: false },
    { id: "6", name: "Café torrado", unit: "500 g", quantity: 1, unitPrice: 18.90, checked: false },
    { id: "7", name: "Azeite extra virgem", unit: "500 ml", quantity: 1, unitPrice: 32.90, checked: false },
    { id: "8", name: "Leite integral", unit: "1 L", quantity: 6, unitPrice: 4.90, checked: true },
    { id: "9", name: "Pão de forma integral", unit: "500 g", quantity: 2, unitPrice: 8.49, checked: false },
] // PROVISORIO POR ENQUANTO

export function loadShoppingList() {
    try {
        const shoppingList = localStorage.getItem(STORAGE_KEY);
        if (shoppingList) {
            return JSON.parse(shoppingList);
        }
    } catch (error) {
        console.error("Erro ao ler a lista de compras do localStorage:", error);
    }
    return INITIAL_ITEMS;
}

export function saveShoppingList(shoppingList) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(shoppingList));
    } catch (error) {
        console.error("Erro ao salvar a lista de compras no localStorage:", error);
    }
}

export async function fetchListEstimates(items) {
    const totalEstimated = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

    const remainingTotal = items.filter((item) => !item.checked).reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);


    return {
        totalEstimated,
        remainingTotal,
        bestMarket: {
            name: "Supermercado A",
            distanceKm: 2.5,
            estimatedSavings: totalEstimated > 0 ? 18.75 : 0,
        }
    }

};

    