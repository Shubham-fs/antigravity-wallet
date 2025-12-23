'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { encryptData, decryptData, DerivedAccount, deriveAccount } from '../utils/crypto';
import { ethers } from 'ethers';

interface WalletContextType {
  mnemonic: string | null;
  account: DerivedAccount | null;
  balance: string;
  loading: boolean;
  createWallet: (mnemonic: string) => Promise<void>;
  unlockWallet: (password: string) => Promise<boolean>;
  lockWallet: () => void;
  isLocked: boolean;
  walletExists: boolean;
  refreshBalance: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: React.ReactNode }) => {
  const [mnemonic, setMnemonic] = useState<string | null>(null);
  const [account, setAccount] = useState<DerivedAccount | null>(null);
  const [loading, setLoading] = useState(false);
  const [isLocked, setIsLocked] = useState(true);
  const [walletExists, setWalletExists] = useState(false);
  const [balance, setBalance] = useState('0.0');

  // Load encrypted wallet from storage on mount
  useEffect(() => {
    const stored = localStorage.getItem('shubhx_vault');
    if (stored) {
      setWalletExists(true);
    }
  }, []);

  const refreshBalance = async () => {
    if (!account?.address) return;
    try {
      // Use Sepolia by default for now
      const provider = new ethers.JsonRpcProvider('https://rpc.sepolia.org');
      const bal = await provider.getBalance(account.address);
      setBalance(ethers.formatEther(bal));
    } catch (err) {
      console.error("Failed to fetch balance", err);
    }
  };

  useEffect(() => {
    if (account) {
      refreshBalance();
    }
  }, [account]);

  const createWallet = async (newMnemonic: string) => {
    setMnemonic(newMnemonic);
    // Note: We don't save immediately here, usually we ask for password first.
    // For flow simplicity, we'll assume we have a flow that calls `saveWallet` later
    // Or we handle it in the UI. 
    // Actually, let's keep it simple: createWallet sets the state, UI asks for password, then we lock it.

    // For now, let's just derive the first account
    const acc = deriveAccount(newMnemonic, 0);
    setAccount(acc);
    setIsLocked(false);
  };

  const lockWallet = () => {
    setMnemonic(null);
    setAccount(null);
    setIsLocked(true);
  };

  const unlockWallet = async (password: string): Promise<boolean> => {
    setLoading(true);
    try {
      const encrypted = localStorage.getItem('shubhx_vault');
      if (!encrypted) return false;

      const decryptedMnemonic = await decryptData(encrypted, password);
      setMnemonic(decryptedMnemonic);

      const acc = deriveAccount(decryptedMnemonic, 0);
      setAccount(acc);

      setIsLocked(false);
      setLoading(false);
      return true;
    } catch (error) {
      console.error("Unlock failed", error);
      setLoading(false);
      return false;
    }
  };

  return (
    <WalletContext.Provider
      value={{
        mnemonic,
        account,
        balance,
        loading,
        createWallet,
        unlockWallet,
        lockWallet,
        isLocked,
        walletExists,
        refreshBalance
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
