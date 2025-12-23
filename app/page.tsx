'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Shield, Wallet, Zap, ArrowRight, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 relative overflow-hidden">

      {/* Hero Section */}
      <div className="z-10 w-full max-w-5xl flex flex-col items-center text-center mt-20 mb-20">
        <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-sm text-purple-300">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
          </span>
          ShubhX Wallet Phase 1 Live
        </div>

        <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-8">
          <span className="bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-zinc-500">
            Secure. Fast.
          </span>
          <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
            Non-Custodial.
          </span>
        </h1>

        <p className="text-zinc-400 text-xl max-w-2xl mb-12 leading-relaxed">
          The next generation crypto wallet. Create a secure vault, manage your ETH, and explore the blockchain with a beautiful, glass-morphic interface.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Link href="/create-wallet">
            <Button size="lg" className="w-full sm:w-auto text-lg h-14 bg-gradient-to-r from-purple-600 to-pink-600 border-0 hover:opacity-90 transition-opacity">
              Create New Wallet <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/import-wallet">
            <Button variant="glass" size="lg" className="w-full sm:w-auto text-lg h-14">
              I Have A Wallet
            </Button>
          </Link>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full px-4 mb-20">
        <Card className="p-8 group hover:-translate-y-1 transition-transform">
          <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-6 text-purple-400 group-hover:bg-purple-500/20 group-hover:scale-110 transition-all">
            <Shield className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Bank-Grade Security</h3>
          <p className="text-zinc-400 leading-relaxed">
            Your private keys are encrypted locally using AES-GCM. We never store or access your funds.
          </p>
        </Card>

        <Card className="p-8 group hover:-translate-y-1 transition-transform">
          <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-6 text-blue-400 group-hover:bg-blue-500/20 group-hover:scale-110 transition-all">
            <Zap className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Lightning Fast</h3>
          <p className="text-zinc-400 leading-relaxed">
            Built on Next.js 14. Experience instant wallet creation and smooth, lag-free transactions.
          </p>
        </Card>

        <Card className="p-8 group hover:-translate-y-1 transition-transform">
          <div className="h-12 w-12 rounded-xl bg-pink-500/10 flex items-center justify-center mb-6 text-pink-400 group-hover:bg-pink-500/20 group-hover:scale-110 transition-all">
            <Wallet className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Multi-Chain Ready</h3>
          <p className="text-zinc-400 leading-relaxed">
            Currently supporting Ethereum Sepolia. Solana and other L2s coming in Phase 2.
          </p>
        </Card>
      </div>

    </main>
  );
}
