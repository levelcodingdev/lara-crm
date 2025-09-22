interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trendText?: string;
  trendIcon?: React.ReactNode
}

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
}) => {
  return (
    <div className="glass-effect rounded-2xl p-6 border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;