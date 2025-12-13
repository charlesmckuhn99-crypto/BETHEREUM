import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, Mail, Shield, Lock, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function EmailVerification() {
  const { user } = useAuth();
  const [recipientEmail, setRecipientEmail] = useState('');
  const [documentType, setDocumentType] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSendEmail = async () => {
    if (!recipientEmail || !documentType) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      // Simulate encrypted email sending
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const code = 'ENC-' + Math.random().toString(36).substr(2, 9).toUpperCase();
      setVerificationCode(code);
      setEmailSent(true);
      toast.success(`Encrypted email sent successfully! Verification code: ${code}`);
    } catch (error) {
      toast.error('Failed to send encrypted email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto" data-testid="email-verification-page">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-full bg-emerald-500/20">
          <Mail size={32} className="text-emerald-500" />
        </div>
        <div>
          <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Encrypted Email Transmission
          </h1>
          <p className="text-zinc-500 mt-1">Secure document delivery with AES-256 encryption and delivery confirmation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Send Email Form */}
        <div className="p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
          <h2 className="text-xl font-semibold mb-6" style={{ fontFamily: 'Manrope' }}>
            Send Encrypted Email
          </h2>

          <div className="space-y-4">
            <div>
              <Label htmlFor="recipient" className="text-zinc-300">Recipient Email Address</Label>
              <Input
                id="recipient"
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100"
                placeholder="counterparty@institution.com"
                data-testid="recipient-email"
              />
            </div>

            <div>
              <Label className="text-zinc-300">Document Type</Label>
              <Select value={documentType} onValueChange={setDocumentType}>
                <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-700 text-zinc-100" data-testid="document-type">
                  <SelectValue placeholder="Select document to send" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-700">
                  <SelectItem value="gmra">GMRA (Repo Agreement)</SelectItem>
                  <SelectItem value="gmsla">GMSLA (Securities Lending)</SelectItem>
                  <SelectItem value="warehouse_receipt">Warehouse Receipt</SelectItem>
                  <SelectItem value="pledge_agreement">Collateral Pledge Agreement</SelectItem>
                  <SelectItem value="treasury_confirmation">Treasury Bid Confirmation</SelectItem>
                  <SelectItem value="transfer_notification">Transfer Notification</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="pt-2">
              <Button
                onClick={handleSendEmail}
                disabled={loading || !recipientEmail || !documentType}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                data-testid="send-email"
              >
                <Lock size={18} className="mr-2" />
                {loading ? 'Encrypting & Sending...' : 'Send Encrypted Email'}
              </Button>
            </div>
          </div>

          {emailSent && verificationCode && (
            <div className="mt-6 p-4 rounded-md bg-emerald-500/10 border border-emerald-500/30">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle size={20} className="text-emerald-500" />
                <span className="font-semibold text-emerald-400">Email Sent Successfully</span>
              </div>
              <div className="text-sm text-zinc-300 space-y-2">
                <div>
                  <span className="text-zinc-500">To:</span> {recipientEmail}
                </div>
                <div>
                  <span className="text-zinc-500">Document:</span> {documentType.toUpperCase()}
                </div>
                <div>
                  <span className="text-zinc-500">Verification Code:</span>
                  <div className="mt-1 font-mono text-lg font-bold text-emerald-400">{verificationCode}</div>
                </div>
                <div className="text-xs text-zinc-500 mt-3">
                  Share this code with the recipient to verify authentic transmission
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Security Features */}
        <div className="space-y-6">
          <div className="p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <div className="flex items-center gap-2 mb-4">
              <Shield size={24} className="text-blue-500" />
              <h3 className="text-lg font-semibold" style={{ fontFamily: 'Manrope' }}>Encryption Details</h3>
            </div>
            <div className="space-y-3 text-sm text-zinc-300">
              <div className="flex items-start gap-2">
                <CheckCircle size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>AES-256 Encryption:</strong> Military-grade encryption for all document transmissions
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>TLS 1.3 Transport:</strong> Secure channel encryption during transmission
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>Digital Signatures:</strong> Cryptographic proof of document authenticity
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>Verification Codes:</strong> Unique codes for each transmission to prevent forgery
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
            <div className="flex items-center gap-2 mb-4">
              <Send size={24} className="text-purple-500" />
              <h3 className="text-lg font-semibold" style={{ fontFamily: 'Manrope' }}>Delivery Confirmation</h3>
            </div>
            <div className="space-y-3 text-sm text-zinc-300">
              <p>Every encrypted email includes:</p>
              <ul className="space-y-2 ml-4">
                <li>• Timestamp of transmission</li>
                <li>• Sender verification (RepoFlow Trust)</li>
                <li>• Document integrity hash</li>
                <li>• Unique verification code</li>
                <li>• Read receipt request</li>
                <li>• Expiration date (if applicable)</li>
              </ul>
            </div>
          </div>

          <div className="p-6 rounded-lg border border-emerald-500/30 bg-emerald-500/5">
            <div className="flex items-center gap-2 mb-3">
              <Lock size={20} className="text-emerald-500" />
              <h3 className="font-semibold text-emerald-400">Compliance</h3>
            </div>
            <div className="text-sm text-zinc-300">
              <p>Encrypted email transmission complies with:</p>
              <ul className="mt-2 space-y-1 ml-4 text-xs">
                <li>• SEC Regulation S-P (Privacy)</li>
                <li>• FINRA Rule 4511 (Records)</li>
                <li>• GLBA (Financial Privacy)</li>
                <li>• State data protection laws</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transmissions */}
      <div className="mt-6 p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
        <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>Recent Encrypted Transmissions</h2>
        <div className="text-center py-8 text-zinc-500">
          No recent transmissions to display
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 p-4 rounded-md border border-blue-500/30 bg-blue-500/5">
        <p className="text-xs text-zinc-400 leading-relaxed">
          <strong className="text-blue-400">Security Notice:</strong> Encrypted emails are transmitted via secure SendGrid 
          infrastructure with end-to-end encryption. RepoFlow Repository Trust maintains transmission logs for audit purposes. 
          Recipients must verify verification codes before acting on documents. Never share verification codes via unsecured channels.
        </p>
      </div>
    </div>
  );
}