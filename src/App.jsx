import "tailwindcss"
import React,{ useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import {useEffect} from 'react'
import {ethers} from 'ethers'
import './App.css'
import CampaignsList from "./components/CampaignsList"

const crowdFundingABI={
  abi: [
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "id",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "owner",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "targetAmount",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "deadline",
          "type": "uint256"
        }
      ],
      "name": "CampaignCreated",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "campaignId",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "contributor",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        }
      ],
      "name": "ContributionMade",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "campaignId",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "recipient",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        }
      ],
      "name": "FundsWithdrawn",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "campaignId",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "contributor",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        }
      ],
      "name": "RefundIssued",
      "type": "event"
    },
    {
      "inputs": [],
      "name": "campaignCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "campaigns",
      "outputs": [
        {
          "internalType": "address payable",
          "name": "owner",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "description",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "targetAmount",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "deadline",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "amountCollected",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "contributorsCount",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "isActive",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_id",
          "type": "uint256"
        }
      ],
      "name": "contribute",
      "outputs": [],
      "stateMutability": "payable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "_owner",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "_title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_description",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "_targetAmount",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "_deadline",
          "type": "uint256"
        }
      ],
      "name": "createCampaign",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_id",
          "type": "uint256"
        }
      ],
      "name": "getCampaign",
      "outputs": [
        {
          "internalType": "address",
          "name": "owner",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "title",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "description",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "targetAmount",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "deadline",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "amountCollected",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "contributorsCount",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "isActive",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getCampaigns",
      "outputs": [
        {
          "internalType": "uint256[]",
          "name": "",
          "type": "uint256[]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_id",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "_contributor",
          "type": "address"
        }
      ],
      "name": "getContributorAmount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "numberOfCampaigns",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_id",
          "type": "uint256"
        }
      ],
      "name": "refund",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_id",
          "type": "uint256"
        }
      ],
      "name": "withdrawFunds",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ]
}

const contractAddress="0x5FbDB2315678afecb367f032d93F642f64180aa3"

function App() {
  const [walletAddress,setWalletAddress]=useState(null);
  const [isConnecting,setIsConnecting]=useState(false);
  const [crowdFundContract,setCrowdFundContract]=useState(null)
  const [numberOfCampaigns,setNumberOfCampaigns]=useState(0)
  const [contractError,setContractError]=useState('')

  const [title,setTitle]=useState('')
  const [description,setDescription]=useState('')
  const [targetAmount,setTargetAmount]=useState('')
  const [deadline,setDeadline]=useState('')

  const [currentView,setCurrentView]=useState('create')

  // Add network check function
  const checkNetwork = async () => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      console.log('Connected to network:', network.name, 'Chain ID:', network.chainId);
      
      // Check if you're on the right network (adjust chainId as needed)
      // 31337n for Hardhat local, 1337n for Ganache, 1n for Ethereum mainnet
      const expectedChainId = 31337n; // Hardhat local network
      
      if (network.chainId !== expectedChainId) {
        const errorMsg = `Wrong network. Expected chain ID ${expectedChainId}, got ${network.chainId}. Please switch to the correct network.`;
        setContractError(errorMsg);
        console.error(errorMsg);
        return false;
      }
      
      setContractError(''); // Clear network errors if on correct network
      return true;
    } catch (error) {
      console.error('Network check failed:', error);
      const errorMsg = `Network check failed: ${error.message}`;
      setContractError(errorMsg);
      return false;
    }
  };

  const connectWallet=async()=>{
    setIsConnecting(true);
    if(typeof window.ethereum!=='undefined'){
      try {
        const accounts=await window.ethereum.request({method:'eth_requestAccounts'})
        setWalletAddress(accounts[0])
        console.log("Wallet Connected",accounts[0]);
        
        // Check network after connecting
        await checkNetwork();
        
      } catch (error) {
        console.error('User denied account access or another error occurred:', error);
        setWalletAddress(null);
        setContractError(`Wallet connection failed: ${error.message}`);
      }
    }else{
      console.error('MetaMask not found. Please install a wallet extension.');
      setContractError('MetaMask not found. Please install a wallet extension to use this dApp.');
    }
    setIsConnecting(false);
  }

  useEffect(()=>{
    const initializeContract=async()=>{
      if(walletAddress){
        try {
          const provider=new ethers.BrowserProvider(window.ethereum)
          const signer=await provider.getSigner()
          
          // Check if contract exists at the address
          console.log('Checking contract at address:', contractAddress);
          const code = await provider.getCode(contractAddress);
          
          if(code === '0x') {
            const errorMsg = `Contract not found at address ${contractAddress}. Please verify:
            1. Contract is deployed
            2. You're on the correct network
            3. Contract address is correct`;
            setContractError(errorMsg);
            console.error('Contract not deployed at address:', contractAddress);
            setCrowdFundContract(null);
            return;
          }

          console.log('Contract bytecode found, creating contract instance...');
          const contract=new ethers.Contract(contractAddress,crowdFundingABI.abi,signer)
          setCrowdFundContract(contract)
          console.log('CrowdFund contract instance created:', contract);

          // Test the contract by calling numberOfCampaigns
          try {
            console.log('Testing contract call to numberOfCampaigns...');
            const count = await contract.numberOfCampaigns();
            const countNumber = Number(count);
            setNumberOfCampaigns(countNumber);
            console.log('Contract call successful. Current campaign count:', countNumber);
            setContractError(''); // Clear any previous errors
          } catch (callError) {
            console.error('Error calling numberOfCampaigns:', callError);
            const errorMsg = `Contract call failed: ${callError.message}. This might indicate:
            1. Wrong ABI
            2. Function doesn't exist
            3. Contract is not responding`;
            setContractError(errorMsg);
            setCrowdFundContract(null);
          }

        } catch (error) {
          console.error("Failed to initialize contract:", error);
          setContractError(`Contract initialization failed: ${error.message}`);
          setCrowdFundContract(null);
        }
      }
    }
    initializeContract()
  },[walletAddress])

  useEffect(()=>{
    const checkWalletConnection=async()=>{
      if(typeof window.ethereum!=='undefined'){
        try {
          const accounts=await window.ethereum.request({method:'eth_accounts'})
          if(accounts.length>0){
            setWalletAddress(accounts[0]);
            console.log('Previously connected wallet found:', accounts[0]);
          }
        } catch (error) {
          console.error('Error checking wallet connection:', error);
        }
      }
    }
    checkWalletConnection();
  },[])

  const handleSubmit=async(event)=>{
    event.preventDefault()
    
    if(!crowdFundContract){
      alert('Contract not initialized. Please connect your wallet and ensure you\'re on the right network.')
      return;
    }

    if(!title.trim() || !description.trim() || !targetAmount || !deadline) {
      alert('Please fill in all fields')
      return;
    }

    if(Number(targetAmount) <= 0) {
      alert('Target amount must be greater than 0')
      return;
    }

    if(Number(deadline) <= 0) {
      alert('Deadline must be greater than 0 days')
      return;
    }

    try {
      // Verify contract is still accessible before transaction
      console.log('Verifying contract accessibility...');
      const currentCount = await crowdFundContract.numberOfCampaigns();
      console.log('Pre-transaction campaign count:', Number(currentCount));

      const deadlineTimestamp = Math.floor(Date.now() / 1000) + (Number(deadline) * 24 * 60 * 60);
      const targetWei = ethers.parseEther(targetAmount);

      console.log("Creating campaign with:", {
        owner: walletAddress,
        title,
        description,
        targetAmount: targetWei.toString(),
        deadline: deadlineTimestamp,
        deadlineDays: deadline
      });

      // Estimate gas before sending transaction
      try {
        const gasEstimate = await crowdFundContract.createCampaign.estimateGas(
          walletAddress,
          title,
          description,
          targetWei,
          deadlineTimestamp
        );
        console.log('Estimated gas:', gasEstimate.toString());
      } catch (gasError) {
        console.warn('Gas estimation failed:', gasError.message);
      }

      const createCampaign=await crowdFundContract.createCampaign(
        walletAddress,
        title,
        description,
        targetWei,
        deadlineTimestamp
      )
      
      console.log("Transaction sent:", createCampaign.hash);
      console.log("Waiting for confirmation...");
      
      const receipt = await createCampaign.wait()
      console.log("Transaction confirmed:", receipt);
      
      alert('Campaign created successfully!')
      
      // Reset form
      setDeadline('')
      setDescription('')
      setTitle('')
      setTargetAmount('')

      // Update campaign count
      const newCount = await crowdFundContract.numberOfCampaigns();
      const newCountNumber = Number(newCount);
      console.log('New campaign count:', newCountNumber);
      setNumberOfCampaigns(newCountNumber)
      setCurrentView('view')

    } catch (error) {
      console.error("Failed to create campaign:", error);
      
      let errorMessage = 'Failed to create campaign: ';
      if(error.code === 'ACTION_REJECTED') {
        errorMessage += 'Transaction was rejected by user';
      } else if(error.code === 'INSUFFICIENT_FUNDS') {
        errorMessage += 'Insufficient funds for gas';
      } else if(error.reason) {
        errorMessage += error.reason;
      } else {
        errorMessage += error.message;
      }
      
      alert(errorMessage);
    }
  }

  const refreshContractData = async () => {
    if(crowdFundContract) {
      try {
        const count = await crowdFundContract.numberOfCampaigns();
        setNumberOfCampaigns(Number(count));
        console.log('Refreshed campaign count:', Number(count));
      } catch (error) {
        console.error('Failed to refresh contract data:', error);
      }
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen min-w-screen bg-slate-900 text-white p-4 font-sans relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-full h-96 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute bottom-1/4 right-1/4 w-full h-96 bg-indigo-500 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      
      <div className="z-10 relative p-1 rounded-3xl shadow-2xl bg-gradient-to-br from-slate-700/50 via-slate-800/50 to-slate-700/50 transform transition-all duration-500 hover:scale-[1.01] hover:shadow-purple-500/30 group">
        <div className="p-8 rounded-3xl bg-slate-900/60 backdrop-blur-lg flex flex-col items-center justify-center space-y-8 min-w-[320px] transition-all duration-500 group-hover:scale-[0.98]">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 drop-shadow-md tracking-wider">
            Decentralized CrowdFunding
          </h1>

          {/* Error Display */}
          {contractError && (
            <div className="bg-red-500/20 border border-red-500 text-red-300 p-4 rounded-lg mb-4 max-w-lg text-center">
              <h3 className="font-bold mb-2">⚠️ Contract Error:</h3>
              <p className="text-sm whitespace-pre-line">{contractError}</p>
              <div className="flex justify-center gap-2 mt-3">
                <button 
                  onClick={() => setContractError('')}
                  className="text-xs underline hover:no-underline"
                >
                  Dismiss
                </button>
                <button 
                  onClick={checkNetwork}
                  className="text-xs underline hover:no-underline"
                >
                  Check Network
                </button>
                <button 
                  onClick={refreshContractData}
                  className="text-xs underline hover:no-underline"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Contract Status */}
          {walletAddress && (
            <div className="text-center space-y-2">
              <p className="text-sm text-gray-400">Contract: {contractAddress}</p>
              <p className="text-sm">
                Status: {crowdFundContract ? (
                  <span className="text-green-400">✅ Connected</span>
                ) : (
                  <span className="text-red-400">❌ Not Connected</span>
                )}
              </p>
            </div>
          )}

          {walletAddress && (
            <div className="flex space-x-4">
              <button
                onClick={() => setCurrentView('create')}
                className={`px-4 py-2 rounded-full font-semibold transition-colors ${
                  currentView === 'create' ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-purple-500'
                }`}
              >
                Create Campaign
              </button>
              <button
                onClick={() => setCurrentView('view')}
                className={`px-4 py-2 rounded-full font-semibold transition-colors ${
                  currentView === 'view' ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-purple-500'
                }`}
              >
                View Campaigns
              </button>
            </div>
          )}

          {walletAddress ? (
            <div className="flex flex-col items-center space-y-4 w-full">
              <p className="text-lg font-medium text-gray-300">Wallet Connected:</p>
              <p className="px-5 py-3 bg-slate-700/80 rounded-xl text-sm font-mono break-all sm:break-words text-purple-300 shadow-inner">
                {walletAddress}
              </p>
              
              {currentView === 'create' ? (
                <div className="w-full flex flex-col items-center space-y-6">
                  {crowdFundContract && (
                    <p className="text-green-400 font-semibold text-center">
                      Contract Ready! Total Campaigns: <span className="text-lg font-bold">{numberOfCampaigns}</span>
                    </p>
                  )}
                  <form onSubmit={handleSubmit} className="w-full max-w-sm p-6 bg-slate-700/50 rounded-xl space-y-4">
                    <h2 className="text-2xl font-bold text-center text-indigo-300">Create a New Campaign</h2>
                    <input
                      type="text"
                      placeholder="Campaign Title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full p-2 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                    <textarea
                      placeholder="Description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full p-2 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      rows="3"
                      required
                    ></textarea>
                    <input
                      type="number"
                      placeholder="Target Amount (ETH)"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      className="w-full p-2 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      step="0.01"
                      min="0.01"
                      required
                    />
                    <input
                      type="number"
                      placeholder="Deadline (in days)"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full p-2 rounded-lg bg-slate-800 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      min="1"
                      required
                    />
                    <button
                      type="submit"
                      disabled={!crowdFundContract}
                      className="w-full px-6 py-3 text-lg font-semibold text-white
                                        bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full
                                        shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/70
                                        transform transition-all duration-300 ease-in-out hover:scale-[1.02]
                                        active:scale-95 disabled:bg-gray-500 disabled:shadow-none disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      {crowdFundContract ? 'Launch Campaign' : 'Contract Not Ready'}
                    </button>
                  </form>
                </div>
              ) : (
                <CampaignsList crowdFundContract={crowdFundContract} walletAddress={walletAddress} />
              )}
            </div>
          ) : (
            <button
              onClick={connectWallet}
              disabled={isConnecting}
              className="group flex items-center justify-center space-x-3 px-8 py-4 text-xl font-semibold text-white
                                      bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full
                                      shadow-lg shadow-purple-500/50 hover:shadow-xl hover:shadow-purple-500/70
                                      transform transition-all duration-300 ease-in-out hover:scale-105
                                      active:scale-95 disabled:bg-gray-500 disabled:shadow-none disabled:cursor-not-allowed"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 transform transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 20V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2z" />
                <path d="M6 10h12" />
                <path d="M10 14h4" />
              </svg>
              <span>{isConnecting ? 'Connecting...' : 'Connect Wallet'}</span>
            </button>
          )}
        </div>
      </div>
      
      <style>{`
        /* Keyframe animations for a lively background */
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite cubic-bezier(0.6, 0.4, 0.4, 0.8);
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }

        /* Disabling hover effects on disabled state */
        .disabled:hover {
          transform: none;
        }
      `}</style>
    </div>
  );
}

export default App