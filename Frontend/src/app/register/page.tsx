'use client';

import { useState } from 'react';
import Link from 'next/link';
import FloatingSettings from '@/components/FloatingSettings';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        fullname: '',
        age: '',
        phone: '',
        email: '',
        password: '',
        confirm_password: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id.split('-')[1] || e.target.id]: e.target.value });
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Register data:', formData);
        alert('Funcionalidade de cadastro em desenvolvimento. (Frontend Only)');
    };

    // Shared Form Content Render Helper
    // Fixing focus issue: Changed from nested Component to render function
    const renderFormContent = (idPrefix: string) => (
        <form className="flex flex-col gap-4 sm:gap-5" onSubmit={handleRegister}>
            <div className="relative">
                <input
                    id={`${idPrefix}-fullname`}
                    type="text"
                    className="block w-full border-b-2 border-gray-200 bg-transparent px-0 pt-4 pb-1 text-sm sm:text-base text-gray-900 focus:border-primary focus:outline-none peer placeholder-transparent h-11 sm:h-12"
                    placeholder="Nome Completo"
                    value={formData.fullname}
                    onChange={handleChange}
                    autoComplete="off"
                />
                <label className="absolute left-0 top-4 origin-[0] text-gray-500 text-sm sm:text-base duration-200 pointer-events-none peer-focus:-translate-y-4 peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-4 peer-[:not(:placeholder-shown)]:scale-75" htmlFor={`${idPrefix}-fullname`}>
                    Nome completo
                </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="relative">
                    <input
                        id={`${idPrefix}-age`}
                        type="number"
                        min="18"
                        className="block w-full border-b-2 border-gray-200 bg-transparent px-0 pt-4 pb-1 text-sm sm:text-base text-gray-900 focus:border-primary focus:outline-none peer placeholder-transparent h-11 sm:h-12"
                        placeholder="Idade"
                        value={formData.age}
                        onChange={handleChange}
                        autoComplete="off"
                    />
                    <label className="absolute left-0 top-4 origin-[0] text-gray-500 text-sm sm:text-base duration-200 pointer-events-none peer-focus:-translate-y-4 peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-4 peer-[:not(:placeholder-shown)]:scale-75" htmlFor={`${idPrefix}-age`}>
                        Idade
                    </label>
                </div>
                <div className="relative">
                    <input
                        id={`${idPrefix}-phone`}
                        type="tel"
                        className="block w-full border-b-2 border-gray-200 bg-transparent px-0 pt-4 pb-1 text-sm sm:text-base text-gray-900 focus:border-primary focus:outline-none peer placeholder-transparent h-11 sm:h-12"
                        placeholder="Celular"
                        value={formData.phone}
                        onChange={handleChange}
                        autoComplete="off"
                    />
                    <label className="absolute left-0 top-4 origin-[0] text-gray-500 text-sm sm:text-base duration-200 pointer-events-none peer-focus:-translate-y-4 peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-4 peer-[:not(:placeholder-shown)]:scale-75" htmlFor={`${idPrefix}-phone`}>
                        Celular
                    </label>
                </div>
            </div>

            <div className="relative">
                <input
                    id={`${idPrefix}-email`}
                    type="email"
                    className="block w-full border-b-2 border-gray-200 bg-transparent px-0 pt-4 pb-1 text-sm sm:text-base text-gray-900 focus:border-primary focus:outline-none peer placeholder-transparent h-11 sm:h-12"
                    placeholder="E-mail"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="off"
                />
                <label className="absolute left-0 top-4 origin-[0] text-gray-500 text-sm sm:text-base duration-200 pointer-events-none peer-focus:-translate-y-4 peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-4 peer-[:not(:placeholder-shown)]:scale-75" htmlFor={`${idPrefix}-email`}>
                    Email
                </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="relative">
                    <input
                        id={`${idPrefix}-password`}
                        type="password"
                        className="block w-full border-b-2 border-gray-200 bg-transparent px-0 pt-4 pb-1 text-sm sm:text-base text-gray-900 focus:border-primary focus:outline-none peer placeholder-transparent h-11 sm:h-12"
                        placeholder="Senha"
                        value={formData.password}
                        onChange={handleChange}
                    />
                    <label className="absolute left-0 top-4 origin-[0] text-gray-500 text-sm sm:text-base duration-200 pointer-events-none peer-focus:-translate-y-4 peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-4 peer-[:not(:placeholder-shown)]:scale-75" htmlFor={`${idPrefix}-password`}>
                        Senha
                    </label>
                </div>
                <div className="relative">
                    <input
                        id={`${idPrefix}-confirm_password`}
                        type="password"
                        className="block w-full border-b-2 border-gray-200 bg-transparent px-0 pt-4 pb-1 text-sm sm:text-base text-gray-900 focus:border-primary focus:outline-none peer placeholder-transparent h-11 sm:h-12"
                        placeholder="Confirmar senha"
                        value={formData.confirm_password}
                        onChange={handleChange}
                    />
                    <label className="absolute left-0 top-4 origin-[0] text-gray-500 text-sm sm:text-base duration-200 pointer-events-none peer-focus:-translate-y-4 peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-4 peer-[:not(:placeholder-shown)]:scale-75" htmlFor={`${idPrefix}-confirm_password`}>
                        Confirmar
                    </label>
                </div>
            </div>

            <div className="pt-2">
                <button
                    type="submit"
                    className="flex w-full items-center justify-center rounded-full bg-primary hover:bg-primary-hover py-3 sm:py-3.5 transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 group"
                >
                    <span className="text-sm sm:text-base font-bold text-white">Cadastrar</span>
                    <span className="material-symbols-outlined ml-2 text-white group-hover:translate-x-1 transition-transform" style={{ fontSize: '18px' }}>person_add</span>
                </button>
            </div>
        </form>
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
                        <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight mb-2">Comece a otimizar sua gestão.</h2>
                        <p className="text-blue-100/80 text-xs sm:text-sm max-w-xs leading-relaxed">Junte-se a milhares de empresas que transformaram sua logística.</p>
                    </div>
                </div>

                {/* Mobile Form Card - Fills remaining space, scrollable */}
                <div className="flex-1 bg-white -mt-8 sm:-mt-10 rounded-t-[1.75rem] sm:rounded-t-[2rem] shadow-2xl px-5 sm:px-6 py-6 sm:py-8 flex flex-col gap-4 sm:gap-5 overflow-y-auto">
                    <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>conveyor_belt</span>
                            <span className="text-base sm:text-lg font-bold tracking-tight text-gray-900">Gestão Inteligente</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">Crie sua conta</h1>
                        <p className="text-gray-500 text-xs sm:text-sm">Preencha os dados abaixo para começar.</p>
                    </div>
                    {renderFormContent('mobile')}
                    <div className="text-center pb-2">
                        <p className="text-xs sm:text-sm text-gray-500">
                            Já possui uma conta?
                            <Link href="/login" className="font-bold text-primary hover:text-primary-hover transition-colors ml-1">
                                Entrar
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            {/* ===== DESKTOP VIEW ===== */}
            <div className="hidden md:flex flex-row h-screen overflow-hidden">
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
                        <h2 className="text-4xl font-bold text-white leading-tight mb-4">Comece a otimizar sua gestão hoje.</h2>
                        <p className="text-blue-100/80 text-lg max-w-md">Junte-se a milhares de empresas que transformaram sua logística com nossa plataforma.</p>
                    </div>
                </div>

                {/* Right Panel (Form) */}
                <div className="flex-1 flex flex-col items-center justify-center p-16 w-1/2 bg-surface-white overflow-y-auto custom-scrollbar">
                    <div className="w-full max-w-[500px] flex flex-col gap-8 my-auto">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="material-symbols-outlined text-primary" style={{ fontSize: '32px' }}>conveyor_belt</span>
                                <span className="text-xl font-bold tracking-tight text-text-main">Gestão Inteligente</span>
                            </div>
                            <h1 className="text-3xl font-bold text-text-main leading-tight">Crie sua conta</h1>
                            <p className="text-text-secondary">Preencha os dados abaixo para começar.</p>
                        </div>

                        {renderFormContent('desktop')}

                        <div className="relative flex items-center py-2">
                            <div className="flex-grow border-t border-border-light"></div>
                            <span className="flex-shrink-0 px-4 text-xs font-medium text-text-secondary uppercase">Já possui uma conta?</span>
                            <div className="flex-grow border-t border-border-light"></div>
                        </div>

                        <div className="text-center">
                            <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-full border border-transparent bg-blue-50 px-6 py-2.5 text-sm font-bold text-primary hover:bg-blue-100 transition-colors w-full sm:w-auto">
                                Retornar ao Login
                                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>login</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            <FloatingSettings />
        </div>
    );
}
