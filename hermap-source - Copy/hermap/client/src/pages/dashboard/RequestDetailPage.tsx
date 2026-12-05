import { ArrowLeft, Send, ShieldCheck } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';
import type { SupportRequestItem } from '../../types';

export function RequestDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [request, setRequest] = useState<SupportRequestItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [messageBody, setMessageBody] = useState('');
  const [sending, setSending] = useState(false);

  const loadRequest = useCallback(async () => {
    if (!id) return;
    try {
      const data = await apiRequest<{ request: SupportRequestItem }>(`/api/reports/${id}`);
      setRequest(data.request);
    } catch {
      setRequest(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !messageBody.trim()) return;
    setSending(true);
    try {
      await apiRequest(`/api/reports/${id}/messages`, {
        method: 'POST',
        body: { body: messageBody },
      });
      setMessageBody('');
      await loadRequest();
      showToast('Message sent securely.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Unable to send message.', 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <SkeletonCard />;
  if (!request) {
    return (
      <div className="hermap-card p-8 text-center space-y-3">
        <p className="text-base font-semibold text-[#24202B]">Support request not found or unauthorized.</p>
        <Link to="/dashboard/requests" className="text-sm font-semibold text-[#7546A5] underline">
          Back to My Requests
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        to="/dashboard/requests"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#542C78] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Requests
      </Link>

      <div className="hermap-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-100 pb-4">
          <div>
            <h1 className="text-xl font-bold text-[#542C78]">{request.referenceNumber}</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Submitted {new Date(request.createdAt).toLocaleString()}
            </p>
          </div>
          <StatusBadge status={request.status} />
        </div>

        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-xs text-gray-500 block">Category</span>
            <span className="font-semibold text-[#24202B]">{request.category.replace(/_/g, ' ')}</span>
          </div>
          <div>
            <span className="text-xs text-gray-500 block">Preferred Contact</span>
            <span className="font-semibold text-[#24202B]">
              {request.preferredContactMethod.replace(/_/g, ' ')}
            </span>
          </div>
          <div>
            <span className="text-xs text-gray-500 block">Assigned Support Organization</span>
            <span className="font-semibold text-[#24202B]">
              {request.assignedOrg ? request.assignedOrg.name : 'Pending Triage Review'}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-[#F7F7FA] p-4 border border-purple-100">
          <span className="text-xs font-bold uppercase text-gray-500 block mb-1">Your Request Summary</span>
          <p className="text-sm text-[#24202B] whitespace-pre-wrap">{request.description}</p>
        </div>
      </div>

      {/* Secure Communication Thread */}
      <div className="hermap-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#24202B] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#7546A5]" />
            Secure Support Communication
          </h2>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {!request.messages || request.messages.length === 0 ? (
            <p className="text-sm text-gray-500">
              No messages yet. You can leave a confidential update for your assigned care team below.
            </p>
          ) : (
            request.messages.map((m) => {
              const isSelf = m.senderRole === 'REQUESTER';
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                      isSelf
                        ? 'bg-[#7546A5] text-white'
                        : 'bg-[#F2ECF8] text-[#24202B] border border-purple-200'
                    }`}
                  >
                    <p className="text-[11px] font-bold opacity-80 mb-1">
                      {isSelf ? 'You' : 'Assigned Care Team'}
                    </p>
                    <p className="whitespace-pre-wrap">{m.body}</p>
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1">
                    {new Date(m.createdAt).toLocaleString()}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-purple-100">
          <input
            type="text"
            value={messageBody}
            onChange={(e) => setMessageBody(e.target.value)}
            placeholder="Write a secure message..."
            className="hermap-input flex-1"
          />
          <Button type="submit" loading={sending}>
            <Send className="w-4 h-4" /> Send
          </Button>
        </form>
      </div>
    </div>
  );
}
