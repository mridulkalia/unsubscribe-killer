import React, { useState, useEffect, useMemo } from 'react';
import type { SenderInfo, Analytics, MessagePayload } from '../shared/types';
import { calculateFrequency } from '../shared/utils';
import { Toast } from './components/Toast';
import { ConfirmDialog } from './components/ConfirmDialog';

type SortOption = 'name' | 'frequency' | 'recent' | 'count';
type ToastMessage = { id: number; message: string; type: 'success' | 'error' | 'info' };

function App() {
  const [senders, setSenders] = useState<SenderInfo[]>([]);
  const [analytics, setAnalytics] = useState<Analytics>({
    totalUnsubscribed: 0,
    totalBlocked: 0,
    totalAutoBlocked: 0,
  });
  const [selectedSenders, setSelectedSenders] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [processing, setProcessing] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const sendersResponse = await chrome.runtime.sendMessage<MessagePayload>({
        type: 'GET_SENDERS',
      });
      if (sendersResponse && 'senders' in sendersResponse) {
        setSenders(sendersResponse.senders as SenderInfo[]);
      }

      const analyticsResponse = await chrome.runtime.sendMessage<MessagePayload>({
        type: 'GET_ANALYTICS',
      });
      if (analyticsResponse && 'analytics' in analyticsResponse) {
        setAnalytics(analyticsResponse.analytics as Analytics);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredAndSortedSenders = useMemo(() => {
    let filtered = senders;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.email.toLowerCase().includes(query)
      );
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'frequency':
          const freqA = (a.emailCount / (Date.now() - a.detectedAt)) * 1000 * 60 * 60 * 24;
          const freqB = (b.emailCount / (Date.now() - b.detectedAt)) * 1000 * 60 * 60 * 24;
          return freqB - freqA;
        case 'count':
          return b.emailCount - a.emailCount;
        case 'recent':
        default:
          return b.lastEmailDate - a.lastEmailDate;
      }
    });

    return sorted;
  }, [senders, searchQuery, sortBy]);

  const handleUnsubscribe = async (sender: SenderInfo) => {
    setProcessing((prev) => new Set(prev).add(sender.email));
    try {
      const response = await chrome.runtime.sendMessage<MessagePayload>({
        type: 'UNSUBSCRIBE_REQUEST',
        data: {
          senderEmail: sender.email,
          senderName: sender.name,
          unsubscribeUrl: sender.unsubscribeUrl,
        },
      });
      
      if (response && 'success' in response && response.success) {
        showToast(`Unsubscribed from ${sender.name}`, 'success');
        await loadData();
      } else {
        showToast(`Failed to unsubscribe from ${sender.name}`, 'error');
      }
    } catch (error) {
      console.error('Error unsubscribing:', error);
      showToast(`Error unsubscribing from ${sender.name}`, 'error');
    } finally {
      setProcessing((prev) => {
        const next = new Set(prev);
        next.delete(sender.email);
        return next;
      });
    }
  };

  const handleBlock = async (sender: SenderInfo, block: boolean) => {
    try {
      await chrome.runtime.sendMessage<MessagePayload>({
        type: 'BLOCK_SENDER',
        data: {
          senderEmail: sender.email,
          senderName: sender.name,
        },
      });
      showToast(
        block ? `Blocked ${sender.name}` : `Unblocked ${sender.name}`,
        'success'
      );
      await loadData();
    } catch (error) {
      console.error('Error blocking sender:', error);
      showToast('Error updating block status', 'error');
    }
  };

  const handleToggleSelect = (email: string) => {
    const newSelected = new Set(selectedSenders);
    if (newSelected.has(email)) {
      newSelected.delete(email);
    } else {
      newSelected.add(email);
    }
    setSelectedSenders(newSelected);
  };

  const handleUnsubscribeAll = async () => {
    setShowConfirmDialog(false);
    const selected = Array.from(selectedSenders);
    let successCount = 0;
    let failCount = 0;

    for (const email of selected) {
      const sender = senders.find((s) => s.email === email);
      if (sender) {
        try {
          await chrome.runtime.sendMessage<MessagePayload>({
            type: 'UNSUBSCRIBE_REQUEST',
            data: {
              senderEmail: sender.email,
              senderName: sender.name,
              unsubscribeUrl: sender.unsubscribeUrl,
            },
          });
          successCount++;
        } catch (error) {
          failCount++;
        }
      }
    }

    if (successCount > 0) {
      showToast(`Unsubscribed from ${successCount} sender${successCount !== 1 ? 's' : ''}`, 'success');
    }
    if (failCount > 0) {
      showToast(`Failed to unsubscribe from ${failCount} sender${failCount !== 1 ? 's' : ''}`, 'error');
    }

    setSelectedSenders(new Set());
    await loadData();
  };

  const handleSelectAll = () => {
    if (selectedSenders.size === filteredAndSortedSenders.length) {
      setSelectedSenders(new Set());
    } else {
      setSelectedSenders(new Set(filteredAndSortedSenders.map((s) => s.email)));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <div className="text-gray-500 text-sm">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[500px] bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-4 shadow-lg">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center font-bold">
            U
          </div>
          <h1 className="text-xl font-bold">Unsubscribe Killer</h1>
        </div>
        <p className="text-xs text-red-100">
          Take control of your inbox
        </p>
      </div>

      {/* Analytics Cards */}
      <div className="px-4 py-4 -mt-2">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-blue-600">{analytics.totalUnsubscribed}</div>
            <div className="text-xs text-gray-600 mt-1">Unsubscribed</div>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-orange-600">{analytics.totalBlocked}</div>
            <div className="text-xs text-gray-600 mt-1">Blocked</div>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-green-600">{analytics.totalAutoBlocked}</div>
            <div className="text-xs text-gray-600 mt-1">Auto-blocked</div>
          </div>
        </div>
      </div>

      {/* Search and Sort */}
      {senders.length > 0 && (
        <div className="px-4 pb-3 space-y-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Search senders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            />
            <svg
              className="absolute left-3 top-2.5 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-600 whitespace-nowrap">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="flex-1 text-xs border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="recent">Most Recent</option>
              <option value="name">Name</option>
              <option value="frequency">Frequency</option>
              <option value="count">Email Count</option>
            </select>
          </div>
        </div>
      )}

      {/* Batch Actions */}
      {filteredAndSortedSenders.length > 0 && (
        <div className="bg-white border-y border-gray-200 px-4 py-2 flex items-center justify-between sticky top-0 z-10 shadow-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedSenders.size === filteredAndSortedSenders.length && filteredAndSortedSenders.length > 0}
              onChange={handleSelectAll}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">
              {selectedSenders.size > 0 ? `${selectedSenders.size} selected` : 'Select all'}
            </span>
          </label>
          {selectedSenders.size > 0 && (
            <button
              onClick={() => setShowConfirmDialog(true)}
              className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              Unsubscribe All ({selectedSenders.size})
            </button>
          )}
        </div>
      )}

      {/* Senders List */}
      <div className="px-4 py-3">
        {filteredAndSortedSenders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            {searchQuery ? (
              <>
                <p className="text-gray-500 text-sm font-medium">No senders found</p>
                <p className="text-gray-400 text-xs mt-2">Try a different search term</p>
              </>
            ) : (
              <>
                <div className="text-4xl mb-3">📧</div>
                <p className="text-gray-500 text-sm font-medium">No marketing emails detected yet</p>
                <p className="text-gray-400 text-xs mt-2">
                  Open emails in Gmail to start detecting subscriptions
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredAndSortedSenders.map((sender) => (
              <div
                key={sender.email}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all duration-200 hover:border-blue-300"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selectedSenders.has(sender.email)}
                    onChange={() => handleToggleSelect(sender.email)}
                    className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {sender.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate mt-0.5" title={sender.email}>
                          {sender.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-400">📊</span>
                        <span className="text-xs text-gray-600 font-medium">
                          {calculateFrequency(sender)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-400">✉️</span>
                        <span className="text-xs text-gray-600">
                          {sender.emailCount} email{sender.emailCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {sender.unsubscribeUrl ? (
                        <button
                          onClick={() => handleUnsubscribe(sender)}
                          disabled={processing.has(sender.email)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-xs font-medium rounded-lg transition-colors shadow-sm"
                        >
                          {processing.has(sender.email) ? 'Processing...' : 'Unsubscribe'}
                        </button>
                      ) : (
                        <span className="px-3 py-1.5 bg-gray-100 text-gray-500 text-xs font-medium rounded-lg">
                          No unsubscribe link
                        </span>
                      )}
                      <label className="flex items-center gap-1.5 cursor-pointer px-2 py-1.5 hover:bg-gray-50 rounded-lg transition-colors">
                        <input
                          type="checkbox"
                          onChange={(e) => handleBlock(sender, e.target.checked)}
                          className="w-3.5 h-3.5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        <span className="text-xs text-gray-600 font-medium">Block</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Toast Notifications */}
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        title="Unsubscribe from multiple senders?"
        message={`Are you sure you want to unsubscribe from ${selectedSenders.size} sender${selectedSenders.size !== 1 ? 's' : ''}? This action cannot be undone.`}
        confirmText="Unsubscribe All"
        cancelText="Cancel"
        onConfirm={handleUnsubscribeAll}
        onCancel={() => setShowConfirmDialog(false)}
        variant="danger"
      />
    </div>
  );
}

export default App;
