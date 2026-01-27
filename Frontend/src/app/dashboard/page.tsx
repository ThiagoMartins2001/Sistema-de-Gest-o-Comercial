'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { dashboardService, DashboardStats } from '@/services/dashboard.service';
import { authService } from '@/services/auth';
import { useLanguage } from '@/contexts/LanguageContext';
import { useModal } from '@/contexts/ModalContext';
import MobileDashboard from '@/components/dashboard/MobileDashboard';

export default function DashboardPage() {
    const { t } = useLanguage();
    const { openProductModal, openRecipeModal, openProductionModal } = useModal();
    const [stats, setStats] = useState<DashboardStats>({
        totalProducts: 0,
        totalStockValue: 0,
        totalRecipes: 0,
        totalProductions: 0,
        totalUsers: 0,
        custoTotalProducoes: 0,
        receitaTotalVendas: 0,
        lucroTotalEstimado: 0,
        temReparticao: false,
        totalPorcoes: 0,
        precoPorPorcao: 0,
        alertasNaoLidos: 0
    });
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const statsData = await dashboardService.getStats();
                setStats(statsData);

                // Check admin status for Users card
                const userDetails = await authService.getMe();
                setIsAdmin(userDetails.authorities?.includes('ROLE_ADMIN') || false);
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Format currency
    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    const managementModules = [
        {
            title: t.dashboard.modules.products.title,
            description: t.dashboard.modules.products.description,
            icon: "inventory_2",
            href: "/dashboard/products",
            color: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-50 dark:bg-blue-900/20",
            count: `${stats.totalProducts} ${t.dashboard.modules.products.unit}`,
            subtext: `${t.dashboard.modules.products.stock_value}: ${formatCurrency(stats.totalStockValue)}`
        },
        {
            title: t.dashboard.modules.recipes.title,
            description: t.dashboard.modules.recipes.description,
            icon: "menu_book",
            href: "/dashboard/recipes",
            color: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-50 dark:bg-amber-900/20",
            count: `${stats.totalRecipes} ${t.dashboard.modules.recipes.unit}`
        },
        {
            title: t.dashboard.modules.production.title,
            description: t.dashboard.modules.production.description,
            icon: "precision_manufacturing",
            href: "/dashboard/production",
            color: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-50 dark:bg-emerald-900/20",
            count: `${stats.totalProductions} ${t.dashboard.modules.production.unit}`
        },
        // Only show Users card if Admin
        ...(isAdmin ? [{
            title: t.dashboard.modules.users.title,
            description: t.dashboard.modules.users.description,
            icon: "group",
            href: "/dashboard/users",
            color: "text-purple-600 dark:text-purple-400",
            bg: "bg-purple-50 dark:bg-purple-900/20",
            count: `${stats.totalUsers} ${t.dashboard.modules.users.unit}`
        }] : [])
    ];

    if (loading) {
        return (
            <main className="flex flex-1 justify-center py-6 px-4 md:px-8 lg:px-40 min-h-screen items-center">
                <div className="flex flex-col items-center gap-4">
                    <span className="material-symbols-outlined text-4xl animate-spin text-primary">progress_activity</span>
                    <p className="text-text-secondary">{t.common.loading}</p>
                </div>
            </main>
        );
    }

    return (
        <div className="w-full">
            {/* Mobile View */}
            <div className="md:hidden">
                <MobileDashboard stats={stats} isAdmin={isAdmin} />
            </div>

            {/* Desktop View */}
            <div className="hidden md:flex flex-col gap-8 max-w-[1400px]">
                {/* Cabeçalho da Página */}
                <div>
                    <h1 className="text-3xl font-bold text-text-main">{t.dashboard.title}</h1>
                    <p className="text-text-secondary mt-1">{t.dashboard.subtitle}</p>
                </div>

                {/* Top Cards - Módulos Principais (Estilo Referência) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {managementModules.map((module) => (
                        <Link
                            key={module.title}
                            href={module.href}
                            className="bg-surface-white p-6 rounded-3xl border border-white shadow-sm hover:shadow-lg transition-all duration-300 group relative overflow-hidden"
                        >
                            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${module.bg} opacity-20 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110`}></div>

                            <div className="flex flex-col h-full justify-between gap-4 relative z-10">
                                <div className="flex justify-between items-start">
                                    <div className={`p-3 rounded-2xl ${module.bg} ${module.color}`}>
                                        <span className="material-symbols-outlined text-2xl">{module.icon}</span>
                                    </div>
                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${module.bg} ${module.color} opacity-80`}>
                                        +12%
                                    </span>
                                </div>

                                <div>
                                    <h3 className="text-text-secondary font-medium text-sm mb-1">{module.title}</h3>
                                    <div className="text-2xl font-bold text-text-main">{module.count ? module.count.split(' ')[0] : '0'}</div>
                                    {module.subtext && <p className="text-xs text-text-secondary mt-1 opacity-70">{module.subtext}</p>}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Seção Financeira e Gráfico (Simulado visualmente na referência com cards) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
                    {/* Coluna Principal: Gráfico de Vendas (Simulação Visual) + Resumo */}
                    <div className="lg:col-span-2 bg-surface-white rounded-2xl md:rounded-3xl p-4 md:p-8 border border-white shadow-sm flex flex-col gap-4 md:gap-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-text-main">Performance Financeira</h2>
                            <select className="bg-bg-light border-none rounded-lg text-sm text-text-secondary px-3 py-1 outline-none">
                                <option>Este Mês</option>
                                <option>Último Mês</option>
                            </select>
                        </div>

                        {/* Simulação de Gráfico de Área (Placeholder elegante) */}
                        <div className="h-48 md:h-64 w-full bg-gradient-to-b from-primary/5 to-transparent rounded-xl md:rounded-2xl border border-primary/10 relative overflow-hidden flex items-end p-0">
                            <svg className="w-full h-full absolute bottom-0" preserveAspectRatio="none" viewBox="0 0 100 100">
                                <path d="M0 100 V 70 Q 20 40 40 70 T 80 50 T 100 80 V 100 Z" fill="url(#grad1)" opacity="0.6" />
                                <defs>
                                    <linearGradient id="grad1" x1="0%" y1="0%" x2="0%" y2="100%">
                                        <stop offset="0%" style={{ stopColor: 'var(--color-primary)', stopOpacity: 0.5 }} />
                                        <stop offset="100%" style={{ stopColor: 'var(--color-primary)', stopOpacity: 0 }} />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <div className="w-full h-full flex items-end justify-between px-3 md:px-6 pb-2 md:pb-4">
                                {['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'].map((month, i) => (
                                    <div key={month} className="flex flex-col items-center gap-2 group cursor-pointer">
                                        <div
                                            className="w-2 bg-primary/20 rounded-t-full transition-all group-hover:bg-primary group-hover:scale-y-110"
                                            style={{ height: `${Math.random() * 60 + 20}%` }}
                                        ></div>
                                        <span className="text-xs text-text-secondary font-medium">{month}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Coluna Lateral: Cards Financeiros Detalhados */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4 md:gap-6">
                        <div className="bg-primary text-white p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-lg relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                            <div className="relative z-10">
                                <div className="p-3 bg-white/20 rounded-xl w-fit mb-4 backdrop-blur-sm">
                                    <span className="material-symbols-outlined text-white">payments</span>
                                </div>
                                <p className="text-white/80 text-sm font-medium mb-1">Lucro Estimado</p>
                                <h3 className="text-2xl md:text-3xl font-bold">{formatCurrency(stats.lucroTotalEstimado)}</h3>
                                <p className="text-xs text-white/60 mt-4">+25% vs mês anterior</p>
                            </div>
                        </div>

                        <div className="bg-surface-white p-4 md:p-6 rounded-2xl md:rounded-3xl border border-white shadow-sm flex flex-col justify-center gap-2">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-50 rounded-lg text-green-600">
                                    <span className="material-symbols-outlined">trending_up</span>
                                </div>
                                <span className="text-text-secondary text-sm font-medium">Receita Total</span>
                            </div>
                            <h3 className="text-2xl font-bold text-text-main ml-1">{formatCurrency(stats.receitaTotalVendas)}</h3>
                        </div>

                        <div className="bg-surface-white p-4 md:p-6 rounded-2xl md:rounded-3xl border border-white shadow-sm flex flex-col justify-center gap-2">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-red-50 rounded-lg text-red-600">
                                    <span className="material-symbols-outlined">trending_down</span>
                                </div>
                                <span className="text-text-secondary text-sm font-medium">Custos</span>
                            </div>
                            <h3 className="text-2xl font-bold text-text-main ml-1">{formatCurrency(stats.custoTotalProducoes)}</h3>
                        </div>
                    </div>
                </div>

                {/* Quick Actions (Minimalista) */}
                <div className="mt-2 md:mt-4">
                    <h3 className="text-lg font-bold text-text-main mb-3 md:mb-4 px-1 md:px-2">Ações Rápidas</h3>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                        <button onClick={openProductModal} className="flex flex-col items-center justify-center gap-2 md:gap-3 p-4 md:p-6 rounded-2xl md:rounded-3xl bg-surface-white border border-white shadow-sm hover:shadow-md hover:-translate-y-1 transition-all group text-left w-full">
                            <div className="p-3 bg-primary/10 rounded-full text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                <span className="material-symbols-outlined">add_circle</span>
                            </div>
                            <span className="text-sm font-semibold text-text-main">{t.dashboard.quick_actions.new_product}</span>
                        </button>
                        <button onClick={openRecipeModal} className="flex flex-col items-center justify-center gap-2 md:gap-3 p-4 md:p-6 rounded-2xl md:rounded-3xl bg-surface-white border border-white shadow-sm hover:shadow-md hover:-translate-y-1 transition-all group text-left w-full">
                            <div className="p-3 bg-amber-100 rounded-full text-amber-600 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                                <span className="material-symbols-outlined">menu_book</span>
                            </div>
                            <span className="text-xs md:text-sm font-semibold text-text-main text-center">{t.dashboard.quick_actions.new_recipe}</span>
                        </button>
                        <button onClick={openProductionModal} className="flex flex-col items-center justify-center gap-2 md:gap-3 p-4 md:p-6 rounded-2xl md:rounded-3xl bg-surface-white border border-white shadow-sm hover:shadow-md hover:-translate-y-1 transition-all group text-left w-full">
                            <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                                <span className="material-symbols-outlined">factory</span>
                            </div>
                            <span className="text-xs md:text-sm font-semibold text-text-main text-center">{t.dashboard.quick_actions.start_production}</span>
                        </button>
                        {isAdmin && (
                            <button className="flex flex-col items-center justify-center gap-2 md:gap-3 p-4 md:p-6 rounded-2xl md:rounded-3xl bg-surface-white border border-white shadow-sm hover:shadow-md hover:-translate-y-1 transition-all group text-left w-full">
                                <div className="p-3 bg-purple-100 rounded-full text-purple-600 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                                    <span className="material-symbols-outlined">person_add</span>
                                </div>
                                <span className="text-xs md:text-sm font-semibold text-text-main text-center">{t.dashboard.quick_actions.invite_user}</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
