import React from 'react';
import { ArrowUpRight, Clock, FileText, Flame, Repeat, CheckCircle2 } from 'lucide-react';
import { Order } from '../types';

interface OrderCardProps {
  order: Order;
  currentUserId: string;
  isAdmin: boolean;
  onSelect: (order: Order) => void;
  onQuickAccept: (order: Order) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  currentUserId,
  isAdmin,
  onSelect,
  onQuickAccept,
}) => {
  const unitPrice = Math.round(order.budget / Math.max(order.pages, 1));
  const isOpen = order.status === 'open';
  const isMine = order.assignedToId === currentUserId;

  return (
    <article
      onClick={() => onSelect(order)}
      className={`group relative bg-white rounded-2xl border transition-all duration-200 p-6 flex flex-col justify-between cursor-pointer ${
        isOpen
          ? 'border-[#E6E0D4] hover:border-[#2347E8]/50 hover:shadow-[0_14px_34px_rgba(28,25,23,0.07)] hover:-translate-y-0.5'
          : 'border-[#EAE4D9] bg-[#FCFBF8] opacity-90 hover:opacity-100'
      }`}
    >
      {/* Top Meta Row */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center flex-wrap gap-1.5">
            <span className="text-[11px] font-mono font-medium text-[#78716C] bg-[#F3EFE7] px-2 py-0.5 rounded-md">
              {order.code}
            </span>
            <span className="text-[11px] font-semibold text-[#2347E8] bg-[#2347E8]/8 px-2.5 py-0.5 rounded-md">
              {order.category}
            </span>
            {order.urgent && isOpen && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D95D39] bg-[#D95D39]/10 px-2 py-0.5 rounded-md">
                <Flame className="w-3 h-3" />
                加急
              </span>
            )}
            {order.repeatClient && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2A7B56] bg-[#2A7B56]/10 px-2 py-0.5 rounded-md">
                <Repeat className="w-3 h-3" />
                老客复购
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#8C857B] shrink-0">{order.createdAt}</span>
        </div>

        {/* Title */}
        <h3 className="font-editorial text-[18px] font-bold leading-snug text-[#1C1917] group-hover:text-[#2347E8] transition-colors line-clamp-2">
          {order.title}
        </h3>

        {/* Industry & Brief Snippet */}
        <p className="mt-2 text-xs font-medium text-[#686259]">{order.industry}</p>
        <p className="mt-2 text-[13px] leading-relaxed text-[#57534E] line-clamp-2">
          {order.brief}
        </p>

        {/* Style Tags */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {order.styleTags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] text-[#5C564E] bg-[#F7F5F0] border border-[#E8E2D6] px-2.5 py-0.5 rounded-full"
            >
              {tag}
            </span>
          ))}
          <span className="text-[11px] text-[#5C564E] bg-[#F7F5F0] border border-[#E8E2D6] px-2.5 py-0.5 rounded-full">
            {order.aspectRatio}
          </span>
        </div>
      </div>

      {/* Bottom Metrics & Action */}
      <div className="mt-5 pt-4 border-t border-[#F0EBE1]">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tabular-nums text-[#1C1917]">
                ¥{order.budget.toLocaleString()}
              </span>
              <span className="text-xs font-medium text-[#78716C] tabular-nums">
                ≈ ¥{unitPrice}/页
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-3 text-xs text-[#686259]">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <FileText className="w-3.5 h-3.5 text-[#8C857B]" />
                {order.pages} 页
              </span>
              <span
                className={`inline-flex items-center gap-1 ${
                  order.urgent && isOpen ? 'text-[#D95D39] font-medium' : ''
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {order.deadlineLabel}
              </span>
            </div>
          </div>

          <div className="shrink-0">
            {isOpen ? (
              isAdmin ? (
                <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F3EFE7] text-[#1C1917] group-hover:bg-[#1C1917] group-hover:text-white transition">
                  查看详情
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickAccept(order);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#2347E8] hover:bg-[#1B38BD] text-white shadow-[0_4px_12px_rgba(35,71,232,0.22)] transition cursor-pointer"
                >
                  <span>立即接单</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )
            ) : (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  isMine
                    ? 'bg-[#2A7B56]/12 text-[#2A7B56]'
                    : 'bg-[#F1EDE5] text-[#78716C]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isMine
                  ? order.status === 'completed'
                    ? '我已完成'
                    : '我已接单'
                  : `已被 ${order.assignedToName} 接单`}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
