import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { apiFetch } from '../../api/apiFetch';

const API_BASE = 'http://localhost:5151/api';

const STATUS_COLORS = ['#64748b', '#8b5cf6', '#16a34a', '#dc2626'];
const BAR_COLOR = '#f59e0b';

const STATUS_LABELS = {
  0: 'Pending',
  1: 'Deferred',
  2: 'Accepted',
  3: 'Rejected',
};

const INITIAL_STATS = {
  tickets: [],
  vehicles: [],
  products: [],
  drivers: [],
};

function toArray(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function normalizeStatus(status) {
  if (typeof status === 'number') return status;

  const normalized = String(status ?? '').toLowerCase();

  const values = {
    pending: 0,
    deferred: 1,
    accepted: 2,
    rejected: 3,
    available: 0,
    assigned: 1,
    unavailable: 2,
    onleave: 1,
    'on leave': 1,
  };

  return values[normalized] ?? -1;
}

function formatNumber(value) {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
  }).format(value);
}

function ChartCard({ title, subtitle, children }) {
  return (
    <article className="dashboard-chart-card">
      <div className="dashboard-chart-heading">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </article>
  );
}

function EmptyChart({ message = 'No data available yet.' }) {
  return <div className="dashboard-chart-empty">{message}</div>;
}

function Dashboard() {
  const [data, setData] = useState(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError('');

      try {
        const endpoints = [
          ['tickets', `${API_BASE}/Tickets`],
          ['vehicles', `${API_BASE}/Vehicles`],
          ['products', `${API_BASE}/Inventory/products`],
          ['drivers', `${API_BASE}/Drivers`],
        ];

        const results = await Promise.all(
          endpoints.map(async ([key, url]) => {
            const response = await apiFetch(url);

            if (!response.ok) {
              if (response.status === 401) {
                throw new Error(
                  'Session expired. Please sign in again.'
                );
              }

              if (response.status === 403) {
                throw new Error(
                  `You do not have permission to view ${key}.`
                );
              }

              throw new Error(
                `Failed to load ${key} (HTTP ${response.status}).`
              );
            }

            return [key, toArray(await response.json())];
          })
        );

        if (!cancelled) {
          setData(Object.fromEntries(results));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load dashboard data.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const tickets = data.tickets;
  const vehicles = data.vehicles;
  const products = data.products;
  const drivers = data.drivers;

  const availableVehicles = vehicles.filter(
    vehicle => normalizeStatus(vehicle.status) === 0
  ).length;

  const availableDrivers = drivers.filter(
    driver => normalizeStatus(driver.status) === 0
  ).length;

  const totalInventoryQuantity = products.reduce(
    (sum, product) => sum + (Number(product.quantity) || 0),
    0
  );

  const totalWeight = tickets.reduce(
    (sum, ticket) => sum + (Number(ticket.weight) || 0),
    0
  );

  const averageWeight = tickets.length
    ? totalWeight / tickets.length
    : 0;

  const statusChartData = [
    { name: 'Pending', value: tickets.filter(t => normalizeStatus(t.status) === 0).length },
    { name: 'Deferred', value: tickets.filter(t => normalizeStatus(t.status) === 1).length },
    { name: 'Accepted', value: tickets.filter(t => normalizeStatus(t.status) === 2).length },
    { name: 'Rejected', value: tickets.filter(t => normalizeStatus(t.status) === 3).length },
  ];

  const weightChartData = tickets.map((ticket, index) => ({
    name: ticket.id != null ? `#${ticket.id}` : `Shipment ${index + 1}`,
    weight: Number(ticket.weight) || 0,
  }));

  const operationsByType = Object.values(
    tickets.reduce((groups, ticket) => {
      const type = ticket.shipmentType || 'Unspecified';

      if (!groups[type]) {
        groups[type] = { name: type, operations: 0 };
      }

      groups[type].operations += 1;
      return groups;
    }, {})
  );

  const cards = [
    {
      title: 'Tickets',
      total: tickets.length,
      detail: statusChartData[0].value,
      label: 'Pending',
    },
    {
      title: 'Vehicles',
      total: vehicles.length,
      detail: availableVehicles,
      label: 'Available',
    },
    {
      title: 'Inventory',
      total: products.length,
      detail: totalInventoryQuantity,
      label: 'Total Quantity',
    },
    {
      title: 'Drivers',
      total: drivers.length,
      detail: availableDrivers,
      label: 'Available',
    },
  ];

  return (
    <section className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome to FleetFlow</p>
      </div>

      {error && (
        <div className="dashboard-error" role="alert">
          <strong>Unable to load dashboard</strong>
          <p>{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      )}

      <div className="dashboard-cards">
        {cards.map(card => (
          <div className="dashboard-card" key={card.title}>
            <div className="card-main">
              <h3>{card.title}</h3>
              <strong>
                {loading ? '...' : formatNumber(card.total)}
              </strong>
            </div>
            <div className="card-status">
              <strong>
                {loading ? '...' : formatNumber(card.detail)}
              </strong>
              <span>{card.label}</span>
            </div>
          </div>
        ))}
      </div>

      <section className="performance-section">
        <div className="performance-header">
          <h2>Performance Analysis</h2>
          <p>Shipment and fleet performance overview</p>
        </div>

        {loading ? (
          <div className="dashboard-chart-loading">
            Loading dashboard charts...
          </div>
        ) : !error ? (
          <div className="dashboard-charts-grid">
            <ChartCard
              title="Shipment Status"
              subtitle="Tickets by current status"
            >
              {tickets.length === 0 ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={STATUS_COLORS[index]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard
              title="Shipment Weight"
              subtitle="Weight per ticket in kilograms"
            >
              {tickets.length === 0 ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                    data={weightChartData}
                    margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--color-border)"
                    />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar
                      dataKey="weight"
                      name="Weight (kg)"
                      fill={BAR_COLOR}
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard
              title="Operations Overview"
              subtitle="Operations grouped by shipment type"
            >
              {operationsByType.length === 0 ? (
                <EmptyChart />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                    data={operationsByType}
                    layout="vertical"
                    margin={{ top: 8, right: 16, left: 12, bottom: 8 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--color-border)"
                    />
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={100}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="operations"
                      name="Operations"
                      fill={BAR_COLOR}
                      radius={[0, 5, 5, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>
          </div>
        ) : null}

        <div className="performance-summary">
          <div className="performance-stat">
            <span>Total Shipment Weight</span>
            <strong>
              {loading ? '...' : formatNumber(totalWeight)}
            </strong>
            <small>kg</small>
          </div>

          <div className="performance-stat">
            <span>Total Shipments</span>
            <strong>
              {loading ? '...' : formatNumber(tickets.length)}
            </strong>
            <small>shipments</small>
          </div>

          <div className="performance-stat">
            <span>Total Drivers</span>
            <strong>
              {loading ? '...' : formatNumber(drivers.length)}
            </strong>
            <small>drivers</small>
          </div>
        </div>

        <div className="average-shipment">
          <span>Average Weight per Shipment</span>
          <strong>
            {loading ? '...' : formatNumber(averageWeight)}
          </strong>
          <small>kg / shipment</small>
        </div>
      </section>
    </section>
  );
}

export default Dashboard;