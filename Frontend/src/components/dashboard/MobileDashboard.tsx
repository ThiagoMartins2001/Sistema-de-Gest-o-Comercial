'use client';

import React from 'react';
import { DashboardStats } from '@/services/dashboard.service';
import { useLanguage } from '@/contexts/LanguageContext';
import { useModal } from '@/contexts/ModalContext';

interface MobileDashboardProps {
    stats: DashboardStats;
    isAdmin: boolean;
}

export default function MobileDashboard({ stats, isAdmin }: MobileDashboardProps) {
    const { t } = useLanguage();
    const { openProductModal, openRecipeModal, openProductionModal } = useModal();

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    return (
        <div className="flex flex-col gap-6 pb-20">
            {/* Top Section: Horizontal Scrollable Summary Cards */}
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide snap-x">
                {/* Produtos Card */}
                <div className="min-w-[160px] bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between h-32 relative overflow-hidden snap-center">
                    <div className="flex justify-between items-start z-10">
                        <div className="p-2 bg-blue-50 rounded-xl text-blue-500">
                            <span className="material-symbols-outlined text-xl">inventory_2</span>
                        </div>
                        <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-1 rounded-full">+12%</span>
                    </div>
                    <div className="z-10 mt-2">
                        <p className="text-sm text-gray-500 font-medium mb-1">Produtos</p>
                        <h3 className="text-2xl font-bold text-gray-800">{stats.totalProducts}</h3>
                        <p className="text-[10px] text-gray-400 mt-1">Em estoque</p>
                    </div>
                    <div className="absolute -right-4 -top-4 w-16 h-16 bg-blue-50/50 rounded-full blur-xl"></div>
                </div>

                {/* Receitas Card */}
                <div className="min-w-[160px] bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between h-32 relative overflow-hidden snap-center">
                    <div className="flex justify-between items-start z-10">
                        <div className="p-2 bg-amber-50 rounded-xl text-amber-500">
                            <span className="material-symbols-outlined text-xl">menu_book</span>
                        </div>
                        <span className="bg-amber-50 text-amber-600 text-[10px] font-bold px-2 py-1 rounded-full">+5%</span>
                    </div>
                    <div className="z-10 mt-2">
                        <p className="text-sm text-gray-500 font-medium mb-1">Receitas</p>
                        <h3 className="text-2xl font-bold text-gray-800">{stats.totalRecipes}</h3>
                        <p className="text-[10px] text-gray-400 mt-1">Cadastradas</p>
                    </div>
                    <div className="absolute -right-4 -top-4 w-16 h-16 bg-amber-50/50 rounded-full blur-xl"></div>
                </div>

                {/* Produção Card */}
                <div className="min-w-[160px] bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between h-32 relative overflow-hidden snap-center">
                    <div className="flex justify-between items-start z-10">
                        <div className="p-2 bg-emerald-50 rounded-xl text-emerald-500">
                            <span className="material-symbols-outlined text-xl">factory</span>
                        </div>
                        <span className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-2 py-1 rounded-full">+8%</span>
                    </div>
                    <div className="z-10 mt-2">
                        <p className="text-sm text-gray-500 font-medium mb-1">Produção</p>
                        <h3 className="text-2xl font-bold text-gray-800">{stats.totalProductions}</h3>
                        <p className="text-[10px] text-gray-400 mt-1">Este mês</p>
                    </div>
                    <div className="absolute -right-4 -top-4 w-16 h-16 bg-emerald-50/50 rounded-full blur-xl"></div>
                </div>
            </div>

            {/* Performance Chart Section */}
            <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-gray-800">Performance Financeira</h2>
                    <div className="flex items-center gap-1 text-xs font-medium text-gray-500 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded-lg transition-colors">
                        <span>Este Mês</span>
                        <span className="material-symbols-outlined text-sm">expand_more</span>
                    </div>
                </div>

                {/* Wave Chart */}
                <div className="relative h-48 w-full">
                    {/* Background Grid Lines */}
                    <div className="absolute inset-0 flex flex-col justify-between text-[10px] text-gray-300 pointer-events-none pb-6">
                        <div className="border-b border-dashed border-gray-100 w-full"></div>
                        <div className="border-b border-dashed border-gray-100 w-full"></div>
                        <div className="border-b border-dashed border-gray-100 w-full"></div>
                    </div>

                    <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 50">
                        <defs>
                            <linearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                        <path
                            d="M0 50 L0 35 Q 25 20 50 35 T 100 25 V 50 Z"
                            fill="url(#waveGradient)"
                        />
                        <path
                            d="M0 35 Q 25 20 50 35 T 100 25"
                            fill="none"
                            stroke="#3B82F6"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </svg>

                    {/* Month Labels */}
                    <div className="absolute bottom-0 left-0 right-0 flex justify-between px-2">
                        {['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'].map((month) => (
                            <span key={month} className="text-[10px] text-gray-400 font-medium">{month}</span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Financial Grid (Asymetric) */}
            <div className="grid grid-cols-1 gap-4">
                {/* Big Blue Card (Lucro) */}
                <div className="bg-blue-600 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg shadow-blue-200 min-h-[200px]">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-400/20 rounded-full -ml-10 -mb-10 blur-xl"></div>

                    <div className="relative z-10 flex flex-col h-full justify-between gap-6">
                        <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl w-fit">
                            <span className="material-symbols-outlined text-white text-xl">account_balance_wallet</span>
                        </div>

                        <div>
                            <p className="text-blue-100 text-sm font-medium mb-1">Lucro Estimado</p>
                            <h3 className="text-3xl font-bold tracking-tight">{formatCurrency(stats.lucroTotalEstimado)}</h3>
                            <p className="text-xs text-blue-200 mt-2 font-medium">+25% vs mês anterior</p>
                        </div>
                    </div>
                </div>

                {/* Right Column: Stacked Revenue & Costs */}
                <div className="flex flex-col gap-4">
                    {/* Receita Total */}
                    <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between flex-1">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                <p className="text-xs text-text-secondary font-medium">Receita Total</p>
                            </div>
                            <h3 className="text-xl font-bold text-gray-800">{formatCurrency(stats.receitaTotalVendas)}</h3>
                        </div>
                        <div className="p-2 bg-green-50 rounded-xl text-green-600">
                            <span className="material-symbols-outlined">trending_up</span>
                        </div>
                    </div>

                    {/* Custos */}
                    <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between flex-1">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                <p className="text-xs text-text-secondary font-medium">Custos</p>
                            </div>
                            <h3 className="text-xl font-bold text-gray-800">{formatCurrency(stats.custoTotalProducoes)}</h3>
                        </div>
                        <div className="p-2 bg-red-50 rounded-xl text-red-600">
                            <span className="material-symbols-outlined">trending_down</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions - Horizontal Scroll */}
            <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4 px-1">Ações Rápidas</h3>
                <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide snap-x">

                    <button onClick={openProductModal} className="min-w-[140px] bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center gap-3 hover:shadow-md transition-all active:scale-95 snap-center group">
                        <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                            <span className="material-symbols-outlined">add</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">Novo Produto</span>
                    </button>

                    <button onClick={openRecipeModal} className="min-w-[140px] bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center gap-3 hover:shadow-md transition-all active:scale-95 snap-center group">
                        <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                            <span className="material-symbols-outlined">menu_book</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">Nova Receita</span>
                    </button>

                    <button onClick={openProductionModal} className="min-w-[140px] bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center gap-3 hover:shadow-md transition-all active:scale-95 snap-center group">
                        <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                            <span className="material-symbols-outlined">factory</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">Iniciar Produção</span>
                    </button>

                    {isAdmin && (
                        <button className="min-w-[140px] bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center gap-3 hover:shadow-md transition-all active:scale-95 snap-center group">
                            <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                                <span className="material-symbols-outlined">person_add</span>
                            </div>
                            <span className="text-sm font-semibold text-gray-700">Convidar</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
