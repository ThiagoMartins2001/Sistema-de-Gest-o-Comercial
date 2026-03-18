'use client';

import React from 'react';
import { DashboardStats } from '@/services/dashboard.service';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';

interface MobileDashboardProps {
    stats: DashboardStats;
    isAdmin: boolean;
}

export default function MobileDashboard({ stats, isAdmin }: MobileDashboardProps) {
    const { t } = useLanguage();

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    return (
        <div className="flex flex-col gap-6 pb-20 px-4">
            {/* Mobile Hero: Total Health */}
            <div className="bg-primary rounded-[2rem] p-6 text-white relative overflow-hidden shadow-xl shadow-primary/20">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <div className="relative z-10 flex flex-col gap-4">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Lucro do Mês</span>
                        <div className="p-2 bg-white/20 backdrop-blur-md rounded-xl">
                            <span className="material-symbols-outlined text-white text-lg">payments</span>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-3xl font-black">{formatCurrency(stats.lucroTotalEstimado)}</h3>
                        <p className="text-xs text-white/50 font-medium mt-1">Estimado baseado em produções</p>
                    </div>
                </div>
            </div>

            {/* Quick Core Stats (Horizontal Grid 3 items) */}
            <div className="grid grid-cols-3 gap-3">
                {[
                    { label: 'Produtos', val: stats.totalProducts, bg: 'bg-blue-50', text: 'text-blue-600', icon: 'inventory_2' },
                    { label: 'Receitas', val: stats.totalRecipes, bg: 'bg-amber-50', text: 'text-amber-600', icon: 'menu_book' },
                    { label: 'Produção', val: stats.totalProductions, bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'factory' },
                ].map((item) => (
                    <div key={item.label} className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center gap-1">
                        <span className={`material-symbols-outlined text-sm ${item.text}`}>{item.icon}</span>
                        <span className="text-lg font-black text-gray-800 leading-none">{item.val}</span>
                        <span className="text-[9px] font-bold text-gray-400 uppercase">{item.label}</span>
                    </div>
                ))}
            </div>

            {/* Detailed Financial Summary */}
            <div className="flex flex-col gap-3">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest px-2">Resumo Financeiro</h3>

                <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-50 rounded-xl text-green-600">
                            <span className="material-symbols-outlined text-xl">trending_up</span>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase">Receita Bruta</p>
                            <p className="text-base font-black text-gray-800">{formatCurrency(stats.receitaTotalVendas)}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-50 rounded-xl text-red-600">
                            <span className="material-symbols-outlined text-xl">trending_down</span>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase">Custos Totais</p>
                            <p className="text-base font-black text-gray-800">{formatCurrency(stats.custoTotalProducoes)}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-xl text-blue-500">
                            <span className="material-symbols-outlined text-xl">account_balance_wallet</span>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase">Valor em Estoque</p>
                            <p className="text-base font-black text-gray-800">{formatCurrency(stats.totalStockValue)}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Operational Management (Instead of Quick Actions) */}
            <div className="flex flex-col gap-3">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest px-2">Gestão Operacional</h3>
                <div className="grid grid-cols-1 gap-3">
                    <Link href="/dashboard/products" className="flex items-center justify-between bg-white p-4 rounded-3xl border border-gray-100 shadow-sm active:scale-95 transition-transform">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-50 rounded-xl text-indigo-500">
                                <span className="material-symbols-outlined">add_circle</span>
                            </div>
                            <span className="text-sm font-bold text-gray-700">Novo Produto</span>
                        </div>
                        <span className="material-symbols-outlined text-gray-300">chevron_right</span>
                    </Link>
                    <Link href="/dashboard/recipes" className="flex items-center justify-between bg-white p-4 rounded-3xl border border-gray-100 shadow-sm active:scale-95 transition-transform">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-50 rounded-xl text-amber-500">
                                <span className="material-symbols-outlined">menu_book</span>
                            </div>
                            <span className="text-sm font-bold text-gray-700">Nova Receita</span>
                        </div>
                        <span className="material-symbols-outlined text-gray-300">chevron_right</span>
                    </Link>
                    <Link href="/dashboard/productions" className="flex items-center justify-between bg-white p-4 rounded-3xl border border-gray-100 shadow-sm active:scale-95 transition-transform">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-500">
                                <span className="material-symbols-outlined">factory</span>
                            </div>
                            <span className="text-sm font-bold text-gray-700">Iniciar Produção</span>
                        </div>
                        <span className="material-symbols-outlined text-gray-300">chevron_right</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
