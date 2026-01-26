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
        // Redireciona para o endpoint OAuth2 do backend
        const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';
        window.location.href = `${backendUrl}/oauth2/authorization/google`;
    };

    return (
        <div className="min-h-screen w-full flex flex-col lg:flex-row overflow-hidden font-display text-text-main antialiased selection:bg-primary selection:text-white bg-background-light">
            <div className="relative w-full h-64 lg:h-auto lg:w-1/2 flex-shrink-0 bg-inventory-bg overflow-hidden flex flex-col justify-between p-8 lg:p-16">
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
                <div className="absolute right-0 top-0 bottom-0 w-full lg:w-3/4 overflow-hidden pointer-events-none">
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
                    <h2 className="text-3xl lg:text-4xl font-bold text-white leading-tight mb-4">Controle total do seu estoque.</h2>
                    <p className="text-blue-100/80 text-lg max-w-md">Gerencie inventários, rastreie encomendas e otimize seus processos logísticos em uma única plataforma.</p>
                </div>
            </div>

            <div className="flex-1 flex items-center justify-center p-6 sm:p-12 lg:p-16 w-full lg:w-1/2 bg-surface-white">
                <div className="w-full max-w-[420px] flex flex-col gap-8">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="material-symbols-outlined text-primary" style={{ fontSize: '32px' }}>conveyor_belt</span>
                            <span className="text-xl font-bold tracking-tight text-text-main">Gestão Inteligente</span>
                        </div>
                        <h1 className="text-3xl font-bold text-text-main leading-tight">Bem-vindo</h1>
                        <p className="text-text-secondary">Entre com sua conta Google para acessar.</p>
                    </div>

                    {error && (
                        <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg animate-pulse" role="alert">
                            <span className="font-bold mr-1">Erro!</span> {error}
                        </div>
                    )}

                    {/* Botão de Login com Google */}
                    <button
                        onClick={handleGoogleLogin}
                        className="flex w-full items-center justify-center gap-3 rounded-lg border-2 border-gray-200 bg-white hover:bg-gray-50 py-3.5 transition-all shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        <span className="text-base font-semibold text-gray-700">Entrar com Google</span>
                    </button>

                    <div className="relative flex items-center py-2">
                        <div className="flex-grow border-t border-border-light"></div>
                        <span className="flex-shrink-0 px-4 text-xs font-medium text-text-secondary uppercase">Ou entre com credenciais</span>
                        <div className="flex-grow border-t border-border-light"></div>
                    </div>

                    <form className="flex flex-col gap-6" onSubmit={handleLogin}>
                        <div className="relative">
                            <input
                                id="username"
                                type="text"
                                className="floating-input block w-full border-b-2 border-border-light bg-transparent px-0 pt-4 pb-1 text-base text-text-main focus:border-primary focus:outline-none focus:ring-0 peer placeholder-transparent h-12"
                                placeholder="Nome de usuário"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                autoComplete="username"
                                required
                            />
                            <label className="absolute left-0 top-4 origin-[0] -translate-y-0 scale-100 text-text-secondary duration-200 pointer-events-none" htmlFor="username">
                                Nome de usuário
                            </label>
                        </div>

                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                className="floating-input block w-full border-b-2 border-border-light bg-transparent px-0 pt-4 pb-1 text-base text-text-main focus:border-primary focus:outline-none focus:ring-0 peer placeholder-transparent h-12 pr-10"
                                placeholder="Senha"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <label className="absolute left-0 top-4 origin-[0] -translate-y-0 scale-100 text-text-secondary duration-200 pointer-events-none" htmlFor="password">
                                Senha
                            </label>
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-0 top-4 text-text-secondary hover:text-primary transition-colors focus:outline-none"
                            >
                                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                                    {showPassword ? 'visibility' : 'visibility_off'}
                                </span>
                            </button>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`flex w-full items-center justify-center rounded-lg bg-gray-600 hover:bg-gray-700 py-3 transition-all shadow-sm hover:shadow focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 ${loading ? 'opacity-80 cursor-wait' : ''}`}
                        >
                            <span className="text-base font-medium text-white">{loading ? 'Acessando...' : 'Acessar com credenciais'}</span>
                        </button>
                    </form>

                    <div className="text-center mt-4">
                        <p className="text-sm text-text-secondary">
                            Ainda não tem conta?
                            <Link href="/register" className="font-bold text-primary hover:text-primary-hover transition-colors ml-1">
                                Cadastre-se
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
            <FloatingSettings />
        </div>
    );
}

