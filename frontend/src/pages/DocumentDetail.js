import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, Download, CheckCircle, XCircle } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';

export default function DocumentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [rejectionComments, setRejectionComments] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDocument();
  }, [id]);

  const fetchDocument = async () => {
    try {
      const data = await api.getDocument(id);
      setDocument(data);
    } catch (error) {
      toast.error('Failed to load document');
      navigate('/documents');
    } finally {
      setLoading(false);
    }
  };

  const handleSign = async (action) => {
    setSigning(true);
    try {
      await api.signDocument(id, action, null, action === 'reject' ? rejectionComments : null);
      toast.success(`Document ${action}ed successfully`);
      fetchDocument();
    } catch (error) {
      toast.error(`Failed to ${action} document`);
    } finally {
      setSigning(false);
    }
  };

  const handleDownload = async () => {
    try {
      await api.downloadDocument(id);
      toast.success('Document downloaded');
    } catch (error) {
      toast.error('Failed to download');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-zinc-400">Loading document...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl" data-testid="document-detail-page">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/documents')}
          className="text-zinc-400 hover:text-zinc-200"
        >
          <ArrowLeft size={20} />
        </Button>
        <div className="flex-1">
          <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            {document.document_type.toUpperCase()}
          </h1>
          <p className="text-zinc-500 mt-1 font-mono text-sm">ID: {document.id}</p>
        </div>
        <div>
          <span
            className="px-3 py-1.5 rounded uppercase font-medium text-sm"
            style={{
              backgroundColor:
                document.status === 'fully_executed'
                  ? '#10b98120'
                  : document.status === 'rejected'
                  ? '#f43f5e20'
                  : '#f59e0b20',
              color:
                document.status === 'fully_executed'
                  ? '#10b981'
                  : document.status === 'rejected'
                  ? '#f43f5e'
                  : '#f59e0b'
            }}
          >
            {document.status.replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              Document Information
            </h2>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-zinc-500">Document Type</div>
                <div className="text-zinc-100 font-medium">{document.document_type.toUpperCase()}</div>
              </div>
              <div>
                <div className="text-sm text-zinc-500">Transaction ID</div>
                <div className="text-zinc-100 font-mono text-sm">{document.transaction_id}</div>
              </div>
              <div>
                <div className="text-sm text-zinc-500">Created</div>
                <div className="text-zinc-100">{new Date(document.created_at).toLocaleString()}</div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              Signature Status
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-zinc-300">Lender Signature</span>
                {document.lender_signed ? (
                  <div className="flex items-center gap-2 text-emerald-500">
                    <CheckCircle size={18} />
                    <span>Signed</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-amber-500">
                    <XCircle size={18} />
                    <span>Pending</span>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-300">Borrower Signature</span>
                {document.borrower_signed ? (
                  <div className="flex items-center gap-2 text-emerald-500">
                    <CheckCircle size={18} />
                    <span>Signed</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-amber-500">
                    <XCircle size={18} />
                    <span>Pending</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <h2 className="text-lg font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              Actions
            </h2>
            <div className="space-y-2">
              <Button
                onClick={handleDownload}
                className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
                data-testid="download-btn"
              >
                <Download size={18} className="mr-2" />
                Download PDF
              </Button>

              {document.status === 'pending_signature' || document.status === 'partially_signed' ? (
                <>
                  <Button
                    onClick={() => handleSign('accept')}
                    disabled={signing}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                    data-testid="accept-btn"
                  >
                    <CheckCircle size={18} className="mr-2" />
                    Accept & Sign
                  </Button>
                  <div className="mt-4">
                    <label className="text-sm text-zinc-400 block mb-2">Rejection Comments (Optional)</label>
                    <Textarea
                      value={rejectionComments}
                      onChange={(e) => setRejectionComments(e.target.value)}
                      className="bg-zinc-800 border-zinc-700 text-zinc-100 mb-2"
                      rows={3}
                      placeholder="Enter reason for rejection..."
                    />
                    <Button
                      onClick={() => handleSign('reject')}
                      disabled={signing}
                      variant="destructive"
                      className="w-full"
                      data-testid="reject-btn"
                    >
                      <XCircle size={18} className="mr-2" />
                      Reject Document
                    </Button>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}