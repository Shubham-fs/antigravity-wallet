import { ethers } from 'ethers';
import { DerivedAccount } from './crypto';

// Default to Sepolia
const PROVIDER_URL = 'https://rpc.sepolia.org';

export const getProvider = () => {
  return new ethers.JsonRpcProvider(PROVIDER_URL);
};

export const fetchBalance = async (address: string): Promise<string> => {
  try {
    const provider = getProvider();
    const balance = await provider.getBalance(address);
    return ethers.formatEther(balance);
  } catch (error) {
    console.error("Error fetching balance:", error);
    throw error;
  }
};

export const validateAddress = (address: string): boolean => {
  return ethers.isAddress(address);
};

export const sendTransaction = async (
  account: DerivedAccount,
  to: string,
  amount: string
): Promise<string> => {
  try {
    const provider = getProvider();
    const wallet = new ethers.Wallet(account.privateKey, provider);

    // Validate
    if (!validateAddress(to)) {
      throw new Error("Invalid recipient address");
    }

    // Create tx
    const tx = {
      to,
      value: ethers.parseEther(amount)
    };

    // Send
    const response = await wallet.sendTransaction(tx);
    return response.hash;
  } catch (error) {
    console.error("Transaction Error:", error);
    throw error;
  }
};
