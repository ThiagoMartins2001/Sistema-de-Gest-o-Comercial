'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';

function AuthCallbackContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const token = searchParams.get('token');
        const errorParam = searchParams.get('error');

        if (errorParam) {
            setError('Falha na autenticação com Google. Tente novamente.');
            setTimeout(() => router.push('/login'), 3000);
            return;
        }

        if (token) {
            Cookies.set('token', token, { expires: 1 });
            router.push('/dashboard');
        } else {
            setError('Token não recebido. Redirecionando...');
            setTimeout(() => router.push('/login'), 2000);
        }
    }, [searchParams, router]);

    return (
        <div className="text-center p-8 bg-white rounded-xl shadow-lg max-w-md">
            {error ? (
                <>
                    <span className="material-symbols-outlined text-red-500 text-5xl mb-4">error</span>
                    <h1 className="text-xl font-bold text-red-600 mb-2">Erro na Autenticação</h1>
                    <p className="text-gray-600">{error}</p>
                </>
            ) : (
                <>
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
                    <h1 className="text-xl font-bold text-gray-800 mb-2">Autenticando...</h1>
                    <p className="text-gray-600">Aguarde enquanto processamos seu login.</p>
                </>
            )}
        </div>
    );
}

function LoadingFallback() {
    return (
        <div className="text-center p-8 bg-white rounded-xl shadow-lg max-w-md">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
            <h1 className="text-xl font-bold text-gray-800 mb-2">Carregando...</h1>
        </div>
    );
}

export default function AuthCallbackPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background-light">
            <Suspense fallback={<LoadingFallback />}>
                <AuthCallbackContent />
            </Suspense>
        </div>
    );
}

