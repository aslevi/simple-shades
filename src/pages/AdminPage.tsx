import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, Download, Search, Link as LinkIcon, Unlink, ExternalLink } from 'lucide-react';
import { cn } from '../lib/utils';

type WindowData = {
  id: string;
  room: string;
  width: number;
  height: number;
  mount: string;
  roll: string;
  shade_type: string;
  fabric: string;
  cassette_shape: string;
  cassette_type: string;
};

type ClientData = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'New' | 'Ordered' | 'Paid' | 'Installed';
  issues: string;
  created_at: string;
  windows: WindowData[];
};

export default function AdminPage() {
  const [clients, setClients] = useState<ClientData[]>([]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [googleStatus, setGoogleStatus] = useState<{connected: boolean, email?: string, sheetUrl?: string} | null>(null);

  useEffect(() => {
    fetchClients();
    fetchGoogleStatus();

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        fetchGoogleStatus();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const fetchClients = async () => {
    try {
      const res = await fetch('/api/clients');
      const data = await res.json();
      setClients(data);
    } catch (err) {
      console.error('Failed to fetch clients', err);
    }
  };

  const fetchGoogleStatus = async () => {
    try {
      const res = await fetch('/api/admin/google-status');
      const data = await res.json();
      setGoogleStatus(data);
    } catch (err) {
      console.error('Failed to fetch Google status', err);
    }
  };

  const handleConnectGoogle = async () => {
    try {
      const res = await fetch('/api/auth/google/url');
      const data = await res.json();
      if (data.error) {
        alert(data.error);
        return;
      }
      window.open(data.url, 'oauth_popup', 'width=600,height=700');
    } catch (err) {
      console.error('Failed to get auth URL', err);
    }
  };

  const handleDisconnectGoogle = async () => {
    if (!confirm('Are you sure you want to disconnect Google? New orders will no longer sync to Sheets or send email notifications.')) return;
    try {
      await fetch('/api/admin/google-disconnect', { method: 'POST' });
      fetchGoogleStatus();
    } catch (err) {
      console.error('Failed to disconnect', err);
    }
  };

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const updateClient = async (id: string, field: 'status' | 'issues', value: string) => {
    setClients(clients.map(c => c.id === id ? { ...c, [field]: value } : c));
    try {
      await fetch(`/api/clients/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value })
      });
    } catch (err) {
      console.error('Failed to update client', err);
      fetchClients();
    }
  };

  const exportCSV = () => {
    const headers = ['Client Name', 'Email', 'Phone', 'Status', 'Issues', 'Date', 'Room', 'Width', 'Height', 'Mount', 'Roll', 'Shade Type', 'Fabric', 'Cassette Shape', 'Cassette Type'];
    const rows: string[][] = [];

    clients.forEach(client => {
      client.windows.forEach(w => {
        rows.push([
          client.name,
          client.email,
          client.phone,
          client.status,
          client.issues,
          new Date(client.created_at).toLocaleDateString(),
          w.room,
          w.width.toString(),
          w.height.toString(),
          w.mount,
          w.roll,
          w.shade_type,
          w.fabric || 'N/A',
          w.cassette_shape,
          w.cassette_type
        ]);
      });
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `simple_shades_orders_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Orders Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">Manage clients, track statuses, and export to spreadsheet.</p>
          </div>
          
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search clients..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none"
              />
            </div>
            <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors">
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Google Integration Banner */}
        <div className="mb-8 bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              Google Integration
              {googleStatus?.connected ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800">Connected</span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800">Not Connected</span>
              )}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {googleStatus?.connected 
                ? `Syncing new orders to Google Sheets and sending email notifications to ${googleStatus.email}.`
                : 'Connect your Google account to automatically sync new orders to a Google Sheet and receive email notifications.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {googleStatus?.connected ? (
              <>
                {googleStatus.sheetUrl && (
                  <a href={googleStatus.sheetUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-sm font-medium rounded-lg transition-colors">
                    <ExternalLink className="w-4 h-4" />
                    Open Sheet
                  </a>
                )}
                <button onClick={handleDisconnectGoogle} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium rounded-lg transition-colors">
                  <Unlink className="w-4 h-4" />
                  Disconnect
                </button>
              </>
            ) : (
              <button onClick={handleConnectGoogle} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium rounded-lg transition-colors">
                <LinkIcon className="w-4 h-4" />
                Connect Google Account
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <tr>
                  <th className="px-4 py-3 w-10"></th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Windows</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 w-64">Issues / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">No clients found.</td>
                  </tr>
                ) : (
                  filteredClients.map(client => (
                    <React.Fragment key={client.id}>
                      <tr className={cn("hover:bg-slate-50 transition-colors", expandedRows.has(client.id) && "bg-slate-50")}>
                        <td className="px-4 py-3">
                          <button onClick={() => toggleRow(client.id)} className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600 transition-colors">
                            {expandedRows.has(client.id) ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                          </button>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900">{client.name}</td>
                        <td className="px-4 py-3 text-slate-600">
                          <div>{client.email}</div>
                          <div className="text-xs text-slate-400">{client.phone}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{new Date(client.created_at).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-slate-600">{client.windows.length}</td>
                        <td className="px-4 py-3">
                          <select 
                            value={client.status} 
                            onChange={e => updateClient(client.id, 'status', e.target.value)}
                            className={cn(
                              "text-xs font-semibold px-2.5 py-1 rounded-full border outline-none cursor-pointer",
                              client.status === 'New' && "bg-blue-50 text-blue-700 border-blue-200",
                              client.status === 'Ordered' && "bg-amber-50 text-amber-700 border-amber-200",
                              client.status === 'Paid' && "bg-purple-50 text-purple-700 border-purple-200",
                              client.status === 'Installed' && "bg-emerald-50 text-emerald-700 border-emerald-200"
                            )}
                          >
                            <option value="New">New</option>
                            <option value="Ordered">Ordered</option>
                            <option value="Paid">Paid</option>
                            <option value="Installed">Installed</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <input 
                            type="text" 
                            value={client.issues} 
                            onChange={e => updateClient(client.id, 'issues', e.target.value)}
                            placeholder="Add notes..."
                            className="w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-slate-900 outline-none px-1 py-0.5 transition-colors"
                          />
                        </td>
                      </tr>
                      
                      {/* Expanded Windows Row */}
                      {expandedRows.has(client.id) && (
                        <tr>
                          <td colSpan={7} className="p-0 border-b border-slate-200 bg-slate-50/50">
                            <div className="px-12 py-4">
                              <table className="w-full text-left text-xs bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                                <thead className="bg-slate-100 text-slate-600 font-medium border-b border-slate-200">
                                  <tr>
                                    <th className="px-3 py-2">Room</th>
                                    <th className="px-3 py-2">W × H</th>
                                    <th className="px-3 py-2">Mount</th>
                                    <th className="px-3 py-2">Roll</th>
                                    <th className="px-3 py-2">Type</th>
                                    <th className="px-3 py-2">Fabric</th>
                                    <th className="px-3 py-2">Cassette</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {client.windows.map((w, i) => (
                                    <tr key={w.id} className="hover:bg-slate-50">
                                      <td className="px-3 py-2 font-medium text-slate-700">{i + 1}. {w.room}</td>
                                      <td className="px-3 py-2 font-mono text-slate-500">{w.width}" × {w.height}"</td>
                                      <td className="px-3 py-2 text-slate-600">{w.mount}</td>
                                      <td className="px-3 py-2 text-slate-600">{w.roll}</td>
                                      <td className="px-3 py-2 text-slate-600">{w.shade_type}</td>
                                      <td className="px-3 py-2 text-slate-600">{w.fabric || '-'}</td>
                                      <td className="px-3 py-2 text-slate-600">{w.cassette_shape}, {w.cassette_type}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
