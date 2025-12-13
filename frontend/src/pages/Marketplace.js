import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ShoppingCart, TrendingUp, TrendingDown, Percent } from 'lucide-react';

export default function Marketplace() {
  const [orders, setOrders] = useState([]);
  const [collaterals, setCollaterals] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [orderType, setOrderType] = useState('');
  const [selectedCollateral, setSelectedCollateral] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [discountRate, setDiscountRate] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersData, collateralData] = await Promise.all([
        api.getMarketplaceOrders(),
        api.getCollateral()
      ]);
      setOrders(ordersData);
      setCollaterals(collateralData);
    } catch (error) {
      toast.error('Failed to load marketplace data');
    }
  };

  const handleCreateOrder = async () => {
    if (!selectedCollateral || !price || !quantity || !orderType) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      await api.createTradeOrder({
        collateral_id: selectedCollateral,
        order_type: orderType,
        price: parseFloat(price),
        quantity: parseFloat(quantity),
        discount_rate: discountRate ? parseFloat(discountRate) : null
      });
      toast.success('Order created successfully!');
      setDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteTrade = async (orderId) => {
    try {
      await api.executeTrade(orderId);
      toast.success('Trade executed successfully!');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to execute trade');
    }
  };

  const resetForm = () => {
    setOrderType('');
    setSelectedCollateral('');
    setPrice('');
    setQuantity('');
    setDiscountRate('');
  };

  return (
    <div className="space-y-6" data-testid="marketplace-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Trading Marketplace
          </h1>
          <p className="text-zinc-500 mt-1">Buy, sell, and discount exempt securities between members</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              className="bg-blue-500 hover:bg-blue-600 text-white"
              style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)' }}
              data-testid="create-order-btn"
            >
              <ShoppingCart size={18} className="mr-2" />
              Create Order
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-zinc-900 border-zinc-700 text-zinc-100">
            <DialogHeader>
              <DialogTitle className="text-xl" style={{ fontFamily: 'Manrope' }}>
                Create Trade Order
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label className="text-zinc-300">Order Type</Label>
                <Select value={orderType} onValueChange={setOrderType}>
                  <SelectTrigger className="mt-1 bg-zinc-800 border-zinc-700" data-testid="order-type">
                    <SelectValue placeholder="Select order type" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    <SelectItem value="buy">Buy Order</SelectItem>
                    <SelectItem value="sell">Sell Order</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-zinc-300">Exempt Security</Label>
                <Select value={selectedCollateral} onValueChange={setSelectedCollateral}>
                  <SelectTrigger className="mt-1 bg-zinc-800 border-zinc-700" data-testid="select-collateral">
                    <SelectValue placeholder="Select exempt security" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-800 border-zinc-700">
                    {collaterals.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.security_name} - {c.security_type} (${c.current_value.toLocaleString()})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="price" className="text-zinc-300">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-1 bg-zinc-800 border-zinc-700 text-zinc-100 font-mono"
                  placeholder="0.00"
                  data-testid="price"
                />
              </div>

              <div>
                <Label htmlFor="quantity" className="text-zinc-300">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  step="0.01"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1 bg-zinc-800 border-zinc-700 text-zinc-100 font-mono"
                  placeholder="0"
                  data-testid="quantity"
                />
              </div>

              <div>
                <Label htmlFor="discount" className="text-zinc-300">Discount Rate (%) - Optional</Label>
                <Input
                  id="discount"
                  type="number"
                  step="0.01"
                  value={discountRate}
                  onChange={(e) => setDiscountRate(e.target.value)}
                  className="mt-1 bg-zinc-800 border-zinc-700 text-zinc-100 font-mono"
                  placeholder="0.00"
                  data-testid="discount-rate"
                />
              </div>

              <Button
                onClick={handleCreateOrder}
                disabled={loading || !orderType || !selectedCollateral || !price || !quantity}
                className="w-full bg-blue-500 hover:bg-blue-600"
                data-testid="submit-order"
              >
                {loading ? 'Creating...' : 'Create Order'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {orders.length === 0 ? (
          <div
            className="col-span-2 p-12 rounded-md border text-center"
            style={{ backgroundColor: '#121214', borderColor: '#27272a' }}
          >
            <ShoppingCart className="mx-auto mb-4 text-zinc-600" size={48} />
            <h3 className="text-xl font-semibold text-zinc-400 mb-2">No Active Orders</h3>
            <p className="text-zinc-500 mb-4">Create the first trade order in the marketplace</p>
            <Button onClick={() => setDialogOpen(true)} className="bg-blue-500 hover:bg-blue-600">
              Create Order
            </Button>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="p-6 rounded-md border hover:border-blue-500/50 transition-colors"
              style={{ backgroundColor: '#121214', borderColor: '#27272a' }}
              data-testid={`order-${order.id}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="p-2 rounded-md"
                    style={{
                      backgroundColor: order.order_type === 'buy' ? '#10b98120' : '#f43f5e20'
                    }}
                  >
                    {order.order_type === 'buy' ? (
                      <TrendingUp size={24} className="text-emerald-500" />
                    ) : (
                      <TrendingDown size={24} className="text-rose-500" />
                    )}
                  </div>
                  <div>
                    <span
                      className="px-2 py-1 text-xs rounded uppercase font-medium"
                      style={{
                        backgroundColor: order.order_type === 'buy' ? '#10b98120' : '#f43f5e20',
                        color: order.order_type === 'buy' ? '#10b981' : '#f43f5e'
                      }}
                    >
                      {order.order_type}
                    </span>
                  </div>
                </div>
                <span className="px-2 py-1 text-xs rounded uppercase font-medium bg-blue-500/20 text-blue-500">
                  {order.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Collateral ID:</span>
                  <span className="font-mono text-zinc-300">{order.collateral_id.slice(0, 12)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Price:</span>
                  <span className="font-mono text-lg font-semibold text-zinc-100">
                    ${order.price.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Quantity:</span>
                  <span className="font-mono text-zinc-300">{order.quantity}</span>
                </div>
                {order.discount_rate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Discount:</span>
                    <span className="font-mono text-amber-500 flex items-center gap-1">
                      <Percent size={14} />
                      {order.discount_rate}%
                    </span>
                  </div>
                )}
              </div>

              <div className="text-xs text-zinc-500 mb-3">
                Created: {new Date(order.created_at).toLocaleString()}
              </div>

              <Button
                onClick={() => handleExecuteTrade(order.id)}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                data-testid={`execute-order-${order.id}`}
              >
                Execute Trade
              </Button>
            </div>
          ))
        )}
      </div>

      {/* Disclaimer */}
      <div className="p-4 rounded-md border border-rose-500/30 bg-rose-500/5">
        <p className="text-xs text-zinc-400 leading-relaxed">
          <strong className="text-rose-400">Trading Risk Disclosure:</strong> All trades are executed at your own risk. 
          Prices are not guaranteed and may fluctuate. Counterparty risk exists. RepoFlow Repository Trust is not liable 
          for trade losses, defaults, or market movements. All transactions are final and subject to the terms of the Repository Trust.
        </p>
      </div>
    </div>
  );
}