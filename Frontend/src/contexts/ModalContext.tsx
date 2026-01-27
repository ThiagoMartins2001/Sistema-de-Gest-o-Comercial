'use client';

import React, { createContext, useContext, useState } from 'react';

interface ModalContextData {
    isProductModalOpen: boolean;
    openProductModal: () => void;
    closeProductModal: () => void;
    isRecipeModalOpen: boolean;
    openRecipeModal: () => void;
    closeRecipeModal: () => void;
    isProductionModalOpen: boolean;
    openProductionModal: () => void;
    closeProductionModal: () => void;
}

const ModalContext = createContext<ModalContextData>({} as ModalContextData);

export function ModalProvider({ children }: { children: React.ReactNode }) {
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
    const [isProductionModalOpen, setIsProductionModalOpen] = useState(false);

    const openProductModal = () => setIsProductModalOpen(true);
    const closeProductModal = () => setIsProductModalOpen(false);

    const openRecipeModal = () => setIsRecipeModalOpen(true);
    const closeRecipeModal = () => setIsRecipeModalOpen(false);

    const openProductionModal = () => setIsProductionModalOpen(true);
    const closeProductionModal = () => setIsProductionModalOpen(false);

    return (
        <ModalContext.Provider value={{
            isProductModalOpen, openProductModal, closeProductModal,
            isRecipeModalOpen, openRecipeModal, closeRecipeModal,
            isProductionModalOpen, openProductionModal, closeProductionModal
        }}>
            {children}
        </ModalContext.Provider>
    );
}

export const useModal = () => useContext(ModalContext);
