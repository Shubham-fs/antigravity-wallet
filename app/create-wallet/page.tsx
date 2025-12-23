'use client';

import { useState, useEffect } from 'react';
import { generateMnemonic } from '@/utils/crypto';
import { useWallet } from '@/components/WalletProvider';
import { useRouter } from 'next/navigation';
import { encryptData } from '@/utils/crypto';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Copy, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CreateWallet() {
  const [mnemonic, setMnemonic] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const { createWallet } = useWallet();
  const router = useRouter();

  useEffect(() => {
    const newMnemonic = generateMnemonic();
    setMnemonic(newMnemonic);
  }, []);

  const handleSave = async () => {
    if (password !== confirmPassword) return; // Should visually error too

    setLoading(true);
    try {
      const encrypted = await encryptData(mnemonic, password);
      localStorage.setItem('shubhx_vault', encrypted);
      await createWallet(mnemonic);

      // Success Animation delay
      setTimeout(() => router.push('/dashboard'), 1000);
    } catch (e) {
      console.error(e);
      alert("Failed to secure wallet");
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(mnemonic);
    // Add toast here ideally
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600 mb-2">
            {step === 1 ? 'Secret Recovery Phrase' : 'Secure Your Vault'}
          </h1>
          <p className="text-zinc-400">
            {step === 1
              ? 'Write down these 12 words. This is the only way to recover your account.'
              : 'Set a strong password to encrypt your keys on this device.'}
          </p>
        </div>

        <Card className="p-8">
          {step === 1 && (
            <>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-8">
                {mnemonic.split(' ').map((word, i) => (
                  <div key={i} className="bg-white/5 border border-white/10 p-2 rounded-lg text-center relative group hover:bg-white/10 transition-colors">
                    <span className="absolute top-1 left-2 text-[10px] text-zinc-500">{i + 1}</span>
                    <span className="text-sm font-mono text-zinc-200">{word}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="secondary" onClick={copyToClipboard} className="flex-1">
                  <Copy className="mr-2 h-4 w-4" /> Copy Phrase
                </Button>
                <Button className="flex-1" onClick={() => setStep(2)}>
                  I Saved It <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-zinc-400">Setup Password</label>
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
                  className="w-full"
                  size="lg"
                  onClick={handleSave}
                  isLoading={loading}
                  disabled={!password || password !== confirmPassword || password.length < 6}
                >
                  {loading ? 'Securing Vault...' : 'Create Wallet'}
                </Button>
              </div>

              {password && password !== confirmPassword && (
                <p className="text-red-400 text-sm text-center">Passwords do not match</p>
              )}
            </div>
          )}
        </Card>
      </motion.div>
    </main>
  );
}
