import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Download, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function Documents() {
  const [transactions, setTransactions] = useState([]);
  const [selectedTxn, setSelectedTxn] = useState('');
  const [docType, setDocType] = useState('');
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [txnsData, docsData] = await Promise.all([
        api.getTransactions(),
        fetchAllDocuments()
      ]);
      setTransactions(txnsData);
      setDocuments(docsData);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const fetchAllDocuments = async () => {
    try {
      const txns = await api.getTransactions();
      const allDocs = [];
      for (const txn of txns) {
        try {
          const docs = await api.getTransactionDocuments(txn.id);
          allDocs.push(...docs);
        } catch (e) {
          // Skip if no docs
        }
      }
      return allDocs;
    } catch (error) {
      return [];
    }
  };

  const handleGenerateDocument = async () => {
    if (!selectedTxn || !docType) {
      toast.error('Please select transaction and document type');
      return;
    }

    setLoading(true);
    try {
      await api.generateDocument(selectedTxn, docType);
      toast.success('Document generated successfully!');
      setDialogOpen(false);
      setSelectedTxn('');
      setDocType('');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate document');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (docId) => {
    try {
      await api.downloadDocument(docId);
      toast.success('Document downloaded');
    } catch (error) {
      toast.error('Failed to download document');
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'fully_executed') return <CheckCircle className="text-emerald-500" size={20} />;
    if (status === 'rejected') return <XCircle className="text-rose-500" size={20} />;
    return <Clock className="text-amber-500" size={20} />;
  };

  return (
    <div className="space-y-6" data-testid="documents-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Documents
          </h1>
          <p className="text-zinc-500 mt-1">Generate and manage transaction documents</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-blue-500 hover:bg-blue-600 text-white"
              style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)' }}
              data-testid="generate-document-btn"
            >
              <FileText size={18} className="mr-2" />
              Generate Document
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
            <DialogHeader>
              <DialogTitle className="text-xl" style={{ fontFamily: 'Manrope' }}>
                Generate New Document
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm text-zinc-300 mb-2 block">Select Transaction</label>
                <Select value={selectedTxn} onValueChange={setSelectedTxn}>
                  <SelectTrigger className="bg-zinc-800 border-zinc-700">
                    <SelectValue placeholder="Choose transaction" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    {transactions.map((txn) => (
                      <SelectItem key={txn.id} value={txn.id}>
                        {txn.transaction_type.toUpperCase()} - ${txn.principal_amount.toLocaleString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm text-zinc-300 mb-2 block">Document Type</label>
                <Select value={docType} onValueChange={setDocType}>
                  <SelectTrigger className="bg-zinc-800 border-zinc-700">
                    <SelectValue placeholder="Choose document type" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    <SelectItem value="gmra">GMRA (Repo Agreement)</SelectItem>
                    <SelectItem value="gmsla">GMSLA (Securities Lending)</SelectItem>
                    <SelectItem value="warehouse_receipt">Warehouse Receipt</SelectItem>
                    <SelectItem value="guarantee">Guarantee</SelectItem>
                    <SelectItem value="bill_of_exchange">Bill of Exchange</SelectItem>
                    <SelectItem value="standby_lc">Standby Letter of Credit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleGenerateDocument}
                disabled={loading || !selectedTxn || !docType}
                className="w-full bg-blue-500 hover:bg-blue-600"
              >
                {loading ? 'Generating...' : 'Generate Document'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {documents.length === 0 ? (
          <div
            className="p-12 rounded-md border text-center"
            style={{ backgroundColor: '#121214', borderColor: '#27272a' }}
          >
            <FileText className="mx-auto mb-4 text-zinc-600" size={48} />
            <h3 className="text-xl font-semibold text-zinc-400 mb-2">No documents yet</h3>
            <p className="text-zinc-500 mb-4">Generate your first legal document</p>
            <Button onClick={() => setDialogOpen(true)} className="bg-blue-500 hover:bg-blue-600">
              Generate Document
            </Button>
          </div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="p-6 rounded-md border hover:border-blue-500/50 transition-colors"
              style={{ backgroundColor: '#121214', borderColor: '#27272a' }}
              data-testid={`document-${doc.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <div className="p-3 rounded-md" style={{ backgroundColor: '#3b82f620' }}>
                    <FileText size={24} className="text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold" style={{ fontFamily: 'Manrope' }}>
                      {doc.document_type.toUpperCase()}
                    </h3>
                    <p className="text-sm text-zinc-500">Transaction ID: {doc.transaction_id.slice(0, 8)}...</p>
                    <p className="text-sm text-zinc-500">Created: {new Date(doc.created_at).toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(doc.status)}
                    <span
                      className="px-2 py-1 text-xs rounded uppercase font-medium"
                      style={{
                        backgroundColor:
                          doc.status === 'fully_executed'
                            ? '#10b98120'
                            : doc.status === 'rejected'
                            ? '#f43f5e20'
                            : '#f59e0b20',
                        color:
                          doc.status === 'fully_executed'
                            ? '#10b981'
                            : doc.status === 'rejected'
                            ? '#f43f5e'
                            : '#f59e0b'
                      }}
                    >
                      {doc.status.replace('_', ' ')}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDownload(doc.id)}
                    className="text-blue-500 hover:text-blue-400"
                  >
                    <Download size={18} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/documents/${doc.id}`)}
                    className="text-blue-500 hover:text-blue-400"
                  >
                    View
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}