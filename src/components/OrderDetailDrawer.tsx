import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Flame,
  FolderOpen,
  Layers,
  Repeat,
  Sparkles,
  X,
} from 'lucide-react';
import { Order, UserAccount } from '../types';

interface OrderDetailDrawerProps {
  order: Order | null;
  currentUser: UserAccount;
  onClose: () => void;
  onAcceptOrder: (order: Order) => void;
}

export const OrderDetailDrawer: React.FC<OrderDetailDrawerProps> = ({
  order,
  currentUser,
  onClose,
  onAcceptOrder,
}) => {
  if (!order) return null;

  const unitPrice = Math.round(order.budget / Math.max(order.pages, 1));
  const isOpen = order.status === 'open';
  const isMine = order.assignedToId === currentUser.id;
  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#1C1917]/35 backdrop-blur-[2px] transition-opacity"
      />

      {/* Drawer Content */}
      <aside className="relative z-10 w-full max-w-xl bg-[#FAF8F4] h-full shadow-2xl border-l border-[#E2DBD0] flex flex-col animate-slide-in">
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-[#E6E0D4] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs font-mono font-semibold text-[#686259] bg-[#F3EFE7] px-2.5 py-1 rounded-md">
              {order.code}
            </span>
            <span className="text-xs font-semibold text-[#2347E8] bg-[#2347E8]/10 px-2.5 py-1 rounded-md">
              {order.category}
            </span>
            {order.urgent && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D95D39] bg-[#D95D39]/10 px-2.5 py-1 rounded-md">
                <Flame className="w-3.5 h-3.5" />
                加急单
              </span>
            )}
            {order.repeatClient && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2A7B56] bg-[#2A7B56]/10 px-2.5 py-1 rounded-md">
                <Repeat className="w-3.5 h-3.5" />
                复购老客
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#686259] hover:text-[#1C1917] hover:bg-[#F3EFE7] transition cursor-pointer"
            aria-label="关闭详情"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Title & Industry */}
          <div>
            <p className="text-xs font-semibold tracking-wider uppercase text-[#78716C] mb-1.5">
              {order.industry} · 发布于 {order.createdAt}
            </p>
            <h2 className="font-editorial text-2xl font-bold leading-snug text-[#1C1917]">
              {order.title}
            </h2>
          </div>

          {/* Key KPI Strip */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-2xl border border-[#E6E0D4] p-4">
              <div className="text-xs text-[#78716C] mb-1">项目总预算</div>
              <div className="text-xl font-bold tabular-nums text-[#2347E8]">
                ¥{order.budget.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#78716C] mt-0.5 tabular-nums">
                约 ¥{unitPrice} / 页
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-[#E6E0D4] p-4">
              <div className="text-xs text-[#78716C] mb-1">预计页数 / 比例</div>
              <div className="text-xl font-bold tabular-nums text-[#1C1917]">
                {order.pages} 页
              </div>
              <div className="text-[11px] text-[#78716C] mt-0.5">{order.aspectRatio}</div>
            </div>
            <div className="bg-white rounded-2xl border border-[#E6E0D4] p-4">
              <div className="text-xs text-[#78716C] mb-1">截稿期限</div>
              <div
                className={`text-base font-bold leading-tight mt-0.5 ${
                  order.urgent ? 'text-[#D95D39]' : 'text-[#1C1917]'
                }`}
              >
                {order.deadlineLabel}
              </div>
              <div className="text-[11px] text-[#78716C] mt-1 tabular-nums">{order.deadline}</div>
            </div>
          </div>

          {/* Project Brief */}
          <section className="bg-white rounded-2xl border border-[#E6E0D4] p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1C1917] mb-2.5">
              <FileText className="w-4 h-4 text-[#2347E8]" />
              <span>项目背景与设计需求</span>
            </div>
            <p className="text-sm leading-relaxed text-[#44403C]">{order.brief}</p>

            <div className="mt-4 pt-4 border-t border-[#F0EBE1]">
              <div className="text-xs font-semibold text-[#686259] mb-2.5">核心制作要求</div>
              <ul className="space-y-2">
                {order.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#292524]">
                    <span className="mt-1 w-5 h-5 rounded-full bg-[#F3EFE7] text-[#1C1917] text-[11px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Materials & Deliverables */}
          <section className="bg-white rounded-2xl border border-[#E6E0D4] p-5 space-y-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#1C1917] mb-1.5">
                <FolderOpen className="w-4 h-4 text-[#D95D39]" />
                <span>客户素材完备度</span>
              </div>
              <p className="text-sm text-[#44403C] bg-[#FAF8F4] border border-[#EDE7DC] rounded-xl px-3.5 py-2.5">
                {order.materialStatus}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#686259] mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>视觉风格关键词</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {order.styleTags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-1 rounded-full bg-[#F3EFE7] text-[#292524] font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#686259] mb-2">
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>需交付文件</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {order.deliverables.map((item) => (
                    <span
                      key={item}
                      className="text-xs px-2.5 py-1 rounded-full bg-[#2347E8]/8 text-[#2347E8] font-medium"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Status info if already taken */}
          {!isOpen && (
            <section className="bg-[#F3EFE7] rounded-2xl border border-[#E2DBD0] p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#2A7B56] shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-semibold text-[#1C1917]">
                  当前承接设计师：{order.assignedToName}
                  {isMine && '（你本人）'}
                </div>
                <div className="text-xs text-[#686259] mt-1 flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    接单时间：{order.acceptedAt || '刚刚'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    阶段：{order.progressStage || '制作中'}
                  </span>
                </div>
                {order.deliveryNote && (
                  <p className="mt-2 text-xs text-[#44403C] bg-white/80 rounded-lg p-2.5 border border-[#E6E0D4]">
                    交付说明：{order.deliveryNote}
                  </p>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <div className="px-6 py-4 bg-white border-t border-[#E6E0D4] flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#78716C]">预计设计师实得</div>
            <div className="text-xl font-bold tabular-nums text-[#1C1917]">
              ¥{order.budget.toLocaleString()}
              <span className="text-xs font-normal text-[#2A7B56] ml-1.5">零抽成直结</span>
            </div>
          </div>

          {isOpen && !isAdmin ? (
            <button
              type="button"
              onClick={() => onAcceptOrder(order)}
              className="px-6 py-3 rounded-xl bg-[#2347E8] hover:bg-[#1B38BD] active:scale-[0.98] text-white text-sm font-semibold shadow-[0_6px_18px_rgba(35,71,232,0.28)] transition cursor-pointer"
            >
              确认接下此单
            </button>
          ) : isOpen && isAdmin ? (
            <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F3EFE7] text-xs font-semibold text-[#686259]">
              <Clock className="w-4 h-4" />
              等待设计师抢单
            </span>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#1C1917] hover:bg-[#292524] text-white text-sm font-medium transition cursor-pointer"
            >
              关闭预览
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};
