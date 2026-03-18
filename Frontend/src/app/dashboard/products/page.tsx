'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { productService, Product } from '@/services/product.service';
import Link from 'next/link';

interface ProductFormState {
    id?: number;
    nome: string;
    unidadeMedida: string;
    quantidadeInicial: string | number;
    quantidadeAtual: string | number;
    precoCompra: number;
    pesoPorUnidade: string | number;
    numeroEmbalagens: string | number;
}

export default function ProductsPage() {
    const { t } = useLanguage();
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [view, setView] = useState<'list' | 'form'>('list');
    const [productList, setProductList] = useState<Product[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState<ProductFormState>({
        nome: '',
        unidadeMedida: 'UN',
        quantidadeInicial: 0,
        quantidadeAtual: 0,
        precoCompra: 0,
        pesoPorUnidade: 0,
        numeroEmbalagens: 0
    });

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const data = await productService.list();
            setProductList(data);
        } catch (error) {
            // Error handled
        } finally {
            setPageLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            nome: '',
            unidadeMedida: 'UN',
            quantidadeInicial: 0,
            quantidadeAtual: 0,
            precoCompra: 0,
            pesoPorUnidade: 0,
            numeroEmbalagens: 0
        });
    };

    const handleEdit = (product: Product) => {
        let numEmbalagens: string | number = 0;
        let pesoUnit: string | number = 0;

        if (product.pesoPorUnidade && product.pesoPorUnidade > 0) {
            pesoUnit = product.pesoPorUnidade;
            if (product.quantidadeAtual) {
                numEmbalagens = product.quantidadeAtual / product.pesoPorUnidade;
            }
        }

        setFormData({
            ...product,
            quantidadeInicial: product.quantidadeInicial || 0,
            quantidadeAtual: product.quantidadeAtual || 0,
            precoCompra: product.precoCompra || 0,
            pesoPorUnidade: pesoUnit,
            numeroEmbalagens: numEmbalagens
        });
        setView('form');
    };

    const handleDelete = async (id: number) => {
        if (confirm('Tem certeza que deseja excluir este produto?')) {
            try {
                await productService.delete(id);
                loadProducts();
            } catch (error) {
                alert('Erro ao excluir produto.');
            }
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newData = { ...prev, [name]: value };
            if (newData.unidadeMedida !== 'UN') {
                if (name === 'numeroEmbalagens' || name === 'pesoPorUnidade' || name === 'unidadeMedida') {
                    const packs = parseFloat(String(newData.numeroEmbalagens || 0));
                    const weight = parseFloat(String(newData.pesoPorUnidade || 0));
                    if (!isNaN(packs) && !isNaN(weight)) {
                        const total = packs * weight;
                        newData.quantidadeInicial = total;
                        newData.quantidadeAtual = total;
                    }
                }
            } else {
                if (name === 'numeroEmbalagens') {
                    newData.quantidadeInicial = value;
                    newData.quantidadeAtual = value;
                }
            }
            return newData;
        });
    };

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const onlyDigits = value.replace(/\D/g, '');
        const floatValue = Number(onlyDigits) / 100;
        setFormData(prev => ({ ...prev, [name]: floatValue }));
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload: Product = {
                ...formData,
                id: formData.id,
                nome: formData.nome,
                unidadeMedida: formData.unidadeMedida,
                precoCompra: formData.precoCompra,
                quantidadeInicial: Number(formData.quantidadeInicial),
                quantidadeAtual: formData.quantidadeAtual ? Number(formData.quantidadeAtual) : undefined,
                pesoPorUnidade: Number(formData.pesoPorUnidade)
            };

            if (formData.id) {
                await productService.update(formData.id, payload);
                alert('Produto atualizado com sucesso!');
            } else {
                await productService.create(payload);
                alert('Produto cadastrado com sucesso!');
            }
            loadProducts();
            resetForm();
            setView('list');
        } catch (error) {
            alert('Erro ao salvar produto.');
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = productList.filter(p =>
        p.nome.toLowerCase().includes(searchTerm.toLowerCase())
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
                        <span className="material-symbols-outlined text-primary">inventory_2</span>
                        {t.dashboard.modules.products.title}
                    </h1>
                    <p className="text-text-secondary text-sm">{t.dashboard.modules.products.description}</p>
                </div>
                <div className="flex gap-2">
                    {view === 'list' ? (
                        <button 
                            onClick={() => { resetForm(); setView('form'); }}
                            className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
                        >
                            <span className="material-symbols-outlined">add</span>
                            Novo Produto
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
                    {/* Search and Filters */}
                    <div className="bg-white p-4 rounded-xl border border-border-light flex flex-col md:flex-row gap-4 items-center">
                        <div className="relative w-full md:w-96">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-text-secondary">search</span>
                            <input 
                                type="text"
                                placeholder="Pesquisar produtos..."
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
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Produto</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Unidade</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider">Estoque</th>
                                        <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase tracking-wider text-right">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-light">
                                    {filteredProducts.map((product) => (
                                        <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-text-main">{product.nome}</td>
                                            <td className="px-6 py-4 text-text-secondary">
                                                <span className="bg-gray-100 px-2 py-1 rounded text-xs font-bold">{product.unidadeMedida}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-text-main">
                                                        {product.quantidadeAtual} {product.unidadeMedida}
                                                    </span>
                                                    <span className="text-[10px] text-text-secondary">Valor: {formatCurrency(product.precoCompra)}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button onClick={() => handleEdit(product)} className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors">
                                                        <span className="material-symbols-outlined text-xl">edit</span>
                                                    </button>
                                                    <button onClick={() => product.id && handleDelete(product.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                                        <span className="material-symbols-outlined text-xl">delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredProducts.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-text-secondary italic">
                                                Nenhum produto encontrado.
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
                            {/* Nome */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Nome do Produto</label>
                                <input
                                    type="text"
                                    name="nome"
                                    required
                                    className="w-full h-12 px-4 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                    placeholder="Ex: Farinha de Trigo Especial"
                                    value={formData.nome || ''}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Unidade */}
                            <div>
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Unidade de Medida</label>
                                <select
                                    name="unidadeMedida"
                                    required
                                    className="w-full h-12 px-4 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                    value={formData.unidadeMedida || 'UN'}
                                    onChange={handleChange}
                                >
                                    <option value="UN">Unidade (UN)</option>
                                    <option value="KG">Quilo (KG)</option>
                                    <option value="G">Grama (G)</option>
                                    <option value="L">Litro (L)</option>
                                    <option value="ML">Mililitro (ML)</option>
                                </select>
                            </div>

                            {/* Preço de Compra */}
                            <div>
                                <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Preço de Compra (R$)</label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    name="precoCompra"
                                    required
                                    className="w-full h-12 px-4 rounded-xl border border-border-light bg-gray-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                    placeholder="0,00"
                                    value={new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(formData.precoCompra)}
                                    onChange={handlePriceChange}
                                />
                            </div>

                            {/* Logica de Estoque */}
                            {formData.unidadeMedida === 'UN' ? (
                                <div className="md:col-span-2 bg-gray-50 p-6 rounded-2xl border border-border-light">
                                    <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Quantidade em estoque</label>
                                    <input
                                        type="number"
                                        name="numeroEmbalagens"
                                        required
                                        min="0"
                                        className="w-full h-12 px-4 rounded-xl border border-border-light bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                        value={formData.numeroEmbalagens || ''}
                                        onChange={handleChange}
                                    />
                                </div>
                            ) : (
                                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-2xl border border-border-light">
                                    <div>
                                        <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Número de Embalagens</label>
                                        <input
                                            type="number"
                                            name="numeroEmbalagens"
                                            required
                                            min="0"
                                            className="w-full h-12 px-4 rounded-xl border border-border-light bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                            value={formData.numeroEmbalagens || ''}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-text-secondary mb-2 uppercase tracking-wide">Peso por Embalagem ({formData.unidadeMedida})</label>
                                        <input
                                            type="number"
                                            name="pesoPorUnidade"
                                            required
                                            min="0"
                                            step="0.01"
                                            className="w-full h-12 px-4 rounded-xl border border-border-light bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none"
                                            value={formData.pesoPorUnidade || ''}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="md:col-span-2 flex items-center gap-4 pt-2">
                                        <div className="h-px flex-1 bg-border-light"></div>
                                        <span className="text-xs font-bold text-text-secondary uppercase">Total Estimado</span>
                                        <div className="h-px flex-1 bg-border-light"></div>
                                    </div>
                                    <div className="md:col-span-2 text-center">
                                        <span className="text-3xl font-black text-primary">
                                            {formData.quantidadeInicial} {formData.unidadeMedida}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t border-border-light">
                            <button
                                type="button"
                                onClick={() => setView('list')}
                                className="px-8 py-3 rounded-xl font-bold text-text-secondary hover:bg-gray-100 transition-all"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-primary hover:bg-primary-hover text-white px-10 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50"
                            >
                                {loading ? (
                                    <span className="material-symbols-outlined animate-spin">progress_activity</span>
                                ) : (
                                    <span className="material-symbols-outlined">save</span>
                                )}
                                {formData.id ? 'Salvar Alterações' : 'Cadastrar Produto'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
