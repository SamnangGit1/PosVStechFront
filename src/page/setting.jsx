import React, { useState, useEffect } from 'react';
import { Settings, Filter, Calendar, DollarSign, ShoppingCart, TrendingUp, Download, RefreshCw, Save, FileText, Printer } from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import ApiConstants from '../api/constand.jsx';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('filters');
  const [filterSettings, setFilterSettings] = useState({
    dateRange: 'month',
    customStartDate: '',
    customEndDate: '',
    transactionType: 'all',
    minAmount: '',
    maxAmount: '',
    status: 'all',
    autoApply: true
  });
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const API_BASE_URL = ApiConstants.apiurl;

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const purchaseResponse = await fetch(`${API_BASE_URL}/purchase`);
      const purchases = purchaseResponse.ok ? await purchaseResponse.json() : [];

      let sales = [];
      try {
        const salesResponse = await fetch(`${API_BASE_URL}/sale`);
        sales = salesResponse.ok ? await salesResponse.json() : [];
      } catch (error) {
        console.log('Sales endpoint not available');
      }

      const purchaseTransactions = purchases.map(p => ({
        id: p.purchaseID || p.id,
        date: p.purchaseDate || p.date || new Date().toISOString().split('T')[0],
        type: 'Purchase',
        description: p.productName || p.description || 'Purchase Transaction',
        amount: parseFloat(p.totalAmount || p.amount || 0),
        status: p.status || 'Completed',
        vendor: p.vendorName || '',
        quantity: p.quantity || 0
      }));

      const salesTransactions = sales.map(s => ({
        id: s.saleID || s.id,
        date: s.saleDate || s.date || new Date().toISOString().split('T')[0],
        type: 'Sale',
        description: s.productName || s.description || 'Sale Transaction',
        amount: parseFloat(s.totalAmount || s.amount || 0),
        status: s.status || 'Completed',
        customer: s.customerName || '',
        quantity: s.quantity || 0
      }));

      const allTransactions = [...purchaseTransactions, ...salesTransactions].sort((a, b) =>
        new Date(b.date) - new Date(a.date)
      );

      setTransactions(allTransactions);
      setFilteredTransactions(allTransactions);

      if (allTransactions.length === 0) {
        showMessage('No transactions found in the database', 'info');
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      showMessage('Error loading transactions: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (filterSettings.autoApply) {
      applyFilters();
    }
  }, [filterSettings, transactions]);

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilterSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const setQuickDateRange = (range) => {
    setFilterSettings(prev => ({
      ...prev,
      dateRange: range
    }));
  };

  const getDateRange = (range) => {
    const today = new Date();
    let startDate = new Date();
    let endDate = new Date();

    switch (range) {
      case 'today':
        startDate = new Date(today.setHours(0, 0, 0, 0));
        endDate = new Date(today.setHours(23, 59, 59, 999));
        break;
      case 'week':
        const firstDayOfWeek = today.getDate() - today.getDay();
        startDate = new Date(today.setDate(firstDayOfWeek));
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date();
        break;
      case 'month':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        break;
      case 'year':
        startDate = new Date(today.getFullYear(), 0, 1);
        endDate = new Date(today.getFullYear(), 11, 31);
        break;
      case 'custom':
        return {
          start: filterSettings.customStartDate ? new Date(filterSettings.customStartDate) : null,
          end: filterSettings.customEndDate ? new Date(filterSettings.customEndDate) : null
        };
      default:
        return { start: null, end: null };
    }

    return { start: startDate, end: endDate };
  };

  const applyFilters = () => {
    setLoading(true);

    try {
      let filtered = [...transactions];

      if (filterSettings.dateRange !== 'all') {
        const { start, end } = getDateRange(filterSettings.dateRange);
        if (start && end) {
          filtered = filtered.filter(t => {
            const transDate = new Date(t.date);
            return transDate >= start && transDate <= end;
          });
        }
      }

      if (filterSettings.transactionType !== 'all') {
        filtered = filtered.filter(t =>
          t.type.toLowerCase() === filterSettings.transactionType.toLowerCase()
        );
      }

      if (filterSettings.minAmount) {
        filtered = filtered.filter(t => t.amount >= parseFloat(filterSettings.minAmount));
      }
      if (filterSettings.maxAmount) {
        filtered = filtered.filter(t => t.amount <= parseFloat(filterSettings.maxAmount));
      }

      if (filterSettings.status !== 'all') {
        filtered = filtered.filter(t =>
          t.status.toLowerCase() === filterSettings.status.toLowerCase()
        );
      }

      setFilteredTransactions(filtered);
      showMessage(`Filters applied successfully! ${filtered.length} transactions found.`, 'success');
    } catch (error) {
      showMessage('Error applying filters', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setFilterSettings({
      dateRange: 'month',
      customStartDate: '',
      customEndDate: '',
      transactionType: 'all',
      minAmount: '',
      maxAmount: '',
      status: 'all',
      autoApply: true
    });
    setFilteredTransactions(transactions);
    showMessage('Filters reset successfully!', 'success');
  };

  const saveSettings = () => {
    localStorage.setItem('transactionFilterSettings', JSON.stringify(filterSettings));
    showMessage('Settings saved successfully!', 'success');
  };

  const exportCSV = () => {
    const csv = [
      ['ID', 'Date', 'Type', 'Description', 'Amount', 'Status'],
      ...filteredTransactions.map(t => [t.id, t.date, t.type, t.description, t.amount, t.status])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showMessage('CSV exported successfully!', 'success');
  };

  const exportPDF = () => {
    const printWindow = window.open('', '_blank');
    const dateRangeText = filterSettings.dateRange === 'all' ? 'All Time' :
      filterSettings.dateRange.charAt(0).toUpperCase() + filterSettings.dateRange.slice(1);

    const totalPurchases = filteredTransactions.filter(t => t.type === 'Purchase').reduce((sum, t) => sum + t.amount, 0);
    const totalSales = filteredTransactions.filter(t => t.type === 'Sale').reduce((sum, t) => sum + t.amount, 0);

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Transaction Report</title>
          <style>
            @page {
              size: A4;
              margin: 20mm;
            }
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 20px;
              font-size: 12px;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 2px solid #333;
              padding-bottom: 10px;
            }
            .header h1 {
              margin: 0;
              font-size: 24px;
              color: #333;
            }
            .header p {
              margin: 5px 0;
              color: #666;
            }
            .summary {
              display: flex;
              justify-content: space-between;
              margin-bottom: 20px;
              background-color: #f8f9fa;
              padding: 15px;
              border-radius: 5px;
            }
            .summary-item {
              text-align: center;
            }
            .summary-item .label {
              font-size: 11px;
              color: #666;
              margin-bottom: 5px;
            }
            .summary-item .value {
              font-size: 18px;
              font-weight: bold;
              color: #333;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 10px;
              text-align: left;
            }
            th {
              background-color: #343a40;
              color: white;
              font-weight: bold;
            }
            tr:nth-child(even) {
              background-color: #f8f9fa;
            }
            .badge {
              display: inline-block;
              padding: 3px 8px;
              border-radius: 3px;
              font-size: 10px;
              font-weight: bold;
            }
            .badge-purchase {
              background-color: #dc3545;
              color: white;
            }
            .badge-sale {
              background-color: #28a745;
              color: white;
            }
            .badge-completed {
              background-color: #28a745;
              color: white;
            }
            .badge-pending {
              background-color: #ffc107;
              color: #333;
            }
            .footer {
              margin-top: 30px;
              text-align: center;
              font-size: 10px;
              color: #666;
              border-top: 1px solid #ddd;
              padding-top: 10px;
            }
            .amount {
              font-weight: bold;
              text-align: right;
            }
            @media print {
              body {
                padding: 0;
              }
              .no-print {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Transaction Report</h1>
            <p>Date Range: ${dateRangeText}</p>
            <p>Generated on: ${new Date().toLocaleString()}</p>
          </div>

          <div class="summary">
            <div class="summary-item">
              <div class="label">Total Transactions</div>
              <div class="value">${filteredTransactions.length}</div>
            </div>
            <div class="summary-item">
              <div class="label">Purchases</div>
              <div class="value" style="color: #dc3545;">${getTransactionsByType().purchases}</div>
            </div>
            <div class="summary-item">
              <div class="label">Sales</div>
              <div class="value" style="color: #28a745;">${getTransactionsByType().sales}</div>
            </div>
            <div class="summary-item">
              <div class="label">Total Amount</div>
              <div class="value">$${getTotalAmount()}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filteredTransactions.length === 0 ?
        '<tr><td colspan="5" style="text-align: center; padding: 20px;">No transactions found</td></tr>' :
        filteredTransactions.map(t => `
                  <tr>
                    <td>${new Date(t.date).toLocaleDateString()}</td>
                    <td><span class="badge badge-${t.type.toLowerCase()}">${t.type}</span></td>
                    <td>${t.description}</td>
                    <td class="amount">$${t.amount.toFixed(2)}</td>
                    <td><span class="badge badge-${t.status.toLowerCase()}">${t.status}</span></td>
                  </tr>
                `).join('')
      }
            </tbody>
          </table>

          <div class="footer">
            <p>Transaction Management System - ${new Date().getFullYear()}</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  const getTotalAmount = () => {
    return filteredTransactions.reduce((sum, t) => sum + t.amount, 0).toFixed(2);
  };

  const getTransactionsByType = () => {
    return {
      purchases: filteredTransactions.filter(t => t.type === 'Purchase').length,
      sales: filteredTransactions.filter(t => t.type === 'Sale').length
    };
  };

  return (
    <div className="min-vh-100 bg-light p-4">
      <div className="container-fluid" style={{ maxWidth: '1400px' }}>
        <div className="mb-4">
          <h1 className="display-5 fw-bold text-dark d-flex align-items-center gap-3">
            <Settings size={40} />
            Settings
          </h1>
          <p className="text-muted">Manage your transaction filters and preferences</p>
        </div>

        {message.text && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : message.type === 'info' ? 'alert-info' : 'alert-danger'} alert-dismissible fade show mb-4`} role="alert">
            <strong>{message.text}</strong>
            <button type="button" className="btn-close" onClick={() => setMessage({ text: '', type: '' })}></button>
          </div>
        )}

        <div className="row">
          <div className="col-lg-3 mb-4">
            <div className="card shadow-sm">
              <div className="card-body p-0">
                <div className="list-group list-group-flush">
                  <button
                    className={`list-group-item list-group-item-action d-flex align-items-center gap-2 ${activeTab === 'filters' ? 'active' : ''}`}
                    onClick={() => setActiveTab('filters')}
                  >
                    <Filter size={20} />
                    Transaction Filters
                  </button>
                  <button
                    className={`list-group-item list-group-item-action d-flex align-items-center gap-2 ${activeTab === 'preview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('preview')}
                  >
                    <TrendingUp size={20} />
                    Preview Results
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-9">
            {activeTab === 'filters' && (
              <div className="card shadow-sm">
                <div className="card-header bg-white">
                  <h5 className="mb-0 d-flex align-items-center gap-2">
                    <Filter size={20} />
                    Transaction Filters
                  </h5>
                </div>
                <div className="card-body">
                  <div className="mb-4">
                    <label className="form-label fw-semibold d-flex align-items-center gap-2">
                      <Calendar size={18} />
                      Quick Date Range
                    </label>
                    <div className="d-flex gap-2 flex-wrap mb-3">
                      <button
                        onClick={() => setQuickDateRange('today')}
                        className={`btn ${filterSettings.dateRange === 'today' ? 'btn-primary' : 'btn-outline-primary'}`}
                      >
                        Today
                      </button>
                      <button
                        onClick={() => setQuickDateRange('week')}
                        className={`btn ${filterSettings.dateRange === 'week' ? 'btn-primary' : 'btn-outline-primary'}`}
                      >
                        This Week
                      </button>
                      <button
                        onClick={() => setQuickDateRange('month')}
                        className={`btn ${filterSettings.dateRange === 'month' ? 'btn-primary' : 'btn-outline-primary'}`}
                      >
                        This Month
                      </button>
                      <button
                        onClick={() => setQuickDateRange('year')}
                        className={`btn ${filterSettings.dateRange === 'year' ? 'btn-primary' : 'btn-outline-primary'}`}
                      >
                        This Year
                      </button>
                    </div>

                    <select
                      name="dateRange"
                      value={filterSettings.dateRange}
                      onChange={handleFilterChange}
                      className="form-select mb-3"
                    >
                      <option value="all">All Time</option>
                      <option value="today">Today</option>
                      <option value="week">This Week</option>
                      <option value="month">This Month</option>
                      <option value="year">This Year</option>
                      <option value="custom">Custom Range</option>
                    </select>

                    {filterSettings.dateRange === 'custom' && (
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label">Start Date</label>
                          <input
                            type="date"
                            name="customStartDate"
                            value={filterSettings.customStartDate}
                            onChange={handleFilterChange}
                            className="form-control"
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">End Date</label>
                          <input
                            type="date"
                            name="customEndDate"
                            value={filterSettings.customEndDate}
                            onChange={handleFilterChange}
                            className="form-control"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold d-flex align-items-center gap-2">
                      <ShoppingCart size={18} />
                      Transaction Type
                    </label>
                    <select
                      name="transactionType"
                      value={filterSettings.transactionType}
                      onChange={handleFilterChange}
                      className="form-select"
                    >
                      <option value="all">All Transactions</option>
                      <option value="purchase">Purchase</option>
                      <option value="sale">Sale</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold d-flex align-items-center gap-2">
                      <DollarSign size={18} />
                      Amount Range
                    </label>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label text-muted small">Minimum Amount</label>
                        <input
                          type="number"
                          name="minAmount"
                          value={filterSettings.minAmount}
                          onChange={handleFilterChange}
                          className="form-control"
                          placeholder="0.00"
                          step="0.01"
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label text-muted small">Maximum Amount</label>
                        <input
                          type="number"
                          name="maxAmount"
                          value={filterSettings.maxAmount}
                          onChange={handleFilterChange}
                          className="form-control"
                          placeholder="0.00"
                          step="0.01"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">Status</label>
                    <select
                      name="status"
                      value={filterSettings.status}
                      onChange={handleFilterChange}
                      className="form-select"
                    >
                      <option value="all">All Status</option>
                      <option value="completed">Completed</option>
                      <option value="pending">Pending</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="mb-4">
                    <div className="form-check">
                      <input
                        type="checkbox"
                        name="autoApply"
                        checked={filterSettings.autoApply}
                        onChange={handleFilterChange}
                        className="form-check-input"
                        id="autoApply"
                      />
                      <label className="form-check-label" htmlFor="autoApply">
                        Auto-apply filters
                      </label>
                    </div>
                  </div>

                  <div className="d-flex gap-2 flex-wrap">
                    <button
                      onClick={applyFilters}
                      disabled={loading || filterSettings.autoApply}
                      className="btn btn-primary d-flex align-items-center gap-2"
                    >
                      <Filter size={18} />
                      {loading ? 'Applying...' : 'Apply Filters'}
                    </button>
                    <button
                      onClick={resetFilters}
                      className="btn btn-outline-secondary d-flex align-items-center gap-2"
                    >
                      <RefreshCw size={18} />
                      Reset
                    </button>
                    <button
                      onClick={saveSettings}
                      className="btn btn-success d-flex align-items-center gap-2"
                    >
                      <Save size={18} />
                      Save Settings
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'preview' && (
              <>
                <div className="row mb-4">
                  <div className="col-md-4 mb-3">
                    <div className="card shadow-sm">
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <p className="text-muted mb-1 small">Total Transactions</p>
                            <h3 className="mb-0">{filteredTransactions.length}</h3>
                          </div>
                          <div className="bg-primary bg-opacity-10 p-3 rounded">
                            <TrendingUp size={24} className="text-primary" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 mb-3">
                    <div className="card shadow-sm">
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <p className="text-muted mb-1 small">Purchases</p>
                            <h3 className="mb-0">{getTransactionsByType().purchases}</h3>
                          </div>
                          <div className="bg-danger bg-opacity-10 p-3 rounded">
                            <ShoppingCart size={24} className="text-danger" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4 mb-3">
                    <div className="card shadow-sm">
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <p className="text-muted mb-1 small">Total Amount</p>
                            <h3 className="mb-0">${getTotalAmount()}</h3>
                          </div>
                          <div className="bg-success bg-opacity-10 p-3 rounded">
                            <DollarSign size={24} className="text-success" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card shadow-sm">
                  <div className="card-header bg-white d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <h5 className="mb-0">Filtered Transactions</h5>
                    <div className="d-flex gap-2">
                      <button
                        onClick={exportCSV}
                        className="btn btn-sm btn-outline-primary d-flex align-items-center gap-2"
                      >
                        <Download size={16} />
                        Export CSV
                      </button>
                      <button
                        onClick={exportPDF}
                        className="btn btn-sm btn-outline-danger d-flex align-items-center gap-2"
                      >
                        <FileText size={16} />
                        Export PDF
                      </button>
                      <button
                        onClick={exportPDF}
                        className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-2"
                      >
                        <Printer size={16} />
                        Print
                      </button>
                    </div>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-hover mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Date</th>
                          <th>Type</th>
                          <th>Description</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTransactions.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="text-center py-5 text-muted">
                              No transactions found with current filters
                            </td>
                          </tr>
                        ) : (
                          filteredTransactions.map((transaction) => (
                            <tr key={transaction.id}>
                              <td>{new Date(transaction.date).toLocaleDateString()}</td>
                              <td>
                                <span className={`badge ${transaction.type === 'Purchase' ? 'bg-danger' : 'bg-success'}`}>
                                  {transaction.type}
                                </span>
                              </td>
                              <td>{transaction.description}</td>
                              <td className="fw-semibold">${transaction.amount.toFixed(2)}</td>
                              <td>
                                <span className={`badge ${transaction.status === 'Completed' ? 'bg-success' : 'bg-warning'}`}>
                                  {transaction.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}