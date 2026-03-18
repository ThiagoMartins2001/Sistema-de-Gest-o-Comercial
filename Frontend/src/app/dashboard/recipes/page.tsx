'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { recipeService, Receita } from '@/services/recipe.service';
import { productService, Product } from '@/services/product.service';

interface IngredientLine {
    productId: string;
    quantity: number;
    unit: string;
    observation: string;
}

export default function RecipesPage() {
    const { t } = useLanguage();
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [view, setView] = useState<'list' | 'form'>('list');
    const [products, setProducts] = useState<Product[]>([]);
    const [recipes, setRecipes] = useState<Receita[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Form State
    const [editingId, setEditingId] = useState<number | null>(null);
    const [nome, setNome] = useState('');
    const [descricao, setDescricao] = useState('');
    const [quantidadePadrao, setQuantidadePadrao] = useState<number>(0);
    const [precoVenda, setPrecoVenda] = useState<number>(0);
    const [margemLucro, setMargemLucro] = useState<number>(50);
    const [ingredients, setIngredients] = useState<IngredientLine[]>([]);

    // Computed Cost
    const [totalCost, setTotalCost] = useState(0);
    const [suggestedPrice, setSuggestedPrice] = useState(0);

    // Partition State
    const [isPartitioned, setIsPartitioned] = useState(false);
    const [partitionCount, setPartitionCount] = useState(1);
    const [partitionPrice, setPartitionPrice] = useState(0);

    useEffect(() => {
        const init = async () => {
            await Promise.all([loadProducts(), loadRecipes()]);
            setPageLoading(false);
        };
        init();
    }, []);

    const loadProducts = async () => {
        try {
            const data = await productService.list();
            setProducts(data);
        } catch (error) {}
    };

    const loadRecipes = async () => {
        try {
            const data = await recipeService.list();
            setRecipes(data);
        } catch (error) {}
    };

    const calculateBackendCost = async () => {
        if (ingredients.length === 0) {
            setTotalCost(0);
            setSuggestedPrice(0);
            return;
        }

        const payload = {
            ingredientes: ingredients.map(ing => ({
                produtoId: Number(ing.productId),
                quantidade: Number(ing.quantity),
                unidadeMedida: ing.unit
            })),
            margemLucro: margemLucro,
            quantidadePartes: isPartitioned ? partitionCount : 1
        };

        try {
            const result = await recipeService.calculateCost(payload);
            setTotalCost(result.custoTotal);
            if (result.precoSugerido) setSuggestedPrice(result.precoSugerido);
            if (result.precoPorParte) setPartitionPrice(result.precoPorParte);
        } catch (error) {}
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            calculateBackendCost();
        }, 500);
        return () => clearTimeout(timer);
    }, [ingredients, margemLucro, isPartitioned, partitionCount]);

    useEffect(() => {
        if (suggestedPrice > 0 && quantidadePadrao > 0) {
            setPrecoVenda(parseFloat((suggestedPrice / quantidadePadrao).toFixed(2)));
        } else {
            setPrecoVenda(0);
        }
    }, [suggestedPrice, quantidadePadrao]);

    const resetForm = () => {
        setEditingId(null);
        setNome('');
        setDescricao('');
        setQuantidadePadrao(0);
        setPrecoVenda(0);
        setMargemLucro(50);
        setIngredients([]);
        setTotalCost(0);
        setSuggestedPrice(0);
        setIsPartitioned(false);
        setPartitionCount(1);
        setPartitionPrice(0);
    };

    const handleAddIngredient = () => {
        setIngredients([...ingredients, { productId: '', quantity: 0, unit: 'UN', observation: '' }]);
    };

    const handleRemoveIngredient = (index: number) => {
        const newIngredients = [...ingredients];
        newIngredients.splice(index, 1);
        setIngredients(newIngredients);
    };

    const handleIngredientChange = (index: number, field: keyof IngredientLine, value: any) => {
        const newIngredients = [...ingredients];
        newIngredients[index] = { ...newIngredients[index], [field]: value };
        setIngredients(newIngredients);
    };

    const handleEdit = (recipe: Receita) => {
        setEditingId(recipe.id || null);
        setNome(recipe.nome);
        setDescricao(recipe.descricao || '');
        setQuantidadePadrao(recipe.quantidadePadraoProduzida);
        setPrecoVenda(recipe.precoVenda || 0);
        setMargemLucro(recipe.margemLucro || 50);
        setIsPartitioned(recipe.emReparticao || false);
        setPartitionCount(recipe.quantidadePartes || 1);
        setPartitionPrice(recipe.precoPorParte || 0);

        if (recipe.ingredientes) {
            setIngredients(recipe.ingredientes.map(ing => ({
                productId: ing.produto.id!.toString(),
                quantity: ing.quantidadeNecessaria,
                unit: ing.unidadeMedida as string,
                observation: ing.observacoes || ''
            })));
        } else {
            setIngredients([]);
        }
        setView('form');
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Tem certeza que deseja excluir esta receita?')) {
            try {
                await recipeService.delete(id);
                loadRecipes();
                if (editingId === id) resetForm();
            } catch (error) {
                alert('Erro ao excluir receita.');
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const recipePayload = {
                id: editingId || undefined,
                nome,
                descricao,
                quantidadePadraoProduzida: quantidadePadrao,
                precoVenda: suggestedPrice,
                margemLucro: margemLucro,
                emReparticao: isPartitioned,
                quantidadePartes: partitionCount,
                precoPorParte: partitionPrice,
                ingredientes: ingredients.map((ing) => ({
                    produto: { id: parseInt(ing.productId) } as any,
                    quantidadeNecessaria: ing.quantity,
                    unidadeMedida: ing.unit,
                    observacoes: ing.observation,
                })),
            };

            if (editingId) {
                await recipeService.update(editingId, recipePayload);
                alert('Receita atualizada com sucesso!');
            } else {
                await recipeService.create(recipePayload);
                alert('Receita cadastrada com sucesso!');
            }

            resetForm();
            loadRecipes();
            setView('list');
        } catch (error) {
            alert('Erro ao salvar receita.');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (value: number | undefined) => {
        if (value === undefined || value === null) return '0,00';
        return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const filteredRecipes = recipes.filter(r =>
        r.nome.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (pageLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 min-h-screen">
            {/* Header ERP Style */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-border-light">
                <div>
                    <h1 className="text-2xl font-bold text-text-main flex items-center gap-2">
                        <span className="material-symbols-outlined text-amber-500">menu_book</span>
                        {t.dashboard.modules.recipes.title}
                    </h1>
                    <p className="text-text-secondary text-sm">{t.dashboard.modules.recipes.description}</p>
                </div>
                <div className="flex gap-2">
                    {view === 'list' ? (
                        <button 
                            onClick={() => { resetForm(); setView('form'); }}
                            className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
                        >
                            <span className="material-symbols-outlined">add</span>
                            Nova Receita
                        </button>
                    ) : (
                        <button 
                            onClick={() => setView('list')}
                            className="bg-white border border-border-light hover:bg-gray-50 text-text-main px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined">arrow_back</span>
                            Voltar para Lista
                        </button>
                    )}
                </div>
            </div>

            {view === 'list' ? (
                <div className="flex flex-col gap-6">
                    {/* Search */}
                    <div className="bg-white p-4 rounded-xl border border-border-light flex flex-col md:flex-row gap-4 items-center">
                        <div className="relative w-full md:w-96">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-text-secondary">search</span>
                            <input 
                                type="text"
                                placeholder="Pesquisar receitas..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-border-light focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                            />
                        </div>
                    </div>

                    {/* Table View */}
                    <div className="bg-white rounded-2xl border border-border-light overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-border-light">
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Receita</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-center">Qtd. Produzida</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-right">Preço Sugerido</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-right">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-light">
                                    {filteredRecipes.map((recipe) => (
                                        <tr key={recipe.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-text-main">{recipe.nome}</span>
                                                    <span className="text-xs text-text-secondary line-clamp-1">{recipe.descricao}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center font-medium">{recipe.quantidadePadraoProduzida} un.</td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="font-black text-primary">R$ {formatCurrency(recipe.precoVenda)}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button onClick={() => handleEdit(recipe)} className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors">
                                                        <span className="material-symbols-outlined text-xl">edit</span>
                                                    </button>
                                                    <button onClick={() => recipe.id && handleDelete(recipe.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                                        <span className="material-symbols-outlined text-xl">delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredRecipes.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-text-secondary italic">
                                                Nenhuma receita encontrada.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-border-light shadow-lg overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Nome da Receita</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full h-12 px-4 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                    placeholder="Ex: Bolo de Cenoura"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                />
                            </div>

                            <div className="md:col-span-1">
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Qtd. Padrão Produzida</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    className="w-full h-12 px-4 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                    value={quantidadePadrao || ''}
                                    onChange={(e) => setQuantidadePadrao(Number(e.target.value))}
                                />
                            </div>

                            <div className="md:col-span-1">
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Margem de Lucro (%)</label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    className="w-full h-12 px-4 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                    value={margemLucro || ''}
                                    onChange={(e) => setMargemLucro(Number(e.target.value))}
                                />
                            </div>

                            <div className="md:col-span-2 bg-blue-50 p-6 rounded-2xl border border-blue-100 grid grid-cols-2 md:grid-cols-4 gap-6">
                                <div>
                                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Custo Produção</p>
                                    <p className="text-xl font-black text-blue-900">R$ {formatCurrency(totalCost)}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Preço Sugerido</p>
                                    <p className="text-xl font-black text-primary">R$ {formatCurrency(suggestedPrice)}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Lucro Estimado</p>
                                    <p className="text-xl font-black text-green-600">R$ {formatCurrency(suggestedPrice - totalCost)}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Preço Unitário</p>
                                    <p className="text-xl font-black text-blue-900">R$ {quantidadePadrao > 0 ? formatCurrency(suggestedPrice / quantidadePadrao) : '0,00'}</p>
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <div className="flex items-center gap-3 mb-4">
                                    <input
                                        type="checkbox"
                                        id="reparticao"
                                        checked={isPartitioned}
                                        onChange={(e) => setIsPartitioned(e.target.checked)}
                                        className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                                    />
                                    <label htmlFor="reparticao" className="text-sm font-bold text-text-main uppercase tracking-wide">Vender em porções/fatias?</label>
                                </div>
                                {isPartitioned && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-gray-50 rounded-2xl border border-border-light border-dashed">
                                        <div>
                                            <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Cortes/Fatias</label>
                                            <input
                                                type="number"
                                                min="1"
                                                className="w-full h-12 px-4 rounded-xl border border-border-light bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                                value={partitionCount}
                                                onChange={(e) => setPartitionCount(Math.max(1, Number(e.target.value)))}
                                            />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mb-1">Preço por Porção</p>
                                            <p className="text-2xl font-black text-primary">R$ {formatCurrency(partitionPrice)}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Descrição / Modo de Preparo</label>
                                <textarea
                                    className="w-full h-32 px-4 py-3 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none resize-none"
                                    placeholder="Instruções para a equipe de produção..."
                                    value={descricao}
                                    onChange={(e) => setDescricao(e.target.value)}
                                />
                            </div>

                            <div className="md:col-span-2 space-y-4">
                                <div className="flex justify-between items-center border-b border-border-light pb-2">
                                    <h3 className="font-black text-text-main uppercase tracking-widest text-sm">Ingredientes</h3>
                                    <button
                                        type="button"
                                        onClick={handleAddIngredient}
                                        className="text-xs bg-primary text-white px-4 py-2 rounded-lg font-bold hover:bg-primary-hover transition-all flex items-center gap-1"
                                    >
                                        <span className="material-symbols-outlined text-sm">add</span>
                                        Adicionar
                                    </button>
                                </div>
                                <div className="flex flex-col gap-3">
                                    {ingredients.map((ing, index) => (
                                        <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-border-light relative group">
                                            <div className="md:col-span-5">
                                                <select
                                                    required
                                                    className="w-full h-11 px-3 rounded-xl border border-border-light bg-gray-50 focus:bg-white outline-none text-sm font-medium"
                                                    value={ing.productId}
                                                    onChange={(e) => handleIngredientChange(index, 'productId', e.target.value)}
                                                >
                                                    <option value="">Produto...</option>
                                                    {products.map(p => (
                                                        <option key={p.id} value={p.id}>{p.nome} ({p.unidadeMedida})</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="md:col-span-2">
                                                <input
                                                    type="number"
                                                    required
                                                    step="0.001"
                                                    placeholder="Qtd"
                                                    className="w-full h-11 px-3 rounded-xl border border-border-light bg-gray-50 focus:bg-white outline-none text-sm font-medium text-center"
                                                    value={ing.quantity || ''}
                                                    onChange={(e) => handleIngredientChange(index, 'quantity', e.target.value)}
                                                />
                                            </div>
                                            <div className="md:col-span-2">
                                                <select
                                                    required
                                                    className="w-full h-11 px-3 rounded-xl border border-border-light bg-gray-50 focus:bg-white outline-none text-sm font-medium"
                                                    value={ing.unit}
                                                    onChange={(e) => handleIngredientChange(index, 'unit', e.target.value)}
                                                >
                                                    <option value="UN">UN</option>
                                                    <option value="KG">KG</option>
                                                    <option value="G">G</option>
                                                    <option value="L">L</option>
                                                    <option value="ML">ML</option>
                                                </select>
                                            </div>
                                            <div className="md:col-span-2">
                                                <input
                                                    type="text"
                                                    placeholder="Obs."
                                                    className="w-full h-11 px-3 rounded-xl border border-border-light bg-gray-50 focus:bg-white outline-none text-sm"
                                                    value={ing.observation}
                                                    onChange={(e) => handleIngredientChange(index, 'observation', e.target.value)}
                                                />
                                            </div>
                                            <div className="md:col-span-1 flex items-center justify-center">
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveIngredient(index)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                                >
                                                    <span className="material-symbols-outlined">delete</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-8 border-t border-border-light">
                            <button
                                type="button"
                                onClick={() => setView('list')}
                                className="px-10 py-3.5 rounded-xl font-bold text-text-secondary hover:bg-gray-100 transition-all font-display uppercase tracking-widest text-xs"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-primary hover:bg-primary-hover text-white px-12 py-3.5 rounded-xl font-bold transition-all shadow-xl shadow-primary/20 flex items-center gap-2 disabled:opacity-50 font-display uppercase tracking-widest text-xs"
                            >
                                {loading ? <span className="material-symbols-outlined animate-spin">progress_activity</span> : <span className="material-symbols-outlined">save</span>}
                                {editingId ? 'Atualizar Receita' : 'Cadastrar Receita'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
