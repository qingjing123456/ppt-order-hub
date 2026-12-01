import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  PlusCircle,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface AdminDashboardProps {
  orders: Order[];
  onOpenPublish: () => void;
  onSelectOrder: (order: Order) => void;
  onApproveOrder: (orderId: string) => void;
  onReopenOrder: (orderId: string) => void;
  onDeleteOrder: (orderId: string) => void;
}

const STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  open: { label: '待抢单', cls: 'bg-[#2347E8]/10 text-[#2347E8]' },
  in_progress: { label: '制作中', cls: 'bg-[#1C1917]/10 text-[#1C1917]' },
  review: { label: '待验收', cls: 'bg-[#D95D39]/12 text-[#D95D39]' },
  completed: { label: '已完结', cls: 'bg-[#2A7B56]/12 text-[#2A7B56]' },
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  orders,
  onOpenPublish,
  onSelectOrder,
  onApproveOrder,
  onReopenOrder,
  onDeleteOrder,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');

  const filtered = orders.filter((o) =>
    statusFilter === 'all' ? true : o.status === statusFilter
  );

  const openCount = orders.filter((o) => o.status === 'open').length;
  const reviewCount = orders.filter((o) => o.status === 'review').length;
  const activeVolume = orders
    .filter((o) => o.status !== 'completed')
    .reduce((sum, o) => sum + o.budget, 0);
  const completedVolume = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + o.budget, 0);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D95D39]">
            DISPATCH & REVIEW CONSOLE
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
            派单调度与验收后台
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenPublish}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#2347E8] hover:bg-[#1B38BD] text-white text-sm font-semibold shadow-[0_6px_18px_rgba(35,71,232,0.24)] transition cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          发布新 PPT 订单
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-5">
          <div className="text-xs text-[#686259]">大厅待接单</div>
          <div className="text-3xl font-bold tabular-nums text-[#2347E8] mt-1">{openCount}</div>
          <div className="text-[11px] text-[#8C857B] mt-1">当前面向设计师开放</div>
        </div>
        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-5">
          <div className="text-xs text-[#686259]">待主管验收</div>
          <div className="text-3xl font-bold tabular-nums text-[#D95D39] mt-1">{reviewCount}</div>
          <div className="text-[11px] text-[#8C857B] mt-1">设计师已交稿待确认</div>
        </div>
        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-5">
          <div className="text-xs text-[#686259]">在途订单总额</div>
          <div className="text-3xl font-bold tabular-nums text-[#1C1917] mt-1">
            ¥{activeVolume.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#8C857B] mt-1">待接 + 制作 + 验收中</div>
        </div>
        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-5">
          <div className="text-xs text-[#686259]">已完结结算</div>
          <div className="text-3xl font-bold tabular-nums text-[#2A7B56] mt-1">
            ¥{completedVolume.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#8C857B] mt-1">累计已验收交付</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', `全部订单 (${orders.length})`],
            ['open', `待抢单 (${openCount})`],
            ['in_progress', `制作中 (${orders.filter((o) => o.status === 'in_progress').length})`],
            ['review', `待验收 (${reviewCount})`],
            ['completed', `已完结 (${orders.filter((o) => o.status === 'completed').length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setStatusFilter(key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              statusFilter === key
                ? 'bg-[#1C1917] text-white'
                : 'bg-white border border-[#E6E0D4] text-[#686259] hover:border-[#1C1917]/40'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Orders Management List */}
      <div className="bg-white border border-[#E6E0D4] rounded-3xl overflow-hidden shadow-[0_2px_12px_rgba(28,25,23,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFECE5] bg-[#FAF8F4] text-[11px] uppercase tracking-wider text-[#78716C]">
                <th className="py-3.5 px-5 font-semibold">订单信息</th>
                <th className="py-3.5 px-4 font-semibold">预算 / 页数</th>
                <th className="py-3.5 px-4 font-semibold">状态</th>
                <th className="py-3.5 px-4 font-semibold">承接设计师</th>
                <th className="py-3.5 px-5 font-semibold text-right">管理操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EBE1] text-sm">
              {filtered.map((order) => {
                const meta = STATUS_META[order.status];
                return (
                  <tr key={order.id} className="hover:bg-[#FCFBF8] transition">
                    <td className="py-4 px-5 max-w-md">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-mono text-[#78716C]">{order.code}</span>
                        <span className="text-[11px] font-medium text-[#686259] bg-[#F3EFE7] px-2 py-0.5 rounded">
                          {order.category}
                        </span>
                        {order.urgent && (
                          <span className="text-[10px] font-bold text-[#D95D39]">加急</span>
                        )}
                      </div>
                      <div
                        onClick={() => onSelectOrder(order)}
                        className="font-semibold text-[#1C1917] hover:text-[#2347E8] cursor-pointer line-clamp-1"
                      >
                        {order.title}
                      </div>
                      {order.deliveryNote && order.status === 'review' && (
                        <div className="mt-1 text-xs text-[#D95D39] line-clamp-1">
                          交稿备注：{order.deliveryNote}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-bold tabular-nums text-[#1C1917]">
                        ¥{order.budget.toLocaleString()}
                      </div>
                      <div className="text-xs text-[#78716C] tabular-nums">
                        {order.pages} 页 · {order.deadlineLabel}
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${meta.cls}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {order.assignedToName ? (
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1917]">
                          <Users className="w-3.5 h-3.5 text-[#78716C]" />
                          <span>{order.assignedToName}</span>
                          {order.progressStage && (
                            <span className="text-[#8C857B]">({order.progressStage})</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-[#A8A29E]">未分配</span>
                      )}
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {order.status === 'review' && (
                          <button
                            type="button"
                            onClick={() => onApproveOrder(order.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2A7B56] hover:bg-[#226446] text-white transition cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            验收通过
                          </button>
                        )}
                        {(order.status === 'in_progress' || order.status === 'review') && (
                          <button
                            type="button"
                            onClick={() => onReopenOrder(order.id)}
                            title="重新放回大厅"
                            className="p-2 rounded-lg text-[#686259] hover:text-[#D95D39] hover:bg-[#D95D39]/10 transition cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectOrder(order)}
                          title="查看详情"
                          className="p-2 rounded-lg text-[#686259] hover:text-[#2347E8] hover:bg-[#2347E8]/10 transition cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteOrder(order.id)}
                          title="删除订单"
                          className="p-2 rounded-lg text-[#686259] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
