import React, { useState } from 'react';
import { FileText, Download, Calendar, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function FRBCirculars() {
  const [searchTerm, setSearchTerm] = useState('');

  const circulars = [
    {
      number: 'FRB-2024-01',
      title: 'Collateral Haircuts for Exempt Securities',
      date: '2024-01-15',
      category: 'Collateral Management',
      summary: 'Updated haircut schedules for various exempt security types used as collateral in repo transactions and securities lending.',
      url: '#'
    },
    {
      number: 'FRB-2024-02',
      title: 'Private Placement Documentation Standards',
      date: '2024-02-10',
      category: 'Private Placements',
      summary: 'Minimum documentation requirements for private placement transactions under SEC Regulation D.',
      url: '#'
    },
    {
      number: 'FRB-2023-15',
      title: 'Treasury Direct Competitive Bidding Guidelines',
      date: '2023-12-05',
      category: 'Treasury Operations',
      summary: 'Updated procedures for institutional competitive bidding in U.S. Treasury auctions via authorized dealers.',
      url: '#'
    },
    {
      number: 'FRB-2023-14',
      title: 'STRIPS Trading and Settlement Procedures',
      date: '2023-11-20',
      category: 'Treasury Operations',
      summary: 'Operational guidelines for Separate Trading of Registered Interest and Principal Securities.',
      url: '#'
    },
    {
      number: 'FRB-2023-12',
      title: 'Margin Requirements for Leveraged Transactions',
      date: '2023-10-30',
      category: 'Risk Management',
      summary: 'Updated initial and maintenance margin requirements for various transaction types and collateral classes.',
      url: '#'
    },
    {
      number: 'FRB-2023-10',
      title: 'FedWire Transfer Security Enhancements',
      date: '2023-09-15',
      category: 'Payment Systems',
      summary: 'New security protocols and encryption standards for FedWire and ACH transfers.',
      url: '#'
    },
    {
      number: 'FRB-2023-08',
      title: 'Priority Security Interest Perfection',
      date: '2023-08-01',
      category: 'Legal',
      summary: 'Procedures for perfecting security interests in exempt securities under Article 9 of UCC.',
      url: '#'
    },
    {
      number: 'FRB-2023-06',
      title: 'Securities Lending Fee Disclosure Requirements',
      date: '2023-06-20',
      category: 'Disclosure',
      summary: 'Enhanced transparency requirements for fee structures in securities lending arrangements.',
      url: '#'
    },
    {
      number: 'FRB-2023-05',
      title: 'Repo Closeout Netting Procedures',
      date: '2023-05-10',
      category: 'Risk Management',
      summary: 'Standardized procedures for closeout netting in event of counterparty default.',
      url: '#'
    },
    {
      number: 'FRB-2023-03',
      title: 'Commercial Paper and Promissory Note Standards',
      date: '2023-03-15',
      category: 'Money Markets',
      summary: 'Documentation and issuance standards for commercial paper and promissory notes.',
      url: '#'
    },
  ];

  const filteredCirculars = searchTerm
    ? circulars.filter(
        (c) =>
          c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : circulars;

  return (
    <div className="max-w-6xl mx-auto" data-testid="frb-circulars-page">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-full bg-blue-500/20">
          <FileText size={32} className="text-blue-500" />
        </div>
        <div>
          <h1 className="text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Manrope', color: '#f4f4f5' }}>
            Federal Reserve Board Circulars
          </h1>
          <p className="text-zinc-500 mt-1">Regulatory notices, guidelines, and operational circulars for institutional participants</p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-zinc-900 border-zinc-700 text-zinc-100"
          placeholder="Search by circular number, title, or category..."
          data-testid="search-circulars"
        />
      </div>

      {/* Notice Banner */}
      <div className="mb-6 p-4 rounded-md border border-blue-500/30 bg-blue-500/5 flex items-start gap-3">
        <AlertCircle className="text-blue-400 flex-shrink-0 mt-0.5" size={20} />
        <div className="text-sm text-zinc-300">
          <strong className="text-blue-400">Institutional Access:</strong> Full text of FRB circulars available to 
          Professional and Institutional members. Contact your account manager for access to restricted circulars.
        </div>
      </div>

      {/* Circulars List */}
      <div className="space-y-3">
        {filteredCirculars.map((circular, idx) => (
          <div
            key={idx}
            className="p-5 rounded-lg border hover:border-blue-500/50 transition-colors"
            style={{ backgroundColor: '#121214', borderColor: '#27272a' }}
            data-testid={`circular-${idx}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-2 py-1 text-xs rounded font-mono font-semibold bg-blue-500/20 text-blue-400">
                    {circular.number}
                  </span>
                  <span className="px-2 py-1 text-xs rounded bg-zinc-800 text-zinc-400">
                    {circular.category}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-zinc-100 mb-2" style={{ fontFamily: 'Manrope' }}>
                  {circular.title}
                </h3>
                <p className="text-sm text-zinc-400 mb-3">{circular.summary}</p>
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <Calendar size={14} />
                  <span>Issued: {new Date(circular.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
              </div>
              <div className="ml-4">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-blue-500 hover:text-blue-400"
                  onClick={() => window.open(circular.url, '_blank')}
                >
                  <Download size={16} className="mr-1" />
                  Download
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCirculars.length === 0 && (
        <div className="text-center py-12 text-zinc-500">
          No circulars found matching your search
        </div>
      )}

      {/* Information Panel */}
      <div className="mt-8 p-6 rounded-lg border" style={{ backgroundColor: '#121214', borderColor: '#27272a' }}>
        <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: 'Manrope' }}>About FRB Circulars</h2>
        <div className="space-y-3 text-sm text-zinc-300">
          <p>
            Federal Reserve Board circulars provide operational guidance, regulatory updates, and best practices for 
            financial institutions participating in money markets, securities lending, and repo transactions.
          </p>
          <p>
            These circulars are issued by the Federal Reserve System and govern various aspects of:
          </p>
          <ul className="list-disc list-inside space-y-1 ml-4 text-zinc-400">
            <li>Collateral eligibility and haircut requirements</li>
            <li>Payment system operations (FedWire, ACH)</li>
            <li>Securities lending and repo market practices</li>
            <li>Risk management and margin requirements</li>
            <li>Treasury operations and auction procedures</li>
            <li>Documentation standards for exempt securities</li>
          </ul>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 p-4 rounded-md border border-amber-500/30 bg-amber-500/5">
        <p className="text-xs text-zinc-400 leading-relaxed">
          <strong className="text-amber-400">Regulatory Disclaimer:</strong> FRB circulars are provided for informational 
          purposes only. RepoFlow Repository Trust is not affiliated with or endorsed by the Federal Reserve Board. 
          Compliance with applicable regulations is the responsibility of each participant. Consult legal counsel for 
          interpretation of regulatory requirements.
        </p>
      </div>
    </div>
  );
}