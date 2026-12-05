import { ArrowLeft, Lock, Send, StickyNote, UserCheck } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, SkeletonCard, StatusBadge } from '../../components/common/UIPrimitives';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../services/api';
import type { SupportRequestItem } from '../../types';

interface StaffOption {
  user: { id: string; email: string; profile?: { fullName: string } | null };
  title: string;
}

export function OrgRequestDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [request, setRequest] = useState<SupportRequestItem | null>(null);
  const [staffList, setStaffList] = useState<StaffOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState('');
  const [staffId, setStaffId] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [msgInput, setMsgInput] = useState('');
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async () => {
    if (!id) return;
    try {
      const [reqRes, orgRes] = await Promise.all([
        apiRequest<{ request: SupportRequestItem }>(`/api/organizations/requests/${id}`),
        apiRequest<{ organization: { staff: StaffOption[] } }>('/api/organizations/me'),
      ]);
      setRequest(reqRes.request);
      setStatus(reqRes.request.status);
      setStaffId(reqRes.request.assignedStaff?.id || '');
      setStaffList(orgRes.organization.staff || []);
    } catch {
      setRequest(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleStatusUpdate = async () => {
    if (!id) return;
    setBusy(true);
    try {
      await apiRequest(`/api/organizations/requests/${id}/status`, {
        method: 'PATCH',
        body: { status },
      });
      await loadAll();
      showToast('Case status updated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Update failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAssignStaff = async () => {
    if (!id || !staffId) return;
    setBusy(true);
    try {
      await apiRequest(`/api/organizations/requests/${id}/staff`, {
        method: 'PATCH',
        body: { staffUserId: staffId },
      });
      await loadAll();
      showToast('Staff member assigned.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Assignment failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !noteInput.trim()) return;
    setBusy(true);
    try {
      await apiRequest(`/api/organizations/requests/${id}/notes`, {
        method: 'POST',
        body: { note: noteInput },
      });
      setNoteInput('');
      await loadAll();
      showToast('Internal restricted note saved.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to save note.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !msgInput.trim()) return;
    setBusy(true);
    try {
      await apiRequest(`/api/organizations/requests/${id}/messages`, {
        method: 'POST',
        body: { body: msgInput },
      });
      setMsgInput('');
      await loadAll();
      showToast('Reply sent via secure portal.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to send reply.', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <SkeletonCard />;
  if (!request) {
    return (
      <div className="hermap-card p-8 text-center">
        <p className="font-semibold text-[#24202B]">Request not found or not assigned to your organization.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/org/requests" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#542C78]">
        <ArrowLeft className="w-4 h-4" /> Back to Assigned Queue
      </Link>

      <div className="hermap-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-100 pb-4">
          <div>
            <h1 className="text-xl font-bold text-[#542C78]">{request.referenceNumber}</h1>
            <p className="text-xs text-gray-500">
              {request.category.replace(/_/g, ' ')} • {request.generalLocation || 'Location not specified'}
            </p>
          </div>
          <StatusBadge status={request.status} />
        </div>

        <div className="grid sm:grid-cols-2 gap-4 bg-[#F7F7FA] p-4 rounded-xl border border-purple-100 text-sm">
          <div>
            <span className="text-xs text-gray-500 block">Requester Identity</span>
            <span className="font-semibold text-[#24202B]">
              {request.consentedContact?.label || 'Masked'}
            </span>
          </div>
          <div>
            <span className="text-xs text-gray-500 block">Consented Contact Channel</span>
            <span className="font-semibold text-[#24202B]">
              {request.preferredContactMethod.replace(/_/g, ' ')} ({request.consentedContact?.contactValue})
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-purple-100 p-4">
          <span className="text-xs font-bold uppercase text-gray-500 block mb-1">Request Description</span>
          <p className="text-sm text-[#24202B] whitespace-pre-wrap">{request.description}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 pt-2">
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="hermap-label">Update Request Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="hermap-input">
                {['ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((s) => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
            <Button onClick={handleStatusUpdate} loading={busy}>Save Status</Button>
          </div>

          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="hermap-label flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-[#7546A5]" /> Assign Case Worker
              </label>
              <select value={staffId} onChange={(e) => setStaffId(e.target.value)} className="hermap-input">
                <option value="">Select staff member...</option>
                {staffList.map((s) => (
                  <option key={s.user.id} value={s.user.id}>
                    {s.user.profile?.fullName || s.user.email} ({s.title})
                  </option>
                ))}
              </select>
            </div>
            <Button variant="secondary" onClick={handleAssignStaff} loading={busy}>Assign</Button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Consented Communication */}
        <div className="hermap-card p-6 space-y-4">
          <h2 className="text-base font-bold text-[#24202B]">Consented Requester Communication</h2>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {request.messages?.length ? (
              request.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl p-3 text-sm ${
                    m.senderRole === 'REQUESTER'
                      ? 'bg-[#F7F7FA] border border-purple-100'
                      : 'bg-[#F2ECF8] border border-purple-200'
                  }`}
                >
                  <p className="text-[11px] font-bold text-[#542C78]">{m.senderRole}</p>
                  <p className="mt-1">{m.body}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No messages yet.</p>
            )}
          </div>
          {request.preferredContactMethod === 'NO_CONTACT_ANONYMOUS' ? (
            <p className="text-xs text-amber-800 bg-amber-50 p-3 rounded-xl">
              Requester requested no follow-up contact on this anonymous submission.
            </p>
          ) : (
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                placeholder="Reply securely in-app..."
                className="hermap-input flex-1"
              />
              <Button type="submit" loading={busy}><Send className="w-4 h-4" /></Button>
            </form>
          )}
        </div>

        {/* Restricted Internal Case Notes */}
        <div className="hermap-card p-6 space-y-4 border-amber-200/80">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#24202B] flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-amber-600" />
              Internal Case Notes (Restricted)
            </h2>
            <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
              <Lock className="w-3 h-3" /> Staff Only
            </span>
          </div>
          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {request.internalNotes?.length ? (
              request.internalNotes.map((n) => (
                <div key={n.id} className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 text-xs">
                  <div className="flex justify-between font-semibold text-amber-950 mb-1">
                    <span>{n.authorName}</span>
                    <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-gray-800 whitespace-pre-wrap">{n.note}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">No internal notes recorded yet.</p>
            )}
          </div>
          <form onSubmit={handleAddNote} className="space-y-2">
            <textarea
              rows={2}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Add restricted internal staff note (never visible to requester or public)..."
              className="hermap-input"
            />
            <Button type="submit" variant="secondary" loading={busy} className="w-full">
              Save Restricted Note
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
