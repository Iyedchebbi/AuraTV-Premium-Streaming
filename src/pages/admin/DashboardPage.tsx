import { useEffect, useState } from 'react';
import { categoriesService, channelsService } from '../../services/insforge';
import { Tv, Tag, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
  const [categoriesCount, setCategoriesCount] = useState(0);
  const [channelsCount, setChannelsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const categories = await categoriesService.getAll();
        const channels = await channelsService.getAll();
        setCategoriesCount(categories.length);
        setChannelsCount(channels.length);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const stats = [
    { label: 'Total Channels', value: channelsCount, icon: Tv, color: 'bg-blue-500' },
    { label: 'Total Categories', value: categoriesCount, icon: Tag, color: 'bg-green-500' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-900">Quick Stats</h2>
        </div>
        <p className="text-gray-600">
          You have <span className="font-semibold text-primary-600">{channelsCount}</span> channels across{' '}
          <span className="font-semibold text-primary-600">{categoriesCount}</span> categories.
        </p>
      </div>
    </div>
  );
}
