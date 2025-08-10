import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const CampaignsList = ({ crowdFundContract, walletAddress }) => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [contributionAmount, setContributionAmount] = useState('');
  const [isContributing, setIsContributing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletingCampaignId, setDeletingCampaignId] = useState(null);

  // Helper functions
  const formatEth = (weiAmount) => {
    if (!weiAmount || weiAmount.toString() === '0') return '0.0';
    return ethers.formatEther(weiAmount);
  };

  const formatDate = (timestamp) => {
    if (!timestamp || timestamp.toString() === '0') return 'Invalid Date';
    try {
      const date = new Date(Number(timestamp) * 1000);
      return date.toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const getCampaignStatus = (campaign) => {
    const now = Math.floor(Date.now() / 1000);
    const deadline = Number(campaign.deadline);
    const targetReached = Number(campaign.amountCollected) >= Number(campaign.targetAmount);
    
    if (targetReached) return { status: 'Completed', color: 'text-green-400' };
    if (now > deadline) return { status: 'Expired', color: 'text-red-400' };
    if (campaign.isActive) return { status: 'Active', color: 'text-blue-400' };
    return { status: 'Inactive', color: 'text-gray-400' };
  };

  const getProgressPercentage = (campaign) => {
    if (!campaign.targetAmount || campaign.targetAmount.toString() === '0') return 0;
    const collected = Number(ethers.formatEther(campaign.amountCollected));
    const target = Number(ethers.formatEther(campaign.targetAmount));
    return Math.min((collected / target) * 100, 100);
  };

  const loadCampaigns = async () => {
    if (!crowdFundContract) return;
    
    setLoading(true);
    setError('');
    
    try {
      console.log('🔄 Loading campaigns...');
      const campaignCount = await crowdFundContract.numberOfCampaigns();
      const count = Number(campaignCount);
      console.log('📊 Total campaigns:', count);

      if (count === 0) {
        setCampaigns([]);
        setLoading(false);
        return;
      }

      const campaignPromises = [];
      for (let i = 1; i <= count; i++) {
        campaignPromises.push(crowdFundContract.getCampaign(i));
      }

      const campaignResults = await Promise.all(campaignPromises);
      
      const formattedCampaigns = campaignResults.map((campaign, index) => ({
        id: index + 1,
        owner: campaign.owner,
        title: campaign.title,
        description: campaign.description,
        targetAmount: campaign.targetAmount,
        deadline: campaign.deadline,
        amountCollected: campaign.amountCollected,
        contributorsCount: campaign.contributorsCount,
        isActive: campaign.isActive
      }));

      setCampaigns(formattedCampaigns);
      console.log('✅ Campaigns loaded:', formattedCampaigns);

    } catch (error) {
      console.error('❌ Error loading campaigns:', error);
      setError(`Failed to load campaigns: ${error.message}`);
    }
    
    setLoading(false);
  };

  const handleContribute = async (campaignId) => {
    if (!contributionAmount || Number(contributionAmount) <= 0) {
      alert('Please enter a valid contribution amount');
      return;
    }

    setIsContributing(true);
    try {
      console.log(`💰 Contributing ${contributionAmount} ETH to campaign ${campaignId}`);
      
      const contribution = ethers.parseEther(contributionAmount);
      const tx = await crowdFundContract.contribute(campaignId, { value: contribution });
      
      console.log('⏳ Transaction sent:', tx.hash);
      await tx.wait();
      
      console.log('✅ Contribution successful!');
      alert(`Successfully contributed ${contributionAmount} ETH!`);
      
      setContributionAmount('');
      setSelectedCampaign(null);
      
      // Reload campaigns to update the data
      loadCampaigns();
      
    } catch (error) {
      console.error('❌ Contribution failed:', error);
      alert(`Contribution failed: ${error.reason || error.message}`);
    }
    
    setIsContributing(false);
  };

  const handleWithdraw = async (campaignId) => {
    try {
      console.log(`💸 Withdrawing funds from campaign ${campaignId}`);
      
      const tx = await crowdFundContract.withdrawFunds(campaignId);
      console.log('⏳ Transaction sent:', tx.hash);
      await tx.wait();
      
      console.log('✅ Withdrawal successful!');
      alert('Funds withdrawn successfully!');
      
      // Reload campaigns to update the data
      loadCampaigns();
      
    } catch (error) {
      console.error('❌ Withdrawal failed:', error);
      alert(`Withdrawal failed: ${error.reason || error.message}`);
    }
  };

  const handleRefund = async (campaignId) => {
    try {
      console.log(`🔄 Requesting refund from campaign ${campaignId}`);
      
      const tx = await crowdFundContract.refund(campaignId);
      console.log('⏳ Transaction sent:', tx.hash);
      await tx.wait();
      
      console.log('✅ Refund successful!');
      alert('Refund processed successfully!');
      
      // Reload campaigns to update the data
      loadCampaigns();
      
    } catch (error) {
      console.error('❌ Refund failed:', error);
      alert(`Refund failed: ${error.reason || error.message}`);
    }
  };

  const handleDeleteCampaign = async (campaignId) => {
    // Show confirmation dialog
    const isConfirmed = window.confirm(
      'Are you sure you want to delete this campaign? This action cannot be undone.\n\n' +
      'Note: This will only remove the campaign from the frontend display. ' +
      'The campaign data will still exist on the blockchain.'
    );

    if (!isConfirmed) return;

    setIsDeleting(true);
    setDeletingCampaignId(campaignId);

    try {
      console.log(`🗑️ Deleting campaign ${campaignId} from frontend`);
      
      // Remove campaign from local state (frontend-only deletion)
      setCampaigns(prevCampaigns => 
        prevCampaigns.filter(campaign => campaign.id !== campaignId)
      );
      
      console.log('✅ Campaign deleted from frontend successfully!');
      alert('Campaign removed from display successfully!');
      
    } catch (error) {
      console.error('❌ Campaign deletion failed:', error);
      alert(`Campaign deletion failed: ${error.message}`);
      
      // Reload campaigns to restore the campaign if deletion failed
      loadCampaigns();
    }
    
    setIsDeleting(false);
    setDeletingCampaignId(null);
  };

  useEffect(() => {
    loadCampaigns();
  }, [crowdFundContract]);

  if (!crowdFundContract) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-400">Contract not initialized</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
        <p className="text-gray-400 mt-4">Loading campaigns...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-400 mb-4">{error}</p>
        <button
          onClick={loadCampaigns}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (campaigns.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-400 mb-4">No campaigns found</p>
        <p className="text-sm text-gray-500">Create your first campaign to get started!</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6 text-indigo-300">
        Active Campaigns ({campaigns.length})
      </h2>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {campaigns.map((campaign) => {
          const statusInfo = getCampaignStatus(campaign);
          const progress = getProgressPercentage(campaign);
          const isOwner = campaign.owner.toLowerCase() === walletAddress?.toLowerCase();
          const canDelete = isOwner && (statusInfo.status === 'Inactive'||statusInfo.status === 'Completed')
          const isDeletingThis = isDeleting && deletingCampaignId === campaign.id;
          
          return (
            <div
              key={campaign.id}
              className="bg-slate-800/60 backdrop-blur-lg rounded-xl p-6 border border-slate-700 hover:border-purple-500 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20"
            >
              {/* Campaign Header */}
              <div className="mb-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-white truncate flex-1 mr-2" title={campaign.title}>
                    {campaign.title}
                  </h3>
                  {canDelete && (
                    <button
                      onClick={() => handleDeleteCampaign(campaign.id)}
                      disabled={isDeletingThis}
                      className="p-1 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-colors disabled:opacity-50"
                      title="Delete campaign"
                    >
                      {isDeletingThis ? (
                        <div className="animate-spin w-4 h-4 border border-red-400 border-t-transparent rounded-full"></div>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      )}
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-400 mt-2 line-clamp-3">
                  {campaign.description}
                </p>
              </div>

              {/* Campaign Image Placeholder */}
              <div className="w-full h-32 bg-gradient-to-br from-purple-600/20 to-indigo-600/20 rounded-lg mb-4 flex items-center justify-center">
                <span className="text-4xl">🎯</span>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>{progress.toFixed(1)}% funded</span>
                  <span>{campaign.contributorsCount.toString()} contributors</span>
                </div>
              </div>

              {/* Campaign Stats */}
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-400">Raised:</span>
                  <span className="text-green-400 font-semibold">
                    {formatEth(campaign.amountCollected)} ETH
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Target:</span>
                  <span className="text-blue-400 font-semibold">
                    {formatEth(campaign.targetAmount)} ETH
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Ends:</span>
                  <span className="text-orange-400">
                    {formatDate(campaign.deadline)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Status:</span>
                  <span className={`font-semibold ${statusInfo.color}`}>
                    {statusInfo.status}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                {statusInfo.status === 'Active' && !isOwner && (
                  <div className="space-y-2">
                    <input
                      type="number"
                      placeholder="Amount in ETH"
                      value={selectedCampaign === campaign.id ? contributionAmount : ''}
                      onChange={(e) => {
                        setContributionAmount(e.target.value);
                        setSelectedCampaign(campaign.id);
                      }}
                      className="w-full p-2 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                      step="0.01"
                      min="0.01"
                    />
                    <button
                      onClick={() => handleContribute(campaign.id)}
                      disabled={isContributing || !contributionAmount}
                      className="w-full px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isContributing ? 'Contributing...' : 'Contribute'}
                    </button>
                  </div>
                )}

                {isOwner && statusInfo.status === 'Completed' && (
                  <button
                    onClick={() => handleWithdraw(campaign.id)}
                    className="w-full px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 transition-all duration-200"
                  >
                    Withdraw Funds
                  </button>
                )}

                {!isOwner && statusInfo.status === 'Expired' && Number(ethers.formatEther(campaign.amountCollected)) < Number(ethers.formatEther(campaign.targetAmount)) && (
                  <button
                    onClick={() => handleRefund(campaign.id)}
                    className="w-full px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg font-semibold hover:from-orange-700 hover:to-red-700 transition-all duration-200"
                  >
                    Request Refund
                  </button>
                )}

                {canDelete && (
                  <button
                    onClick={() => handleDeleteCampaign(campaign.id)}
                    disabled={isDeletingThis}
                    className="w-full px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isDeletingThis ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                        Deleting...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete Campaign
                      </>
                    )}
                  </button>
                )}

                {isOwner && (
                  <div className="text-xs text-center text-purple-400 mt-2">
                    👑 Your Campaign
                    {canDelete && (
                      <div className="text-xs text-gray-500 mt-1">
                        ⚠️ Inactive - Can be deleted
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Refresh Button */}
      <div className="text-center mt-8">
        <button
          onClick={loadCampaigns}
          disabled={loading}
          className="px-6 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh Campaigns'}
        </button>
      </div>
    </div>
  );
};

export default CampaignsList;