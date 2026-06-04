// client/src/pages/Admin/Analytics.jsx
import React from 'react';
import { useSelector } from 'react-redux';
import { useGetAnalyticsQuery } from '../../redux/api/usersApi';
import { formatPrice } from '../../utils/formatPrice';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, ShoppingBag, Package } from 'lucide-react';

const Analytics = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const { data, isLoading } = useGetAnalyticsQuery(undefined, {
    skip: !userInfo?.token || userInfo?.role !== 'admin',
  });

  if (isLoading) return <div className="p-6">Loading analytics...</div>;

  const stats = [
    { title: 'Total Revenue', value: formatPrice(data?.totalRevenue || 0), icon: <TrendingUp className="w-6 h-6" />, color: 'bg-green-100 text-green-600' },
    { title: 'Total Orders', value: data?.totalOrders || 0, icon: <ShoppingBag className="w-6 h-6" />, color: 'bg-blue-100 text-blue-600' },
    { title: 'Total Products', value: data?.totalProducts || 0, icon: <Package className="w-6 h-6" />, color: 'bg-amber-100 text-amber-600' },
    { title: 'Total Users', value: data?.totalUsers || 0, icon: <Users className="w-6 h-6" />, color: 'bg-purple-100 text-purple-600' },
  ];

  const COLORS = ['#16a34a', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899'];

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <h2 className="text-2xl font-bold font-heading text-gray-900 mb-6 pb-4">Dashboard Overview</h2>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.title}</p>
              <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Revenue Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-6">Revenue Overview (Mocked)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.chartData || [{month: 'Jan', revenue: 4000}, {month: 'Feb', revenue: 3000}, {month: 'Mar', revenue: 5000}, {month: 'Apr', revenue: 7000}]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value/1000}k`} />
                <Tooltip cursor={{fill: '#f3f4f6'}} formatter={(value) => formatPrice(value)} />
                <Bar dataKey="revenue" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders Line Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-6">Orders Growth (Mocked)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.chartData || [{month: 'Jan', orders: 40}, {month: 'Feb', orders: 30}, {month: 'Mar', orders: 50}, {month: 'Apr', orders: 70}]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 8}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-6">Recent Orders</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-3 font-medium text-gray-500 rounded-l-lg">ID</th>
                  <th className="p-3 font-medium text-gray-500">Date</th>
                  <th className="p-3 font-medium text-gray-500">Total</th>
                  <th className="p-3 font-medium text-gray-500 rounded-r-lg">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.recentOrders?.map(order => (
                  <tr key={order._id}>
                    <td className="p-3 font-mono">...{order._id.substring(18)}</td>
                    <td className="p-3">{order.createdAt.substring(0, 10)}</td>
                    <td className="p-3 font-medium">{formatPrice(order.totalPrice)}</td>
                    <td className="p-3 capitalize">
                      <span className={`px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium`}>{order.status}</span>
                    </td>
                  </tr>
                ))}
                {!data?.recentOrders?.length && (
                  <tr><td colSpan="4" className="p-4 text-center text-gray-500">No recent orders</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category breakdown (Mocked) */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
          <h3 className="font-bold text-gray-900 mb-6">Category Distribution</h3>
          <div className="flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Pumps', value: 400 },
                    { name: 'Irrigation', value: 300 },
                    { name: 'Motors', value: 300 },
                    { name: 'Pipes', value: 200 }
                  ]}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {[
                    { name: 'Pumps', value: 400 },
                    { name: 'Irrigation', value: 300 },
                    { name: 'Motors', value: 300 },
                    { name: 'Pipes', value: 200 }
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
