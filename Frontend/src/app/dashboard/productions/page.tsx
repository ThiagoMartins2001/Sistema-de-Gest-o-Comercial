'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { productionService, Producao } from '@/services/production.service';
import { recipeService, Receita } from '@/services/recipe.service';

export default function ProductionsPage() {
    const { t } = useLanguage();
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [view, setView] = useState<'list' | 'form'>('list');
    const [recipes, setRecipes] = useState<Receita[]>([]);
    const [productions, setProductions] = useState<Producao[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Form State
    const [selectedRecipeId, setSelectedRecipeId] = useState('');
    const [quantidadeLotes, setQuantidadeLotes] = useState<number>(1);
    const [dataProducao, setDataProducao] = useState('');
    const [observacao, setObservacao] = useState('');

    useEffect(() => {
        const init = async () => {
            await Promise.all([loadRecipes(), loadProductions()]);
            setPageLoading(false);
        };
        init();
    }, []);

    const loadRecipes = async () => {
        try {
            const data = await recipeService.list();
            setRecipes(data);
        } catch (error) {}
    };

    const loadProductions = async () => {
        try {
            const data = await productionService.list();
            setProductions(data);
        } catch (error) {}
    };

    const resetForm = () => {
        setSelectedRecipeId('');
        setQuantidadeLotes(1);
        setObservacao('');
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        setDataProducao(now.toISOString().slice(0, 16));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const selectedRecipe = recipes.find(r => r.id === Number(selectedRecipeId));
        const totalProduzido = selectedRecipe ? (selectedRecipe.quantidadePadraoProduzida * quantidadeLotes) : 0;

        try {
            await productionService.create({
                receita: { id: Number(selectedRecipeId) } as Receita,
                quantidadeLotes: quantidadeLotes,
                dataProducao: new Date(dataProducao).toISOString().slice(0, 19),
                quantidadeProduzida: totalProduzido,
                observacoes: observacao,
                estoqueDescontado: false,
                resultados: []
            });
            alert('Produção registrada e estoque atualizado!');
            resetForm();
            loadProductions();
            setView('list');
        } catch (error) {
            alert('Erro ao registrar produção.');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (value: number | undefined) => {
        if (value === undefined || value === null) return '0,00';
        return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleString('pt-BR');
    };

    const filteredProductions = productions.filter(p => 
        p.receita?.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.observacoes?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const selectedRecipe = recipes.find(r => r.id === Number(selectedRecipeId));
    const expectedYield = selectedRecipe ? (selectedRecipe.quantidadePadraoProduzida * quantidadeLotes) : 0;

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
                        <span className="material-symbols-outlined text-emerald-500">factory</span>
                        {t.dashboard.modules.production.title}
                    </h1>
                    <p className="text-text-secondary text-sm">{t.dashboard.modules.production.description}</p>
                </div>
                <div className="flex gap-2">
                    {view === 'list' ? (
                        <button 
                            onClick={() => { resetForm(); setView('form'); }}
                            className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
                        >
                            <span className="material-symbols-outlined">add</span>
                            Iniciar Produção
                        </button>
                    ) : (
                        <button 
                            onClick={() => setView('list')}
                            className="bg-white border border-border-light hover:bg-gray-50 text-text-main px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined">arrow_back</span>
                            Voltar para Histórico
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
                                placeholder="Pesquisar histórico..."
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
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Data</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Receita</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-center">Lotes</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-center">Qtd. Produzida</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-right">Custo Total</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-right">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-light">
                                    {filteredProductions.map((prod) => (
                                        <tr key={prod.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 text-sm font-medium text-text-main">{formatDate(prod.dataProducao)}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-text-main">{prod.receita?.nome}</span>
                                                    <span className="text-xs text-text-secondary">{prod.observacoes || 'Nenhuma observação'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center font-medium">{prod.quantidadeLotes}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-bold border border-emerald-100 italic">
                                                    {prod.quantidadeProduzida} un.
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right font-black text-text-main">
                                                R$ {formatCurrency(prod.custoTotal)}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="p-2 text-text-secondary hover:bg-gray-100 rounded-lg transition-colors">
                                                    <span className="material-symbols-outlined">receipt_long</span>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredProductions.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center text-text-secondary italic">
                                                Nenhuma produção registrada ainda.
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
                            <div className="md:col-span-1">
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Receita Utilizada</label>
                                <select
                                    required
                                    className="w-full h-12 px-4 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                    value={selectedRecipeId}
                                    onChange={(e) => setSelectedRecipeId(e.target.value)}
                                >
                                    <option value="">Selecione...</option>
                                    {recipes.map(r => (
                                        <option key={r.id} value={r.id}>{r.nome}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="md:col-span-1">
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Qtd. Lotes (Entrada)</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    className="w-full h-12 px-4 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                    value={quantidadeLotes}
                                    onChange={(e) => setQuantidadeLotes(Number(e.target.value))}
                                />
                            </div>

                            {selectedRecipe && (
                                <div className="md:col-span-2 bg-emerald-50 p-6 rounded-2xl border border-emerald-100 flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Resultado Esperado</p>
                                        <p className="text-3xl font-black text-emerald-900">{expectedYield} unidades</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Base por Lote</p>
                                        <p className="text-lg font-bold text-emerald-800">{selectedRecipe.quantidadePadraoProduzida} un.</p>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Data da Produção</label>
                                <input
                                    type="datetime-local"
                                    required
                                    className="w-full h-12 px-4 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                    value={dataProducao}
                                    onChange={(e) => setDataProducao(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Observações</label>
                                <input
                                    type="text"
                                    placeholder="Opcional..."
                                    className="w-full h-12 px-4 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                    value={observacao}
                                    onChange={(e) => setObservacao(e.target.value)}
                                />
                            </div>

                            <div className="md:col-span-2 bg-amber-50 p-4 rounded-xl flex gap-3 items-start border border-amber-200">
                                <span className="material-symbols-outlined text-amber-600">info</span>
                                <p className="text-xs text-amber-800 font-medium leading-relaxed">
                                    Ao confirmar, o sistema irá descontar automaticamente os ingredientes proporcionais do estoque baseando-se na ficha técnica da receita.
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t border-border-light">
                            <button
                                type="button"
                                onClick={() => setView('list')}
                                className="px-8 py-3 rounded-xl font-bold text-text-secondary hover:bg-gray-100 transition-all font-display uppercase tracking-widest text-xs"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-primary hover:bg-primary-hover text-white px-10 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50 font-display uppercase tracking-widest text-xs"
                            >
                                {loading ? <span className="material-symbols-outlined animate-spin">progress_activity</span> : <span className="material-symbols-outlined">check_circle</span>}
                                Confirmar Registro
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
