import React from 'react';
import { Award, CheckCircle2, Coins, TrendingUp } from 'lucide-react';
import { Order, UserAccount } from '../types';

interface StatsViewProps {
  user: UserAccount;
  myOrders: Order[];
}

export const StatsView: React.FC<StatsViewProps> = ({ user, myOrders }) => {
  const completedOrders = myOrders.filter((o) => o.status === 'completed');
  const activeOrders = myOrders.filter(
    (o) => o.status === 'in_progress' || o.status === 'review'
  );

  const completedIncome = completedOrders.reduce((s, o) => s + o.budget, 0);
  const pendingIncome = activeOrders.reduce((s, o) => s + o.budget, 0);
  const totalPages = myOrders.reduce((s, o) => s + o.pages, 0);
  const avgPerPage =
    totalPages > 0 ? Math.round((completedIncome + pendingIncome) / totalPages) : 0;

  // Category distribution
  const catMap = new Map<string, { count: number; amount: number }>();
  myOrders.forEach((o) => {
    const prev = catMap.get(o.category) || { count: 0, amount: 0 };
    catMap.set(o.category, { count: prev.count + 1, amount: prev.amount + o.budget });
  });
  const categories = Array.from(catMap.entries()).sort((a, b) => b[1].amount - a[1].amount);
  const maxAmount = Math.max(...categories.map((c) => c[1].amount), 1);

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#D95D39]">
          DESIGNER INSIGHTS
        </p>
        <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
          {user.name}的收益与接单数据
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#686259]">
            <span>已结算收入</span>
            <CheckCircle2 className="w-4 h-4 text-[#2A7B56]" />
          </div>
          <div className="text-3xl font-bold tabular-nums text-[#2A7B56] mt-2">
            ¥{completedIncome.toLocaleString()}
          </div>
          <div className="text-xs text-[#8C857B] mt-1">共 {completedOrders.length} 笔已完结</div>
        </div>

        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#686259]">
            <span>进行中预计入账</span>
            <Coins className="w-4 h-4 text-[#2347E8]" />
          </div>
          <div className="text-3xl font-bold tabular-nums text-[#2347E8] mt-2">
            ¥{pendingIncome.toLocaleString()}
          </div>
          <div className="text-xs text-[#8C857B] mt-1">共 {activeOrders.length} 笔制作/验收中</div>
        </div>

        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#686259]">
            <span>平均单页客单价</span>
            <TrendingUp className="w-4 h-4 text-[#D95D39]" />
          </div>
          <div className="text-3xl font-bold tabular-nums text-[#1C1917] mt-2">
            ¥{avgPerPage}
            <span className="text-sm font-normal text-[#78716C]"> /页</span>
          </div>
          <div className="text-xs text-[#8C857B] mt-1">累计制作 {totalPages} 页演示稿</div>
        </div>

        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#686259]">
            <span>工作室综合评分</span>
            <Award className="w-4 h-4 text-[#C27803]" />
          </div>
          <div className="text-3xl font-bold tabular-nums text-[#1C1917] mt-2">
            {user.rating?.toFixed(1) || '5.0'}
          </div>
          <div className="text-xs text-[#8C857B] mt-1">优质设计师优先派单权益</div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white border border-[#E6E0D4] rounded-3xl p-6 sm:p-8">
        <h3 className="font-editorial text-lg font-bold text-[#1C1917] mb-1">
          承接品类收益分布
        </h3>
        <p className="text-xs text-[#686259] mb-6">
          基于你已接取的订单自动统计，帮助你聚焦高单价擅长赛道
        </p>

        {categories.length === 0 ? (
          <p className="text-sm text-[#8C857B] py-6">
            暂无接单记录，去接单大厅拿下你的第一单后即可生成数据画像。
          </p>
        ) : (
          <div className="space-y-4">
            {categories.map(([cat, info]) => {
              const pct = Math.max(12, Math.round((info.amount / maxAmount) * 100));
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-semibold text-[#1C1917]">
                      {cat}
                      <span className="text-xs font-normal text-[#78716C] ml-2">
                        {info.count} 单
                      </span>
                    </span>
                    <span className="font-bold tabular-nums text-[#1C1917]">
                      ¥{info.amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-[#F3EFE7] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2347E8] to-[#5B78F6] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
