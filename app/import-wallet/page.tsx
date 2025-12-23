'use client';

import { useState } from 'react';
import { validateMnemonic, encryptData } from '@/utils/crypto';
import { useWallet } from '@/components/WalletProvider';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { motion } from 'framer-motion';

export default function ImportWallet() {
  const [mnemonic, setMnemonic] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const { createWallet } = useWallet();
  const router = useRouter();

  const handleImport = () => {
    if (!validateMnemonic(mnemonic.trim())) {
      alert("Invalid Mnemonic Phrase"); // TODO: Better UI feedback
      return;
    }
    setStep(2);
  };

  const handleSave = async () => {
    if (password !== confirmPassword) return;

    setLoading(true);
    try {
      const encrypted = await encryptData(mnemonic.trim(), password);
      localStorage.setItem('shubhx_vault', encrypted);
      await createWallet(mnemonic.trim());
      setTimeout(() => router.push('/dashboard'), 1000);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Import Wallet</h1>
          <p className="text-zinc-400">Restore your vault using your Secret Recovery Phrase.</p>
        </div>

        <Card className="p-8">
          {step === 1 && (
            <div className="space-y-6">
              <textarea
                className="w-full h-40 bg-white/5 border border-white/10 rounded-xl p-4 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none font-mono text-sm leading-relaxed"
                placeholder="Enter your 12 or 24 words separated by spaces..."
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
              />
              <Button className="w-full" size="lg" onClick={handleImport} disabled={!mnemonic}>
                Continue
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-zinc-400">Set New Password</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-zinc-400">Confirm Password</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <div className="pt-4">
                <Button
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 border-0"
                  size="lg"
                  onClick={handleSave}
                  isLoading={loading}
                  disabled={!password || password !== confirmPassword || password.length < 6}
                >
                  {loading ? 'Importing Vault...' : 'Import & Secure'}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </motion.div>
    </main>
  );
}
