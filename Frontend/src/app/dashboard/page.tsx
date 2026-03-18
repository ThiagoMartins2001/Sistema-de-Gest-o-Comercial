'use client';


import { useEffect, useState } from 'react';
import { dashboardService, DashboardStats } from '@/services/dashboard.service';
import { authService } from '@/services/auth';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import MobileDashboard from '@/components/dashboard/MobileDashboard';

export default function DashboardPage() {
    const { t } = useLanguage();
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
                // console.error("Failed to load dashboard data", error);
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
            href: "/dashboard/productions",
            color: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-50 dark:bg-emerald-900/20",
            count: `${stats.totalProductions} ${t.dashboard.modules.production.unit}`
        },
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
                {/* Cabeçalho e Resumo de Patrimônio */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-surface-white p-8 rounded-[2.5rem] border border-white shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div className="relative z-10">
                        <h1 className="text-3xl font-bold text-text-main">{t.dashboard.title}</h1>
                        <p className="text-text-secondary mt-1">{t.dashboard.subtitle}</p>
                    </div>

                    <div className="flex items-center gap-8 relative z-10 bg-background-light/50 p-4 rounded-3xl border border-white/50 backdrop-blur-sm">
                        <div className="flex flex-col">
                            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Patrimônio em Estoque</span>
                            <span className="text-2xl font-bold text-primary">{formatCurrency(stats.totalStockValue)}</span>
                        </div>
                        <div className="w-px h-10 bg-border-light"></div>
                        <div className="flex flex-col">
                            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Lucro Estimado</span>
                            <span className="text-2xl font-bold text-emerald-600">{formatCurrency(stats.lucroTotalEstimado)}</span>
                        </div>
                        {stats.alertasNaoLidos > 0 && (
                            <>
                                <div className="w-px h-10 bg-border-light"></div>
                                <div className="flex items-center gap-2 bg-red-50 px-4 py-2 rounded-2xl border border-red-100 animate-pulse">
                                    <span className="material-symbols-outlined text-red-500">notifications_active</span>
                                    <span className="text-sm font-bold text-red-600">{stats.alertasNaoLidos} Alertas</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Grid Principal */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Coluna da Esquerda: Módulos de Gestão (2/3) */}
                    <div className="lg:col-span-2 flex flex-col gap-6">
                        <h2 className="text-xl font-bold text-text-main px-2">Gestão Operacional</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {managementModules.map((module) => (
                                <Link
                                    key={module.title}
                                    href={module.href}
                                    className="bg-surface-white p-6 rounded-[2rem] border border-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 group relative overflow-hidden flex flex-col justify-between min-h-[220px]"
                                >
                                    <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${module.bg} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-125`}></div>
                                    
                                    <div className="relative z-10">
                                        <div className={`p-4 rounded-2xl ${module.bg} ${module.color} w-fit mb-4 shadow-sm`}>
                                            <span className="material-symbols-outlined text-2xl">{module.icon}</span>
                                        </div>
                                        <h3 className="text-text-main font-bold text-lg mb-1">{module.title}</h3>
                                        <p className="text-xs text-text-secondary leading-relaxed opacity-80">{module.description}</p>
                                    </div>

                                    <div className="mt-6 flex items-end justify-between relative z-10">
                                        <div>
                                            <div className="text-2xl font-black text-text-main tracking-tight">{module.count ? module.count.split(' ')[0] : '0'}</div>
                                            <div className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{module.count ? module.count.split(' ')[1] : ''}</div>
                                        </div>
                                        <div className={`p-2 rounded-xl ${module.bg} ${module.color} group-hover:scale-110 transition-transform`}>
                                            <span className="material-symbols-outlined">arrow_forward</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Coluna da Direita: Detalhamento Financeiro (1/3) */}
                    <div className="flex flex-col gap-6">
                        <h2 className="text-xl font-bold text-text-main px-2">Fluxo Financeiro</h2>
                        <div className="bg-surface-white rounded-[2rem] p-8 border border-white shadow-sm flex flex-col gap-6">
                            <div className="flex flex-col gap-1">
                                <span className="text-xs font-bold text-text-secondary uppercase tracking-widest">Resultado do Mês</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black text-text-main">{formatCurrency(stats.receitaTotalVendas - stats.custoTotalProducoes)}</span>
                                    <span className="text-xs font-bold text-emerald-500">+15%</span>
                                </div>
                            </div>

                            <div className="h-px bg-border-light"></div>

                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between p-4 rounded-2xl bg-green-50/50 border border-green-100/50">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-green-100 rounded-lg text-green-600">
                                            <span className="material-symbols-outlined text-sm">trending_up</span>
                                        </div>
                                        <span className="text-sm font-semibold text-text-secondary">Receita Bruta</span>
                                    </div>
                                    <span className="font-bold text-text-main">{formatCurrency(stats.receitaTotalVendas)}</span>
                                </div>

                                <div className="flex items-center justify-between p-4 rounded-2xl bg-red-50/50 border border-red-100/50">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-red-100 rounded-lg text-red-600">
                                            <span className="material-symbols-outlined text-sm">trending_down</span>
                                        </div>
                                        <span className="text-sm font-semibold text-text-secondary">Custos Totais</span>
                                    </div>
                                    <span className="font-bold text-text-main">{formatCurrency(stats.custoTotalProducoes)}</span>
                                </div>
                            </div>

                            <div className="mt-4 p-5 rounded-2xl bg-primary/5 border border-primary/10 flex items-center gap-4">
                                <div className="p-3 bg-primary text-white rounded-xl">
                                    <span className="material-symbols-outlined text-xl">analytics</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-text-secondary uppercase">Eficiência</p>
                                    <p className="text-sm font-bold text-text-main">Operação em nível Ótimo</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
