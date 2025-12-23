'use client';

import { useEffect, useState } from 'react';
import { useWallet } from '@/components/WalletProvider';
import { useRouter } from 'next/navigation';
import { sendTransaction, validateAddress } from '@/utils/ethereum';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Copy, RefreshCw, Send, CheckCircle, ExternalLink, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { account, balance, refreshBalance, lockWallet } = useWallet();
  const router = useRouter();

  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [txHash, setTxHash] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!account) {
      router.push('/');
    }
  }, [account, router]);

  if (!account) return null;

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshBalance();
    setRefreshing(false);
  };

  const handleSend = async () => {
    setError('');
    setTxHash('');

    // Basic validations
    if (!recipient || !amount) {
      setError('Please fill all fields');
      return;
    }
    if (!validateAddress(recipient)) {
      setError('Invalid Ethereum address');
      return;
    }

    setIsLoading(true);
    try {
      const hash = await sendTransaction(account, recipient, amount);
      setTxHash(hash);
      setAmount('');
      setRecipient('');
      setTimeout(refreshBalance, 5000);
    } catch (err: any) {
      setError(err.message || "Transaction failed");
    } finally {
      setIsLoading(false);
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(account.address);
    // Small visual feedback could simply be implemented with a temporary state
  };

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Navbar */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col md:flex-row justify-between items-center gap-4 bg-black/20 backdrop-blur-xl border border-white/5 p-4 rounded-2xl"
        >
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg"></div>
            <span className="font-bold text-xl">ShubhX</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs border border-purple-500/20">
              Sepolia Testnet
            </span>
            <Button variant="ghost" size="sm" onClick={() => { lockWallet(); router.push('/'); }}>
              <LogOut className="h-4 w-4 mr-2" /> Lock
            </Button>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Balance Card Section */}
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="h-full p-8 relative overflow-hidden flex flex-col justify-between min-h-[400px]">
              {/* Decorative Background */}
              <div className="absolute -top-32 -right-32 w-64 h-64 bg-purple-600/20 blur-[100px] rounded-full"></div>
              <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-blue-600/20 blur-[100px] rounded-full"></div>

              <div>
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <p className="text-zinc-400 text-sm mb-1">Total Balance</p>
                    <div className="flex items-baseline gap-2">
                      <h2 className="text-5xl md:text-6xl font-bold tracking-tighter text-white">
                        {parseFloat(balance).toFixed(4)}
                      </h2>
                      <span className="text-2xl text-zinc-500 font-medium">ETH</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleRefresh}
                    className={`${refreshing ? 'animate-spin' : ''}`}
                  >
                    <RefreshCw className="h-5 w-5" />
                  </Button>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-md">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Address</span>
                    <button onClick={copyAddress} className="text-xs text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1">
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  </div>
                  <p className="font-mono text-sm text-zinc-300 break-all">
                    {account.address}
                  </p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <Button className="w-full bg-white text-black hover:bg-zinc-200">
                  <Send className="h-4 w-4 mr-2" /> Receive
                </Button>
                <Button variant="secondary" className="w-full hover:bg-white/10">
                  History
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Send Functionality */}
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-full p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">Send Transaction</h2>
                <p className="text-zinc-400 text-sm">Transfer ETH securely to any address.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">Recipient Address</label>
                  <Input
                    placeholder="0x..."
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">Amount (ETH)</label>
                  <div className="relative">
                    <Input
                      type="number"
                      placeholder="0.0"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="pr-16"
                    />
                    <span className="absolute right-4 top-3 text-zinc-500 text-sm font-medium">ETH</span>
                  </div>
                  <div className="flex justify-between text-xs text-zinc-500 px-1">
                    <span>Available: {parseFloat(balance).toFixed(4)} ETH</span>
                    <button
                      onClick={() => setAmount((parseFloat(balance) - 0.0001).toFixed(4))}
                      className="text-purple-400 hover:text-purple-300"
                    >
                      Max
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                {txHash && (
                  <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2 font-bold">
                      <CheckCircle className="h-4 w-4" /> Transaction Sent
                    </div>
                    <a
                      href={`https://sepolia.etherscan.io/tx/${txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs underline hover:text-green-300 flex items-center gap-1"
                    >
                      View on Explorer <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

                <div className="pt-4">
                  <Button
                    className="w-full h-12 text-lg bg-gradient-to-r from-purple-600 to-pink-600 border-0"
                    onClick={handleSend}
                    isLoading={isLoading}
                    disabled={!recipient || !amount}
                  >
                    {isLoading ? 'Processing...' : 'Send ETH'}
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
