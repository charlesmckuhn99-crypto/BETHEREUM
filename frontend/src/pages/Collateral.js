import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Shield } from 'lucide-react';

export default function Collateral() {
  const [collaterals, setCollaterals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    security_type: '',
    security_name: '',
    quantity: '',
    current_value: '',
    serialNumber: ''
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchCollateral();
  }, []);

  const fetchCollateral = async () => {
    try {
      const data = await api.getCollateral();
      setCollaterals(data);
    } catch (error) {
      toast.error('Failed to load collateral');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);

    try {
      const data = {
        ...formData,
        quantity: parseFloat(formData.quantity),
        current_value: parseFloat(formData.current_value)
      };

      await api.createCollateral(data);
      toast.success('Collateral created successfully!');
      setDialogOpen(false);
      setFormData({
        security_type: '',
        security_name: '',
        quantity: '',
        current_value: '',
        serialNumber: ''
      });
      fetchCollateral();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create collateral');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-zinc-400">Loading collateral...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="collateral-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-4xl font-semibold tracking-tight"
            style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}
          >
            Exempt Securities Management
          </h1>
          <p className="text-zinc-500 mt-1">Manage your exempt securities portfolio for private placement transactions</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-blue-500 hover:bg-blue-600 text-white"
              style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)' }}
              data-testid="add-collateral-btn"
            >
              <Plus size={18} className="mr-2" />
              Add Exempt Security
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
            <DialogHeader>
              <DialogTitle className="text-xl" style={{ fontFamily: 'Manrope' }}>
                Add New Exempt Security
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <Label className="text-zinc-300">Security Type</Label>
                <Select
                  value={formData.security_type}
                  onValueChange={(value) => setFormData({ ...formData, security_type: value })}
                >
                  <SelectTrigger className="mt-1 bg-zinc-800 border-zinc-700" data-testid="security-type">
                    <SelectValue placeholder="Select security type" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    <SelectItem value="equity">Equity</SelectItem>
                    <SelectItem value="bond">Bond</SelectItem>
                    <SelectItem value="treasury">Treasury</SelectItem>
                    <SelectItem value="corporate_bond">Corporate Bond</SelectItem>
                    <SelectItem value="etf">ETF</SelectItem>
                    <SelectItem value="guarantee">Guarantee</SelectItem>
                    <SelectItem value="bill_of_exchange">Bill of Exchange</SelectItem>
                    <SelectItem value="standby_lc">Standby Letter of Credit</SelectItem>
                    <SelectItem value="commercial_paper">Commercial Paper</SelectItem>
                    <SelectItem value="promissory_note">Promissory Note</SelectItem>
                    <SelectItem value="private_placement_note">Private Placement Note</SelectItem>
                    <SelectItem value="private_placement_memorandum">Private Placement Memorandum</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="security_name" className="text-zinc-300">
                  Security Name
                </Label>
                <Input
                  id="security_name"
                  value={formData.security_name}
                  onChange={(e) => setFormData({ ...formData, security_name: e.target.value })}
                  required
                  className="mt-1 bg-zinc-800 border-zinc-700"
                  data-testid="security-name"
                />
              </div>

              <div>
                <Label htmlFor="quantity" className="text-zinc-300">
                  Quantity
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  step="0.01"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                  className="mt-1 bg-zinc-800 border-zinc-700 font-mono"
                  data-testid="quantity"
                />
              </div>

              <div>
                <Label htmlFor="current_value" className="text-zinc-300">
                  Current Value ($)
                </Label>
                <Input
                  id="current_value"
                  type="number"
                  step="0.01"
                  value={formData.current_value}
                  onChange={(e) => setFormData({ ...formData, current_value: e.target.value })}
                  required
                  className="mt-1 bg-zinc-800 border-zinc-700 font-mono"
                  data-testid="current-value"
                />
              </div>

              <div>
                <Label htmlFor="serialNumber" className="text-zinc-300">
                  Serial Number (Optional)
                </Label>
                <Input
                  id="serialNumber"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  className="mt-1 bg-zinc-800 border-zinc-700 font-mono"
                  placeholder="US0378331005"
                  data-testid="serialNumber"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Button
                  type="submit"
                  disabled={creating || !formData.security_type}
                  className="flex-1 bg-blue-500 hover:bg-blue-600"
                  data-testid="submit-collateral"
                >
                  {creating ? 'Creating...' : 'Create Collateral'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setDialogOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Collateral grid */}
      {collaterals.length === 0 ? (
        <div
          className="p-12 rounded-md border text-center"
          style={{
            backgroundColor: '#121214',
            borderColor: '#27272a'
          }}
        >
          <Shield className="mx-auto mb-4 text-zinc-600" size={48} />
          <h3 className="text-xl font-semibold text-zinc-400 mb-2">No collateral yet</h3>
          <p className="text-zinc-500 mb-4">Add securities to use as collateral in transactions</p>
          <Button
            onClick={() => setDialogOpen(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white"
          >
            <Plus size={18} className="mr-2" />
            Add Your First Collateral
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {collaterals.map((collateral) => (
            <div
              key={collateral.id}
              className="p-6 rounded-md border hover:border-blue-500/50 transition-colors"
              style={{
                backgroundColor: '#121214',
                borderColor: '#27272a'
              }}
              data-testid={`collateral-card-${collateral.id}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="p-2 rounded-md"
                  style={{
                    backgroundColor:
                      collateral.status === 'available' ? '#10b98120' : '#f59e0b20'
                  }}
                >
                  <Shield
                    size={24}
                    style={{
                      color: collateral.status === 'available' ? '#10b981' : '#f59e0b'
                    }}
                  />
                </div>
                <span
                  className="px-2 py-1 text-xs rounded uppercase font-medium"
                  style={{
                    backgroundColor:
                      collateral.status === 'available' ? '#10b98120' : '#f59e0b20',
                    color: collateral.status === 'available' ? '#10b981' : '#f59e0b'
                  }}
                >
                  {collateral.status}
                </span>
              </div>

              <h3 className="text-lg font-semibold mb-1" style={{ fontFamily: 'Manrope' }}>
                {collateral.security_name}
              </h3>
              <div className="text-sm text-zinc-500 mb-4">{collateral.security_type}</div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-500">Quantity</span>
                  <span className="font-mono text-zinc-100">{collateral.quantity}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-500">Value</span>
                  <span className="font-mono text-lg font-semibold text-zinc-100">
                    ${collateral.current_value.toLocaleString()}
                  </span>
                </div>
                {collateral.serialNumber && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-500">Serial Number</span>
                    <span className="font-mono text-xs text-zinc-400">{collateral.serialNumber}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}