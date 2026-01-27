'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { authService } from '@/services/auth';
import { alertaService, Alerta } from '@/services/alerta.service';
import { useRouter } from 'next/navigation';
import { useTheme, themeOptions } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';

import ProductModal from '@/components/ProductModal';
import RecipeModal from '@/components/RecipeModal';
import ProductionModal from '@/components/ProductionModal';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isAdmin, setIsAdmin] = useState(false);
    const [userName, setUserName] = useState('Usuário');
    const [userAvatar, setUserAvatar] = useState<string | null>(null);
    const [showLangMenu, setShowLangMenu] = useState(false);
    const [showThemeMenu, setShowThemeMenu] = useState(false);

    // Mobile Sidebar State
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

    // Modal State
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
    const [isProductionModalOpen, setIsProductionModalOpen] = useState(false);

    // Estado para alertas/notificações
    const [alertas, setAlertas] = useState<Alerta[]>([]);
    const [alertasNaoLidos, setAlertasNaoLidos] = useState(0);
    const [showAlertas, setShowAlertas] = useState(false);

    const router = useRouter();
    const { theme, setTheme } = useTheme();
    const { language, setLanguage, t } = useLanguage();

    useEffect(() => {
        // Check auth and role
        const checkAuth = async () => {
            try {
                const userDetails = await authService.getMe();
                setIsAdmin(userDetails.authorities?.includes('ROLE_ADMIN') || false);
                setUserName(userDetails.nome || userDetails.username || 'Usuário');
                setUserAvatar(userDetails.avatarUrl || null);

                // Buscar alertas não lidos
                const alertasData = await alertaService.listarNaoLidos();
                setAlertas(alertasData);
                setAlertasNaoLidos(alertasData.length);
            } catch (e) {
                console.error("Auth check failed", e);
                router.push('/login');
            }
        };
        checkAuth();
    }, [router]);

    const handleMarcarTodosLidos = async () => {
        try {
            await alertaService.marcarTodosComoLidos();
            setAlertas([]);
            setAlertasNaoLidos(0);
        } catch (error) {
            console.error("Erro ao marcar alertas como lidos", error);
        }
    };

    return (
        <div className="flex h-screen w-full bg-background font-display overflow-hidden">
            {/* Mobile Sidebar Overlay */}
            {isMobileSidebarOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setIsMobileSidebarOpen(false)}
                    />
                    {/* Sidebar */}
                    <aside className="absolute left-0 top-0 bottom-0 w-72 bg-inventory-bg text-white shadow-2xl flex flex-col animate-slide-in-left">
                        <div className="p-5 flex items-center justify-between border-b border-white/10">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center rounded-xl bg-primary/20 p-2">
                                    <span className="material-symbols-outlined text-primary text-2xl">inventory_2</span>
                                </div>
                                <div>
                                    <h2 className="text-white text-lg font-bold leading-tight">Gestão</h2>
                                    <h2 className="text-white/50 text-xs font-medium tracking-widest uppercase">Inteligente</h2>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsMobileSidebarOpen(false)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <span className="material-symbols-outlined text-white/70">close</span>
                            </button>
                        </div>

                        <nav className="flex-1 flex flex-col gap-1 px-3 py-4 overflow-y-auto custom-scrollbar">
                            <p className="px-4 text-xs font-semibold text-white/30 uppercase tracking-wider mb-2">Menu Principal</p>

                            <Link
                                href="/dashboard"
                                onClick={() => setIsMobileSidebarOpen(false)}
                                className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-white hover:bg-white/10 transition-colors"
                            >
                                <span className="material-symbols-outlined">dashboard</span>
                                <span className="font-medium">Dashboard</span>
                            </Link>

                            <button
                                onClick={() => { setIsProductModalOpen(true); setIsMobileSidebarOpen(false); }}
                                className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all w-full text-left"
                            >
                                <span className="material-symbols-outlined">inventory_2</span>
                                <span className="font-medium">Produtos</span>
                            </button>

                            <button
                                onClick={() => { setIsRecipeModalOpen(true); setIsMobileSidebarOpen(false); }}
                                className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all w-full text-left"
                            >
                                <span className="material-symbols-outlined">menu_book</span>
                                <span className="font-medium">Receitas</span>
                            </button>

                            <button
                                onClick={() => { setIsProductionModalOpen(true); setIsMobileSidebarOpen(false); }}
                                className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all w-full text-left"
                            >
                                <span className="material-symbols-outlined">precision_manufacturing</span>
                                <span className="font-medium">Produção</span>
                            </button>

                            {isAdmin && (
                                <>
                                    <p className="px-4 text-xs font-semibold text-white/30 uppercase tracking-wider mt-4 mb-2">Administração</p>
                                    <Link
                                        href="/dashboard/users"
                                        onClick={() => setIsMobileSidebarOpen(false)}
                                        className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all"
                                    >
                                        <span className="material-symbols-outlined">group</span>
                                        <span className="font-medium">Usuários</span>
                                    </Link>
                                </>
                            )}
                        </nav>

                        <div className="p-4 border-t border-white/10">
                            <div className="bg-white/5 rounded-2xl p-4 flex items-center gap-3">
                                {userAvatar ? (
                                    <img
                                        src={userAvatar}
                                        alt={userName}
                                        className="h-10 w-10 rounded-full object-cover shadow-lg"
                                        referrerPolicy="no-referrer"
                                    />
                                ) : (
                                    <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-bold shadow-lg">
                                        {userName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-white truncate">{userName}</p>
                                    <p className="text-xs text-white/50 truncate">Online</p>
                                </div>
                                <button
                                    onClick={() => authService.logout()}
                                    className="text-white/50 hover:text-red-400 transition-colors p-2"
                                    title="Sair"
                                >
                                    <span className="material-symbols-outlined">logout</span>
                                </button>
                            </div>
                        </div>
                    </aside>
                </div>
            )}

            {/* Sidebar Desktop */}
            <aside className="hidden md:flex flex-col w-64 bg-inventory-bg text-white shadow-xl z-20 transition-all duration-300">
                <div className="p-6 flex items-center gap-3">
                    <div className="flex items-center justify-center rounded-xl bg-primary/20 p-2">
                        <span className="material-symbols-outlined text-primary text-3xl">inventory_2</span>
                    </div>
                    <div>
                        <h2 className="text-white text-lg font-bold leading-tight tracking-tight">Gestão</h2>
                        <h2 className="text-white/50 text-xs font-medium tracking-widest uppercase">Inteligente</h2>
                    </div>
                </div>

                <nav className="flex-1 flex flex-col gap-2 px-4 py-4 overflow-y-auto custom-scrollbar">
                    <p className="px-4 text-xs font-semibold text-white/30 uppercase tracking-wider mb-2">Menu Principal</p>

                    <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-white hover:bg-white/10 transition-colors group">
                        <span className="material-symbols-outlined text-white/70 group-hover:text-white transition-colors">dashboard</span>
                        <span className="font-medium">Dashboard</span>
                    </Link>

                    <button onClick={() => setIsProductModalOpen(true)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all group w-full text-left">
                        <span className="material-symbols-outlined">inventory_2</span>
                        <span className="font-medium">Produtos</span>
                    </button>

                    <button onClick={() => setIsRecipeModalOpen(true)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all group w-full text-left">
                        <span className="material-symbols-outlined">menu_book</span>
                        <span className="font-medium">Receitas</span>
                    </button>

                    <button onClick={() => setIsProductionModalOpen(true)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all group w-full text-left">
                        <span className="material-symbols-outlined">precision_manufacturing</span>
                        <span className="font-medium">Produção</span>
                    </button>

                    {isAdmin && (
                        <>
                            <p className="px-4 text-xs font-semibold text-white/30 uppercase tracking-wider mt-4 mb-2">Administração</p>
                            <Link href="/dashboard/users" className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all">
                                <span className="material-symbols-outlined">group</span>
                                <span className="font-medium">Usuários</span>
                            </Link>
                        </>
                    )}
                </nav>

                <div className="p-4 mt-auto">
                    <div className="bg-white/5 rounded-2xl p-4 flex items-center gap-3 border border-white/10">
                        {userAvatar ? (
                            <img
                                src={userAvatar}
                                alt={userName}
                                className="h-10 w-10 rounded-full object-cover shadow-lg"
                                referrerPolicy="no-referrer"
                            />
                        ) : (
                            <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-bold shadow-lg">
                                {userName.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{userName}</p>
                            <p className="text-xs text-white/50 truncate">Online</p>
                        </div>
                        <button
                            onClick={() => authService.logout()}
                            className="text-white/50 hover:text-red-400 transition-colors"
                            title="Sair"
                        >
                            <span className="material-symbols-outlined">logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 bg-background relative">
                {/* Header */}
                <header className="h-20 flex items-center justify-between px-6 md:px-8 bg-surface-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-border-light">
                    {/* Buscador */}
                    <div className="flex-1 max-w-lg hidden md:block">
                        <div className="relative group">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-text-secondary group-focus-within:text-primary transition-colors">search</span>
                            <input
                                type="text"
                                placeholder="Pesquisar..."
                                className="w-full pl-12 pr-4 py-2.5 rounded-full bg-bg-light border border-border-light focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm text-text-main placeholder:text-text-secondary/50"
                            />
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileSidebarOpen(true)}
                        className="md:hidden p-2 text-text-main hover:bg-bg-light rounded-lg transition-colors"
                    >
                        <span className="material-symbols-outlined">menu</span>
                    </button>

                    {/* Actions */}
                    <div className="flex items-center gap-3 md:gap-5">
                        {/* Theme Switcher */}
                        <div className="relative">
                            <button
                                onClick={() => setShowThemeMenu(!showThemeMenu)}
                                className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-bg-light transition-colors text-text-secondary hover:text-primary"
                                title="Tema"
                            >
                                <span className="material-symbols-outlined">
                                    {themeOptions.find(opt => opt.value === theme)?.icon || 'light_mode'}
                                </span>
                            </button>
                            {showThemeMenu && (
                                <div className="absolute right-0 top-full mt-2 bg-surface-white rounded-xl shadow-xl border border-border-light py-2 min-w-[160px] z-50 animate-explosion origin-top-right">
                                    {themeOptions.map((opt) => (
                                        <button
                                            key={opt.value}
                                            onClick={() => { setTheme(opt.value); setShowThemeMenu(false); }}
                                            className={`flex items-center gap-3 w-full px-4 py-2.5 text-sm hover:bg-bg-light ${theme === opt.value ? 'text-primary bg-primary/5 font-medium' : 'text-text-main'}`}
                                        >
                                            <span className="material-symbols-outlined text-[18px]">{opt.icon}</span>
                                            <span>{opt.label}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Language Switcher */}
                        <div className="relative">
                            <button
                                onClick={() => setShowLangMenu(!showLangMenu)}
                                className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-bg-light transition-colors"
                            >
                                <img
                                    src={language === 'pt' ? 'https://flagcdn.com/br.svg' : language === 'en' ? 'https://flagcdn.com/us.svg' : 'https://flagcdn.com/es.svg'}
                                    alt={language.toUpperCase()}
                                    className="w-6 h-6 rounded-full object-cover border border-border-light shadow-sm"
                                />
                            </button>
                            {showLangMenu && (
                                <div className="absolute right-0 top-full mt-2 bg-surface-white rounded-xl shadow-xl border border-border-light py-2 min-w-[160px] z-50 animate-explosion origin-top-right">
                                    <button onClick={() => { setLanguage('pt'); setShowLangMenu(false); }} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm hover:bg-bg-light text-text-main">
                                        <img src="https://flagcdn.com/br.svg" alt="BR" className="w-5 h-5 rounded-full object-cover" />
                                        <span>Português</span>
                                    </button>
                                    <button onClick={() => { setLanguage('en'); setShowLangMenu(false); }} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm hover:bg-bg-light text-text-main">
                                        <img src="https://flagcdn.com/us.svg" alt="US" className="w-5 h-5 rounded-full object-cover" />
                                        <span>English</span>
                                    </button>
                                    <button onClick={() => { setLanguage('es'); setShowLangMenu(false); }} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm hover:bg-bg-light text-text-main">
                                        <img src="https://flagcdn.com/es.svg" alt="ES" className="w-5 h-5 rounded-full object-cover" />
                                        <span>Español</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Notification Bell */}
                        <div className="relative">
                            <button
                                onClick={() => setShowAlertas(!showAlertas)}
                                className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-bg-light transition-colors text-text-secondary hover:text-primary"
                            >
                                <span className="material-symbols-outlined">notifications</span>
                                {alertasNaoLidos > 0 && (
                                    <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-surface-white"></span>
                                )}
                            </button>

                            {/* Dropdown de Alertas */}
                            {showAlertas && (
                                <div className="fixed md:absolute inset-x-0 md:inset-x-auto md:right-0 top-20 md:top-auto md:mt-3 mx-2 md:mx-0 md:w-96 bg-surface-white border border-border-light rounded-2xl shadow-2xl z-50 overflow-hidden animate-explosion origin-top-right">
                                    <div className="flex justify-between items-center px-5 py-4 border-b border-border-light bg-bg-light/50">
                                        <span className="font-bold text-text-main">Notificações</span>
                                        {alertas.length > 0 && (
                                            <button
                                                onClick={handleMarcarTodosLidos}
                                                className="text-xs font-semibold text-primary hover:text-primary-hover hover:underline uppercase tracking-wide"
                                            >
                                                Marcar lidas
                                            </button>
                                        )}
                                    </div>
                                    <div className="max-h-[20rem] overflow-y-auto custom-scrollbar">
                                        {alertas.length === 0 ? (
                                            <div className="p-8 text-center flex flex-col items-center text-text-secondary">
                                                <div className="w-12 h-12 bg-bg-light rounded-full flex items-center justify-center mb-3">
                                                    <span className="material-symbols-outlined text-2xl text-text-secondary/50">notifications_off</span>
                                                </div>
                                                <p className="text-sm font-medium">Tudo limpo por aqui!</p>
                                            </div>
                                        ) : (
                                            alertas.map((alerta) => (
                                                <div key={alerta.id} className="p-4 border-b border-border-light last:border-b-0 hover:bg-bg-light/50 transition-colors cursor-pointer group">
                                                    <div className="flex items-start gap-3">
                                                        <div className={`mt-0.5 p-2 rounded-full shrink-0 ${alerta.tipo === 'ESTOQUE_BAIXO' ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'}`}>
                                                            <span className="material-symbols-outlined text-lg">
                                                                {alerta.tipo === 'ESTOQUE_BAIXO' ? 'inventory_2' : 'error'}
                                                            </span>
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-text-main leading-snug group-hover:text-primary transition-colors">{alerta.mensagem}</p>
                                                            <p className="text-xs text-text-secondary mt-1.5 flex items-center gap-1">
                                                                <span className="material-symbols-outlined text-[10px]">schedule</span>
                                                                {new Date(alerta.dataHora).toLocaleString('pt-BR')}
                                                            </p>
                                                        </div>
                                                        <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Content Scroll Area */}
                <main className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
                    {children}
                </main>
            </div>

            {/* Product Modal */}
            <ProductModal
                isOpen={isProductModalOpen}
                onClose={() => setIsProductModalOpen(false)}
            />
            {/* Recipe Modal */}
            <RecipeModal
                isOpen={isRecipeModalOpen}
                onClose={() => setIsRecipeModalOpen(false)}
            />
            {/* Production Modal */}
            <ProductionModal
                isOpen={isProductionModalOpen}
                onClose={() => setIsProductionModalOpen(false)}
            />
        </div>
    );
}
