'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth';
import Cookies from 'js-cookie';
import Link from 'next/link';
import FloatingSettings from '@/components/FloatingSettings';

export default function LoginPage() {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = await authService.login(username, password);
            if (data.token) {
                Cookies.set('token', data.token, { expires: 1 });
                router.push('/dashboard');
            } else {
                setError('Falha no login: Token não recebido.');
            }
        } catch (err: any) {
            console.error(err);
            setError('Credenciais inválidas ou erro no servidor.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = () => {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8081';
        window.location.href = `${backendUrl}/oauth2/authorization/google`;
    };

    // Shared Form Content Render Helper
    // Fixing focus issue: Changed from nested Component to render function
    const renderFormContent = (idPrefix: string) => (
        <>
            {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl" role="alert">
                    <span className="font-bold mr-1">Erro!</span> {error}
                </div>
            )}

            {/* Google Button */}
            <button
                onClick={handleGoogleLogin}
                className="flex w-full items-center justify-center gap-3 rounded-full border-2 border-gray-200 bg-white hover:bg-gray-50 py-3 sm:py-3.5 transition-all shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2 relative z-20"
            >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span className="text-sm sm:text-base font-semibold text-gray-700">Entrar com Google</span>
            </button>

            <div className="relative flex items-center py-1 z-0">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink-0 px-3 text-[10px] sm:text-xs font-medium text-gray-400 uppercase">Ou entre com credenciais</span>
                <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <form className="flex flex-col gap-4 sm:gap-5 relative z-10" onSubmit={handleLogin}>
                <div className="relative z-0">
                    <input
                        id={`${idPrefix}-username`}
                        type="text"
                        className="block w-full border-b-2 border-gray-200 bg-transparent px-0 pt-4 pb-1 text-sm sm:text-base text-gray-900 focus:border-primary focus:outline-none peer placeholder-transparent h-11 sm:h-12 relative z-10 pointer-events-auto"
                        placeholder="Nome de usuário"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                        required
                    />
                    <label className="absolute left-0 top-4 origin-[0] text-gray-500 text-sm sm:text-base duration-200 pointer-events-none peer-focus:-translate-y-4 peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-4 peer-[:not(:placeholder-shown)]:scale-75 z-0" htmlFor={`${idPrefix}-username`}>
                        Nome de usuário
                    </label>
                </div>

                <div className="relative z-0">
                    <input
                        id={`${idPrefix}-password`}
                        type={showPassword ? "text" : "password"}
                        className="block w-full border-b-2 border-gray-200 bg-transparent px-0 pt-4 pb-1 text-sm sm:text-base text-gray-900 focus:border-primary focus:outline-none peer placeholder-transparent h-11 sm:h-12 pr-10 relative z-10 pointer-events-auto"
                        placeholder="Senha"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <label className="absolute left-0 top-4 origin-[0] text-gray-500 text-sm sm:text-base duration-200 pointer-events-none peer-focus:-translate-y-4 peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-4 peer-[:not(:placeholder-shown)]:scale-75 z-0" htmlFor={`${idPrefix}-password`}>
                        Senha
                    </label>
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-0 top-4 text-gray-400 hover:text-primary transition-colors focus:outline-none z-20"
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                            {showPassword ? 'visibility' : 'visibility_off'}
                        </span>
                    </button>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className={`flex w-full items-center justify-center rounded-full bg-primary hover:bg-primary-hover py-3 sm:py-3.5 transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 mt-2 ${loading ? 'opacity-80 cursor-wait' : ''} relative z-20`}
                >
                    <span className="text-sm sm:text-base font-bold text-white">{loading ? 'Acessando...' : 'Acessar'}</span>
                </button>

                {/* Clarification Box */}
                <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 text-xs text-blue-800/80 leading-relaxed">
                    <p><strong>Nota:</strong> Para acessar com sua conta <strong>Google</strong> (mesma senha do email), utilize o botão "Entrar com Google" no topo.</p>
                </div>
            </form>

            <div className="text-center">
                <p className="text-xs sm:text-sm text-gray-500">
                    Ainda não tem conta?
                    <Link href="/register" className="font-bold text-primary hover:text-primary-hover transition-colors ml-1">
                        Cadastre-se
                    </Link>
                </p>
            </div>
        </>
    );

    return (
        <div className="min-h-screen min-h-[100dvh] w-full font-display text-text-main antialiased selection:bg-primary selection:text-white bg-inventory-bg">

            {/* ===== MOBILE VIEW ===== */}
            <div className="md:hidden flex flex-col min-h-screen min-h-[100dvh]">
                {/* Mobile Header (Dark) - Fixed height, responsive */}
                <div className="relative bg-inventory-bg px-5 pt-8 pb-20 sm:pt-10 sm:pb-24 overflow-hidden flex-shrink-0">
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#001d6c]/80 via-transparent to-transparent"></div>

                    {/* Floating icons - scaled for mobile */}
                    <span className="absolute text-blue-500/20 top-2 right-2 sm:top-4 sm:right-4 material-symbols-outlined" style={{ fontSize: '60px' }}>inventory_2</span>
                    <span className="absolute text-white/10 bottom-16 right-16 sm:bottom-20 sm:right-20 material-symbols-outlined" style={{ fontSize: '40px' }}>local_shipping</span>

                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="bg-blue-600/20 p-1.5 sm:p-2 rounded-lg backdrop-blur-sm border border-blue-400/30">
                                <span className="material-symbols-outlined text-white text-lg sm:text-xl">warehouse</span>
                            </div>
                            <span className="text-blue-100 font-medium tracking-wide text-[10px] sm:text-xs uppercase">Logística e Cadeia de Suprimentos</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight mb-2">Controle total do seu estoque.</h2>
                        <p className="text-blue-100/80 text-xs sm:text-sm max-w-xs leading-relaxed">Gerencie inventários, rastreie encomendas e otimize seus processos logísticos em uma única plataforma.</p>
                    </div>
                </div>

                {/* Mobile Form Card - Fills remaining space, scrollable */}
                <div className="flex-1 bg-white -mt-8 sm:-mt-10 rounded-t-[1.75rem] sm:rounded-t-[2rem] shadow-2xl px-5 sm:px-6 py-6 sm:py-8 flex flex-col gap-4 sm:gap-5 overflow-y-auto">
                    <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>conveyor_belt</span>
                            <span className="text-base sm:text-lg font-bold tracking-tight text-gray-900">Gestão Inteligente</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">Bem-vindo</h1>
                        <p className="text-gray-500 text-xs sm:text-sm">Entre com sua conta Google para acessar.</p>
                    </div>
                    {renderFormContent('mobile')}
                </div>
            </div>

            {/* ===== DESKTOP VIEW ===== */}
            <div className="hidden md:flex flex-row min-h-screen overflow-hidden">
                {/* Left Panel (Image/Branding) */}
                <div className="relative w-1/2 flex-shrink-0 bg-inventory-bg overflow-hidden flex flex-col justify-between p-16">
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
                    <div className="absolute right-0 top-0 bottom-0 w-3/4 overflow-hidden pointer-events-none">
                        <span className="material-symbols-outlined absolute text-blue-500/20 top-1/4 right-10" style={{ fontSize: '160px', transform: 'rotate(-10deg)' }}>inventory_2</span>
                        <span className="material-symbols-outlined absolute text-white/5 bottom-10 right-1/3" style={{ fontSize: '120px' }}>local_shipping</span>
                        <span className="material-symbols-outlined absolute text-blue-300/10 top-10 right-1/4" style={{ fontSize: '80px' }}>analytics</span>
                        <span className="material-symbols-outlined absolute text-white/5 top-1/2 left-10" style={{ fontSize: '64px', transform: 'rotate(15deg)' }}>qr_code_scanner</span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#001d6c] via-transparent to-transparent"></div>
                    <div className="relative z-10 mt-auto">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="bg-blue-600/20 p-2 rounded-lg backdrop-blur-sm border border-blue-400/30">
                                <span className="material-symbols-outlined text-white">warehouse</span>
                            </div>
                            <span className="text-blue-100 font-medium tracking-wide text-sm uppercase">Logística e Cadeia de Suprimentos</span>
                        </div>
                        <h2 className="text-4xl font-bold text-white leading-tight mb-4">Controle total do seu estoque.</h2>
                        <p className="text-blue-100/80 text-lg max-w-md">Gerencie inventários, rastreie encomendas e otimize seus processos logísticos em uma única plataforma.</p>
                    </div>
                </div>

                {/* Right Panel (Form) */}
                <div className="flex-1 flex items-center justify-center p-16 w-1/2 bg-surface-white">
                    <div className="w-full max-w-[420px] flex flex-col gap-8">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="material-symbols-outlined text-primary" style={{ fontSize: '32px' }}>conveyor_belt</span>
                                <span className="text-xl font-bold tracking-tight text-text-main">Gestão Inteligente</span>
                            </div>
                            <h1 className="text-3xl font-bold text-text-main leading-tight">Bem-vindo</h1>
                            <p className="text-text-secondary">Entre com sua conta Google para acessar.</p>
                        </div>
                        {renderFormContent('desktop')}
                    </div>
                </div>
            </div>
            <FloatingSettings />
        </div>
    );
}
