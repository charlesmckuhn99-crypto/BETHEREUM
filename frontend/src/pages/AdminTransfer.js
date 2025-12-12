import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Send, FileText } from 'lucide-react';

export default function AdminTransfer() {
  const [collaterals, setCollaterals] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedCollateral, setSelectedCollateral] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [entityType, setEntityType] = useState('');
  const [purpose, setPurpose] = useState('');
  const [loading, setLoading] = useState(false);
  const [receipts, setReceipts] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [collateralData, userData, receiptData] = await Promise.all([
        api.getCollateral().catch(() => []),
        api.getUsers().catch(() => []),
        api.getWarehouseReceipts().catch(() => [])
      ]);
      setCollaterals(collateralData);
      setUsers(userData);
      setReceipts(receiptData);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleTransfer = async () => {
    if (!selectedCollateral || !selectedUser || !entityType || !purpose) {
      toast.error('Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      const result = await api.transferCollateral(selectedCollateral, selectedUser, entityType, purpose);
      toast.success('Collateral transferred successfully! Warehouse receipt generated.');
      
      // Download receipt
      if (result.receipt_id) {
        await api.downloadWarehouseReceipt(result.receipt_id);
      }
      
      // Reset form
      setSelectedCollateral('');
      setSelectedUser('');
      setEntityType('');
      setPurpose('');
      
      // Refresh data
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="admin-transfer-page">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
          Admin Collateral Transfer
        </h1>
        <p className="text-zinc-500 mt-1">Transfer collateral and generate warehouse receipts for counterparties</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transfer Form */}
        <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
            New Transfer
          </h2>
          
          <div className="space-y-4">
            <div>
              <Label className="text-zinc-300">Select Collateral</Label>
              <Select value={selectedCollateral} onValueChange={setSelectedCollateral}>
                <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100" data-testid="select-collateral">
                  <SelectValue placeholder="Choose collateral to transfer" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-700">
                  {collaterals.filter(c => c.status === 'available').map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.security_name} - {c.security_type} (${c.current_value.toLocaleString()})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-zinc-300">Transfer To (Counterparty)</Label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100" data-testid="select-user">
                  <SelectValue placeholder="Choose recipient" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-700">
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.full_name} ({u.role}) - {u.organization || 'No org'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-zinc-300">Entity Type</Label>
              <Select value={entityType} onValueChange={setEntityType}>
                <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100" data-testid="entity-type">
                  <SelectValue placeholder="Select entity type" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-700">
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="institution">Institution</SelectItem>
                  <SelectItem value="treasury">Treasury</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-zinc-300">Transfer Purpose</Label>
              <Textarea
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                rows={3}
                placeholder="e.g., Collateral for repo transaction, Securities lending arrangement..."
                data-testid="purpose"
              />
            </div>

            <Button
              onClick={handleTransfer}
              disabled={loading || !selectedCollateral || !selectedUser || !entityType || !purpose}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white"
              style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)' }}
              data-testid="transfer-btn"
            >
              <Send size={18} className="mr-2" />
              {loading ? 'Processing Transfer...' : 'Transfer & Generate Receipt'}
            </Button>
          </div>
        </div>

        {/* Info Panel */}
        <div className="space-y-6">
          <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              Transfer Process
            </h2>
            <div className="space-y-3 text-sm text-zinc-300">
              <div className="flex items-start gap-2">
                <div className="mt-1 w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 font-bold">1</div>
                <div>
                  <div className="font-semibold">Select Collateral & Counterparty</div>
                  <div className="text-zinc-500">Choose the asset and recipient</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="mt-1 w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 font-bold">2</div>
                <div>
                  <div className="font-semibold">Generate Warehouse Receipt</div>
                  <div className="text-zinc-500">Automatic PDF generation with transfer details</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="mt-1 w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 font-bold">3</div>
                <div>
                  <div className="font-semibold">Encrypted Email Notification</div>
                  <div className="text-zinc-500">Both parties receive secure notification with PDF</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <div className="mt-1 w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 font-bold">4</div>
                <div>
                  <div className="font-semibold">Ownership Transfer</div>
                  <div className="text-zinc-500">Collateral deployed on counterparty's books</div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
              Warehouse Receipt Includes
            </h2>
            <ul className="space-y-2 text-sm text-zinc-300">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                Transfer & Assignment acknowledgment
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                Total collateral value deployed
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                Transferor & Transferee details
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                Security specifications with serial number
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                Legal transfer terms & conditions
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Recent Transfers */}
      <div className="p-6 rounded-md border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
        <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>
          Recent Transfers
        </h2>
        {receipts.length === 0 ? (
          <div className="text-center py-8 text-zinc-500">No transfers yet</div>
        ) : (
          <div className="space-y-3">
            {receipts.map((receipt) => (
              <div
                key={receipt.id}
                className="p-4 rounded-md border hover:border-blue-500/50 transition-colors"
                style={{ borderColor: '#27272a' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <FileText size={20} className="text-blue-500" />
                      <span className="font-semibold">
                        {receipt.transfer_data?.security_name || 'Transfer'}
                      </span>
                      <span className="px-2 py-0.5 text-xs rounded uppercase bg-emerald-500/20 text-emerald-500">
                        {receipt.transfer_data?.to_entity_type || 'N/A'}
                      </span>
                    </div>
                    <div className="text-sm text-zinc-500">
                      From: {receipt.transfer_data?.from_party} → To: {receipt.transfer_data?.to_party}
                    </div>
                    <div className="text-sm text-zinc-500">
                      Value: ${receipt.transfer_data?.total_value?.toLocaleString() || '0'} | 
                      Date: {new Date(receipt.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => api.downloadWarehouseReceipt(receipt.id)}
                    className="text-blue-500 hover:text-blue-400"
                  >
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}