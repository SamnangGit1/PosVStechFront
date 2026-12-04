import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, DollarSign, Activity } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import ApiConstants from '../api/constand.jsx';

const Dashboard = () => {
  const { darkMode = false } = useOutletContext() || {};
  const [stats, setStats] = useState({
    totalSales: 0,
    totalEarnings: 0,
    totalCustomers: 0,
    totalOrders: 0,
    salesGrowth: 0,
    earningsGrowth: 0,
    customersGrowth: 0,
    ordersGrowth: 0
  });

  const [revenueData, setRevenueData] = useState([]);
  const [discountData, setDiscountData] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = ApiConstants.apiurl;

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const salesResponse = await fetch(`${API_BASE_URL}/Sale`);
      const salesData = await salesResponse.json();

      const customersResponse = await fetch(`${API_BASE_URL}/Customer`);
      const customersData = await customersResponse.json();

      calculateStats(salesData, customersData);
      calculateRevenueByMonth(salesData);
      calculateDiscountUsage(salesData);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const calculateStats = (sales, customers) => {
    const now = new Date();
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const currentWeekSales = sales.filter(s => new Date(s.saleDate) >= lastWeek);
    const previousWeekSales = sales.filter(s => {
      const date = new Date(s.saleDate);
      return date >= twoWeeksAgo && date < lastWeek;
    });

    const totalSales = currentWeekSales.length;
    const previousTotalSales = previousWeekSales.length;

    const totalEarnings = currentWeekSales.reduce((sum, sale) => {
      const saleTotal = sale.saleDetails?.reduce((detailSum, detail) => {
        return detailSum + (detail.quantity * detail.price * (1 - detail.discount / 100));
      }, 0) || 0;
      return sum + saleTotal;
    }, 0);

    const previousEarnings = previousWeekSales.reduce((sum, sale) => {
      const saleTotal = sale.saleDetails?.reduce((detailSum, detail) => {
        return detailSum + (detail.quantity * detail.price * (1 - detail.discount / 100));
      }, 0) || 0;
      return sum + saleTotal;
    }, 0);

    const totalCustomers = customers.length;
    const totalOrders = sales.length;

    const salesGrowth = previousTotalSales > 0
      ? ((totalSales - previousTotalSales) / previousTotalSales * 100).toFixed(2)
      : 0;

    const earningsGrowth = previousEarnings > 0
      ? ((totalEarnings - previousEarnings) / previousEarnings * 100).toFixed(2)
      : 0;

    setStats({
      totalSales,
      totalEarnings: totalEarnings.toFixed(2),
      totalCustomers,
      totalOrders,
      salesGrowth,
      earningsGrowth,
      customersGrowth: 2.15,
      ordersGrowth: -0.91
    });
  };

  const calculateRevenueByMonth = (sales) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyRevenue = {};

    monthNames.forEach(month => {
      monthlyRevenue[month] = 0;
    });

    sales.forEach(sale => {
      const date = new Date(sale.saleDate);
      const monthName = monthNames[date.getMonth()];

      const saleTotal = sale.saleDetails?.reduce((sum, detail) => {
        return sum + (detail.quantity * detail.price * (1 - detail.discount / 100));
      }, 0) || 0;

      monthlyRevenue[monthName] += saleTotal;
    });

    const chartData = monthNames.map(month => ({
      month,
      value: parseFloat(monthlyRevenue[month].toFixed(2))
    }));

    setRevenueData(chartData);
  };

  const calculateDiscountUsage = (sales) => {
    let totalDiscounted = 0;
    let totalNonDiscounted = 0;
    const discountRanges = {
      low: 0,
      medium: 0,
      high: 0
    };

    sales.forEach(sale => {
      sale.saleDetails?.forEach(detail => {
        if (detail.discount > 0) {
          totalDiscounted++;

          if (detail.discount <= 10) {
            discountRanges.low++;
          } else if (detail.discount <= 30) {
            discountRanges.medium++;
          } else {
            discountRanges.high++;
          }
        } else {
          totalNonDiscounted++;
        }
      });
    });

    const total = totalDiscounted + totalNonDiscounted;
    const data = [
      {
        name: 'Low Discount (1-10%)',
        value: total > 0 ? parseFloat(((discountRanges.low / total) * 100).toFixed(1)) : 0,
        color: '#3b82f6'
      },
      {
        name: 'Medium Discount (11-30%)',
        value: total > 0 ? parseFloat(((discountRanges.medium / total) * 100).toFixed(1)) : 0,
        color: '#f59e0b'
      },
      {
        name: 'High Discount (31%+)',
        value: total > 0 ? parseFloat(((discountRanges.high / total) * 100).toFixed(1)) : 0,
        color: '#ef4444'
      },
      {
        name: 'No Discount',
        value: total > 0 ? parseFloat(((totalNonDiscounted / total) * 100).toFixed(1)) : 0,
        color: '#1f2937'
      }
    ];

    setDiscountData(data.filter(d => d.value > 0));
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const generateCalendarDays = () => {
    const days = [];
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  };

  const isToday = (day) => {
    if (!day) return false;
    const today = new Date();
    return day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear();
  };

  const isSelected = (day) => {
    if (!day) return false;
    return day === selectedDate.getDate() &&
      currentDate.getMonth() === selectedDate.getMonth() &&
      currentDate.getFullYear() === selectedDate.getFullYear();
  };

  const changeMonth = (offset) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

  const formatCurrentDate = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options).toUpperCase();
  };

  const formatCalendarMonth = () => {
    const options = { month: 'long', year: 'numeric' };
    return currentDate.toLocaleDateString('en-US', options);
  };

  const calendarDays = generateCalendarDays();

  const styles = {
    container: {
      minHeight: '100%',
      backgroundColor: 'transparent',
      color: darkMode ? '#e2e8f0' : '#172033',
      padding: '8px',
      width: '100%',
      boxSizing: 'border-box',
      transition: 'background-color 0.3s ease, color 0.3s ease'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '28px',
      flexWrap: 'wrap',
      gap: '16px'
    },
    title: {
      fontSize: '30px',
      fontWeight: '700',
      color: darkMode ? '#f8fafc' : '#172033',
      margin: 0
    },
    headerRight: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    dateText: {
      fontSize: '14px',
      color: darkMode ? '#cbd5e1' : '#6b7280'
    },
    refreshButton: {
      backgroundColor: '#4f46e5',
      color: 'white',
      padding: '10px 16px',
      borderRadius: '10px',
      fontSize: '14px',
      fontWeight: '500',
      border: 'none',
      cursor: 'pointer',
      transition: 'transform 0.2s'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    statCard: {
      backgroundColor: darkMode ? '#1e293b' : 'white',
      borderRadius: '16px',
      padding: '22px',
      boxShadow: darkMode ? '0 8px 24px rgba(0, 0, 0, 0.16)' : '0 8px 24px rgba(23, 32, 51, 0.045)',
      transition: 'all 0.3s ease',
      border: darkMode ? '1px solid #29364b' : '1px solid #e8edf4'
    },
    statHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '16px'
    },
    statLabel: {
      fontSize: '14px',
      color: darkMode ? '#9aa9bd' : '#718096'
    },
    iconWrapper: {
      backgroundColor: darkMode ? '#26354b' : '#eef2ff',
      padding: '10px',
      borderRadius: '11px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    statValue: {
      fontSize: '30px',
      fontWeight: '700',
      color: darkMode ? '#f8fafc' : '#172033',
      marginBottom: '6px'
    },
    trendContainer: {
      display: 'flex',
      alignItems: 'center',
      fontSize: '14px',
      gap: '8px',
      marginTop: '8px'
    },
    mainGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '16px',
      marginBottom: '20px'
    },
    card: {
      backgroundColor: darkMode ? '#1e293b' : 'white',
      borderRadius: '16px',
      padding: '22px',
      boxShadow: darkMode ? '0 8px 24px rgba(0, 0, 0, 0.16)' : '0 8px 24px rgba(23, 32, 51, 0.045)',
      transition: 'all 0.3s ease',
      border: darkMode ? '1px solid #29364b' : '1px solid #e8edf4'
    },
    cardTitle: {
      fontSize: '18px',
      fontWeight: '650',
      color: darkMode ? '#f8fafc' : '#172033',
      marginBottom: '20px'
    },
    calendarHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px'
    },
    calendarNav: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    navButton: {
      background: darkMode ? '#334155' : '#f3f4f6',
      border: 'none',
      color: darkMode ? '#cbd5e1' : '#6b7280',
      cursor: 'pointer',
      fontSize: '18px',
      padding: '4px 12px',
      borderRadius: '6px',
      transition: 'background 0.2s'
    },
    calendarGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
      gap: '8px'
    },
    dayHeader: {
      textAlign: 'center',
      fontSize: '12px',
      fontWeight: '500',
      color: darkMode ? '#94a3b8' : '#6b7280',
      marginBottom: '8px'
    },
    dayCell: {
      aspectRatio: '1',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '14px',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s'
    },
    chartCard: {
      backgroundColor: darkMode ? '#1e293b' : 'white',
      borderRadius: '16px',
      padding: '22px',
      boxShadow: darkMode ? '0 8px 24px rgba(0, 0, 0, 0.16)' : '0 8px 24px rgba(23, 32, 51, 0.045)',
      gridColumn: 'span 2',
      minWidth: 0,
      transition: 'all 0.3s ease',
      border: darkMode ? '1px solid #29364b' : '1px solid #e8edf4'
    },
    chartHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      flexWrap: 'wrap',
      gap: '12px'
    },
    bottomGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '16px'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '200px',
      color: darkMode ? '#94a3b8' : '#6b7280'
    },
    legendItem: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '12px'
    },
    legendLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    legendDot: {
      width: '12px',
      height: '12px',
      borderRadius: '50%'
    },
    legendLabel: {
      fontSize: '14px',
      color: darkMode ? '#cbd5e1' : '#6b7280'
    },
    legendValue: {
      fontSize: '14px',
      fontWeight: '500',
      color: darkMode ? '#f1f5f9' : '#1f2937'
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page" style={styles.container}>
        <div style={styles.loadingContainer}>
          <h2>Loading dashboard data...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page" style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Analytics Dashboard</h1>
        <div style={styles.headerRight}>
          <span style={styles.dateText}>{formatCurrentDate()}</span>
          <button style={styles.refreshButton} onClick={fetchDashboardData}>
            🔄 Refresh Data
          </button>
        </div>
      </div>

      <div className="dashboard-stats-grid" style={styles.statsGrid}>
        <div className="dashboard-stat-card" style={styles.statCard}>
          <div style={styles.statHeader}>
            <span style={styles.statLabel}>Sales (This Week)</span>
            <div style={styles.iconWrapper}>
              <TrendingUp style={{ width: '20px', height: '20px', color: '#3b82f6' }} />
            </div>
          </div>
          <div style={styles.statValue}>{stats.totalSales}</div>
          <div style={styles.trendContainer}>
            <span style={{ color: stats.salesGrowth >= 0 ? '#10b981' : '#ef4444', fontWeight: '500' }}>
              {stats.salesGrowth >= 0 ? '+' : ''}{stats.salesGrowth}%
            </span>
            <span style={{ color: darkMode ? '#94a3b8' : '#6b7280' }}>Since last week</span>
          </div>
        </div>

        <div className="dashboard-stat-card" style={styles.statCard}>
          <div style={styles.statHeader}>
            <span style={styles.statLabel}>Earnings (This Week)</span>
            <div style={styles.iconWrapper}>
              <DollarSign style={{ width: '20px', height: '20px', color: '#3b82f6' }} />
            </div>
          </div>
          <div style={styles.statValue}>${stats.totalEarnings}</div>
          <div style={styles.trendContainer}>
            <span style={{ color: stats.earningsGrowth >= 0 ? '#10b981' : '#ef4444', fontWeight: '500' }}>
              {stats.earningsGrowth >= 0 ? '+' : ''}{stats.earningsGrowth}%
            </span>
            <span style={{ color: darkMode ? '#94a3b8' : '#6b7280' }}>Since last week</span>
          </div>
        </div>

        <div className="dashboard-stat-card" style={styles.statCard}>
          <div style={styles.statHeader}>
            <span style={styles.statLabel}>Total Customers</span>
            <div style={styles.iconWrapper}>
              <Users style={{ width: '20px', height: '20px', color: '#3b82f6' }} />
            </div>
          </div>
          <div style={styles.statValue}>{stats.totalCustomers}</div>
          <div style={styles.trendContainer}>
            <span style={{ color: '#10b981', fontWeight: '500' }}>+{stats.customersGrowth}%</span>
            <span style={{ color: darkMode ? '#94a3b8' : '#6b7280' }}>Since last week</span>
          </div>
        </div>

        <div className="dashboard-stat-card" style={styles.statCard}>
          <div style={styles.statHeader}>
            <span style={styles.statLabel}>Total Orders</span>
            <div style={styles.iconWrapper}>
              <Activity style={{ width: '20px', height: '20px', color: '#3b82f6' }} />
            </div>
          </div>
          <div style={styles.statValue}>{stats.totalOrders}</div>
          <div style={styles.trendContainer}>
            <span style={{ color: stats.ordersGrowth >= 0 ? '#10b981' : '#ef4444', fontWeight: '500' }}>
              {stats.ordersGrowth >= 0 ? '+' : ''}{stats.ordersGrowth}%
            </span>
            <span style={{ color: darkMode ? '#94a3b8' : '#6b7280' }}>Since last week</span>
          </div>
        </div>
      </div>

      <div className="dashboard-main-grid" style={styles.mainGrid}>
        <div className="dashboard-card" style={styles.card}>
          <div style={styles.calendarHeader}>
            <h2 style={styles.cardTitle}>Calendar</h2>
            <div style={styles.calendarNav}>
              <button style={styles.navButton} onClick={() => changeMonth(-1)}>&lt;</button>
              <span style={{ fontSize: '14px', fontWeight: '500', color: darkMode ? '#cbd5e1' : '#374151' }}>
                {formatCalendarMonth()}
              </span>
              <button style={styles.navButton} onClick={() => changeMonth(1)}>&gt;</button>
            </div>
          </div>

          <div style={styles.calendarGrid}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} style={styles.dayHeader}>{day}</div>
            ))}

            {calendarDays.map((day, index) => (
              <div
                key={index}
                onClick={() => day && setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
                style={{
                  ...styles.dayCell,
                  backgroundColor: isToday(day) ? '#3b82f6' :
                    isSelected(day) ? (darkMode ? '#475569' : '#e0e7ff') :
                      day ? (darkMode ? '#334155' : '#f9fafb') : 'transparent',
                  color: isToday(day) ? 'white' : (darkMode ? '#cbd5e1' : '#374151'),
                  fontWeight: isToday(day) || isSelected(day) ? '600' : 'normal',
                  border: isSelected(day) && !isToday(day) ? '2px solid #3b82f6' : 'none'
                }}
              >
                {day}
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-card" style={styles.chartCard}>
          <div style={styles.chartHeader}>
            <h2 style={styles.cardTitle}>Revenue by Month</h2>
          </div>

          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#334155' : '#f0f0f0'} />
                <XAxis dataKey="month" stroke={darkMode ? '#94a3b8' : '#9ca3af'} style={{ fontSize: '12px' }} />
                <YAxis stroke={darkMode ? '#94a3b8' : '#9ca3af'} style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: darkMode ? '#1e293b' : 'white',
                    border: darkMode ? '1px solid #334155' : '1px solid #e5e7eb',
                    borderRadius: '8px',
                    color: darkMode ? '#f1f5f9' : '#1f2937'
                  }}
                  formatter={(value) => `$${value.toFixed(2)}`}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={styles.loadingContainer}>No revenue data available</div>
          )}
        </div>
      </div>

      <div className="dashboard-bottom-grid" style={styles.bottomGrid}>
        <div className="dashboard-card" style={styles.card}>
          <h2 style={styles.cardTitle}>Discount Usage Distribution</h2>

          {discountData.length > 0 ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={discountData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {discountData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: darkMode ? '#1e293b' : 'white',
                        border: darkMode ? '1px solid #334155' : '1px solid #e5e7eb',
                        borderRadius: '8px',
                        color: darkMode ? '#f1f5f9' : '#1f2937'
                      }}
                      formatter={(value) => `${value}%`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div>
                {discountData.map((item, index) => (
                  <div key={index} style={styles.legendItem}>
                    <div style={styles.legendLeft}>
                      <div style={{ ...styles.legendDot, backgroundColor: item.color }}></div>
                      <span style={styles.legendLabel}>{item.name}</span>
                    </div>
                    <span style={styles.legendValue}>{item.value}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={styles.loadingContainer}>No discount data available</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;