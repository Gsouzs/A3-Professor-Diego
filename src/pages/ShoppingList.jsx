import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loadShoppingList, saveShoppingList, fetchListEstimates } from "../services/shoppingListService";

import "./ShoppingList.css";

import trashIcon from "../assets/icons/trash.svg";
import checkIcon from "../assets/icons/check.svg";

import { formatBRL } from "../utils/formatters";

function ShoppingList() {
    const [items, setItems] = useState(() => loadShoppingList());


    const [newItemName, setNewItemName] = useState("");
    const [estimates, setEstimates] = useState({ totalEstimated: 0, remainingTotal: 0, bestMarket: null });

    const navigate = useNavigate();

    useEffect(() => {
        saveShoppingList(items);

        let active = true;

        fetchListEstimates(items).then((estimates) => {
            if (active) {
                setEstimates(estimates);
            }
        });

        return () => {
            active = false;
        };
    }, [items]);


    const totalItems = items.length;
    const checkedCount = items.filter((item) => item.checked).length;
    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const progressPercentage = Math.round(totalItems > 0 ? (checkedCount / totalItems) * 100 : 0);

    const handleAddItem = (e) => {
        e.preventDefault();
        if (newItemName.trim() === "") return;
        const newItem = {
            id: Date.now(),
            name: newItemName.trim(),
            quantity: 1,
            checked: false,
            unit: "un", // temp
            unitPrice: 9.99, // temp
        };
        setItems((prevItems) => [
            newItem,
            ...prevItems,
        ]);

        setNewItemName("");
    }

    const handleToggleItem = (id) => {
        setItems((prevItems) =>
            prevItems.map((item) =>
                item.id === id ? { ...item, checked: !item.checked } : item
            )
        );
    }

    const handleChangeQuantity = (id, delta) => {
        setItems((prevItems) => 
            prevItems.map((item) =>
                item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
        ))
    }

    const handleRemoveItem = (id) => {
        setItems((prevItems) => prevItems.filter((item) => item.id !== id));
    }

    const clearList = () => {
        setItems([]);
    }

    return (
        <div className="shopping-list-page">
            <div className="shopping-list-layout container">
                <section className="shopping-list-main">

                    <div className="list-header-row">
                        <div>
                            <h1 className="list-title">Lista de Compras</h1>
                            <p className="list-subtitle">{totalItems} {totalItems === 1 ? "item" : "itens"} · {checkedCount} {checkedCount === 1 ? "comprado" : "comprados"}<span className="desktop-inline"> · Atualizada hoje</span></p>
                        </div>
                        

                        <button type="button" className="list-clear-btn" onClick={clearList} disabled={items.length === 0}>
                            <img src={trashIcon} alt="" className="list-clear-icon" /> <span className="mobile-label">Limpar</span><span className="desktop-label">Limpar lista</span>
                        </button>
                    </div>

                    <div className="list-progress-track">

                        <div className="list-progress-fill" style={{ width: `${progressPercentage}%` }}></div>

                    </div>

                    <form className="list-add-bar" onSubmit={handleAddItem}>

                        <span className="list-add-plus">+</span>
                        <input type="text" className="list-add-input" placeholder="Adicionar item à lista" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} />
                        <button type="submit" className="list-add-submit">Adicionar</button>

                    </form>

                    <div className="list-items-card">
                        {items.length === 0 ? (
                            <div className="list-empty-state">
                                <p>Sua lista de compras está vazia.</p>
                                <span>Digite um produto acima para começar.</span>
                            </div>
                            ) : (
                                items.map((item) => (
                                    <div key={item.id} className={`list-item-row ${item.checked ? "is-checked" : ""}`}>

                                        <button type="button" className={`item-check-circle ${item.checked ? "checked" : ""}`} onClick={() => handleToggleItem(item.id)}>{item.checked? <img src={checkIcon} alt="" /> : null}</button>
                                        <div className="item-letter-badge">{item.name.charAt(0).toUpperCase()}</div>
                                        <div className="item-info">
                                            <span className="item-name">{item.name}</span>
                                            <span className="item-info-bottom">
                                                <span className="item-unit">{item.unit}</span> • <span className="item-market">{item.market}</span>
                                            </span>
                                        </div>
                                        <div className="item-right-controls">
                                            <div className="item-qty-stepper">
                                                <button type="button" className="qty-btn" onClick={() => handleChangeQuantity(item.id, -1)}>-</button>
                                                <span className="qty-value">{item.quantity}</span>
                                                <button type="button" className="qty-btn plus" onClick={() => handleChangeQuantity(item.id, 1)}>+</button>
                                            </div>
                                            <span className="item-price">{formatBRL(item.unitPrice * item.quantity)}</span>
                                            <button type="button" className="item-delete-btn" onClick={() => handleRemoveItem(item.id)}><img src={trashIcon} alt="" className="list-clear-icon" /></button>
                                        </div>

                                    </div>
                                )
                            ))
                        }
                    </div>    
                </section>

                <aside className="shopping-list-sidebar">

                        <div className="summary-card">
                            <h2 className="summary-title">Resumo</h2>
                            <div className="summary-metrics">
                                <div className="summary-metric-row">
                                    <span>Itens na lista</span><strong>{totalItems} ({totalUnits} {totalUnits === 1 ? "unidade" : "unidades"})</strong>
                                </div>
                                <div className="summary-metric-row">
                                    <span>Itens comprados</span><strong>{checkedCount} {checkedCount === 1 ? "item" : "itens"}</strong>
                                </div>
                                <div className="summary-metric-row">
                                    <span>Falta comprar</span><strong>{formatBRL(estimates.remainingTotal)}</strong>
                                </div>
                            </div>
                            <div className="summary-total-row">
                                <span>Total estimado</span><strong>{formatBRL(estimates.totalEstimated)}</strong>
                            </div>
                            {estimates.bestMarket && items.length > 0 && (
                                <div className="best-market-callout">
                                    <span className="best-market-eyebrow">Mais barato perto de você</span>
                                    <strong className="best-market-name">{estimates.bestMarket.name} · {estimates.bestMarket.distanceKm.toFixed(1).replace(".", ",")} km</strong>
                                    <span className="best-market-savings">Economia de <strong>{formatBRL(estimates.bestMarket.estimatedSavings)}</strong> nesta lista</span>
                                </div>)}
                            <button type="button" className="summary-compare-btn" onClick={() => navigate("/comparar")}>Comparar preços</button>
                            <Link className="summary-map-link" to="/mercados">Ver mercados no mapa</Link>
                        </div>

                            <div className="summary-tip-card">
                                <span className="tip-check-icon"><img src={checkIcon} alt="" /></span>
                                <div><strong>Toque no círculo ao pegar o item</strong><p>Ele fica riscado na lista.</p></div>
                            </div>  

                </aside>
            </div>

            <div className="mobile-sticky-footer">
                <div className="mobile-total-box"><span>Total estimado</span><strong>{formatBRL(estimates.totalEstimated)}</strong></div>
                <button type="button" className="mobile-compare-btn" onClick={() => navigate("/comparar")}>Comparar preços</button>
            </div>

        </div>
    )
}

export default ShoppingList;