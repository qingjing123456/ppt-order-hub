import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { Order, OrderProgressStage } from '../types';

interface MyOrdersViewProps {
  orders: Order[];
  onSelectOrder: (order: Order) => void;
  onUpdateStage: (orderId: string, stage: OrderProgressStage) => void;
  onSubmitDelivery: (orderId: string, note: string, link: string) => void;
  onReleaseOrder: (orderId: string) => void;
  onGoToHall: () => void;
}

const STAGES: OrderProgressStage[] = [
  '需求确认',
  '版式定调',
  '内页精修',
  '已提交待验收',
  '已完成交付',
];

export const MyOrdersView: React.FC<MyOrdersViewProps> = ({
  orders,
  onSelectOrder,
  onUpdateStage,
  onSubmitDelivery,
  onReleaseOrder,
  onGoToHall,
}) => {
  const [filter, setFilter] = useState<'all' | 'in_progress' | 'review' | 'completed'>('all');
  const [submittingOrderId, setSubmittingOrderId] = useState<string | null>(null);
  const [deliveryNote, setDeliveryNote] = useState('');
  const [deliveryLink, setDeliveryLink] = useState('');

  const filtered = orders.filter((o) => (filter === 'all' ? true : o.status === filter));

  const openSubmitForm = (order: Order) => {
    setSubmittingOrderId(order.id);
    setDeliveryNote(order.deliveryNote || '已完成全本排版精修与字体打包，请派单主管查收。');
    setDeliveryLink(order.deliveryLink || `https://slidework.demo/deliver/${order.code}.pptx`);
  };

  const handleConfirmSubmit = (orderId: string) => {
    onSubmitDelivery(orderId, deliveryNote.trim(), deliveryLink.trim());
    setSubmittingOrderId(null);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Sub-header & Status Pills */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D95D39]">
            MY WORKSPACE
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
            我的承接订单
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: `全部 (${orders.length})` },
            {
              key: 'in_progress',
              label: `制作中 (${orders.filter((o) => o.status === 'in_progress').length})`,
            },
            {
              key: 'review',
              label: `待验收 (${orders.filter((o) => o.status === 'review').length})`,
            },
            {
              key: 'completed',
              label: `已完成 (${orders.filter((o) => o.status === 'completed').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key as typeof filter)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                filter === tab.key
                  ? 'bg-[#1C1917] text-white'
                  : 'bg-white border border-[#E6E0D4] text-[#686259] hover:border-[#1C1917]/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E6E0D4] rounded-3xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F3EFE7] text-[#686259] flex items-center justify-center mx-auto mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-editorial text-lg font-bold text-[#1C1917]">
            当前分类下暂无订单
          </h3>
          <p className="text-sm text-[#686259] mt-1">
            去接单大厅挑选一个匹配你风格的 PPT 订单吧
          </p>
          <button
            type="button"
            onClick={onGoToHall}
            className="mt-5 px-5 py-2.5 rounded-xl bg-[#2347E8] hover:bg-[#1B38BD] text-white text-sm font-semibold transition cursor-pointer"
          >
            前往接单大厅
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const currentStageIdx = Math.max(
              0,
              STAGES.indexOf(order.progressStage || '需求确认')
            );
            const isSubmitting = submittingOrderId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white border border-[#E6E0D4] rounded-2xl p-6 shadow-[0_2px_10px_rgba(28,25,23,0.03)]"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2 mb-2">
                      <span className="text-xs font-mono font-semibold text-[#78716C] bg-[#F3EFE7] px-2 py-0.5 rounded-md">
                        {order.code}
                      </span>
                      <span className="text-xs font-semibold text-[#2347E8] bg-[#2347E8]/10 px-2.5 py-0.5 rounded-md">
                        {order.category}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-md ${
                          order.status === 'completed'
                            ? 'bg-[#2A7B56]/12 text-[#2A7B56]'
                            : order.status === 'review'
                            ? 'bg-[#D95D39]/12 text-[#D95D39]'
                            : 'bg-[#1C1917]/8 text-[#1C1917]'
                        }`}
                      >
                        {order.status === 'completed'
                          ? '已完成结算'
                          : order.status === 'review'
                          ? '已交稿 · 等待主管验收'
                          : '制作推进中'}
                      </span>
                    </div>

                    <h3
                      onClick={() => onSelectOrder(order)}
                      className="font-editorial text-xl font-bold text-[#1C1917] hover:text-[#2347E8] transition cursor-pointer"
                    >
                      {order.title}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#686259]">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <FileText className="w-3.5 h-3.5" />
                        {order.pages} 页 · {order.aspectRatio}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        截稿：{order.deadline}
                      </span>
                      <span>接单时间：{order.acceptedAt || '刚刚'}</span>
                    </div>
                  </div>

                  <div className="shrink-0 flex lg:flex-col items-end justify-between gap-1">
                    <div className="text-2xl font-bold tabular-nums text-[#1C1917]">
                      ¥{order.budget.toLocaleString()}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectOrder(order)}
                      className="text-xs font-semibold text-[#2347E8] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      查看完整需求单
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Progress Stepper */}
                <div className="mt-5 pt-5 border-t border-[#F0EBE1]">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-[#686259]">项目制作进度</span>
                    {order.status === 'in_progress' && (
                      <span className="text-[11px] text-[#78716C]">
                        点击阶段节点可实时更新进度
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {STAGES.map((stage, idx) => {
                      const reached = idx <= currentStageIdx;
                      const clickable = order.status === 'in_progress' && idx <= 2;
                      return (
                        <button
                          key={stage}
                          type="button"
                          disabled={!clickable}
                          onClick={() => clickable && onUpdateStage(order.id, stage)}
                          className={`px-3 py-2 rounded-xl text-xs font-medium border text-left transition flex items-center gap-1.5 ${
                            reached
                              ? 'bg-[#2347E8]/8 border-[#2347E8]/30 text-[#2347E8]'
                              : 'bg-[#FAF8F4] border-[#EAE4D9] text-[#8C857B]'
                          } ${clickable ? 'cursor-pointer hover:border-[#2347E8]' : 'cursor-default'}`}
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              reached ? 'text-[#2347E8]' : 'text-[#CFC7B8]'
                            }`}
                          />
                          <span className="truncate">{stage}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Delivery Note Preview if review/completed */}
                {order.deliveryNote && order.status !== 'in_progress' && (
                  <div className="mt-4 bg-[#FAF8F4] border border-[#EAE4D9] rounded-xl px-4 py-3 text-xs text-[#44403C]">
                    <span className="font-semibold text-[#1C1917]">交付说明：</span>
                    {order.deliveryNote}
                    {order.deliveryLink && (
                      <span className="ml-2 text-[#2347E8] font-mono break-all">
                        ({order.deliveryLink})
                      </span>
                    )}
                  </div>
                )}

                {/* Inline Submit Delivery Panel */}
                {isSubmitting && (
                  <div className="mt-4 p-4 rounded-2xl bg-[#FAF8F4] border border-[#2347E8]/30 space-y-3">
                    <div className="text-xs font-bold text-[#1C1917]">提交终稿待派单主管验收</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#686259] mb-1">
                          交付文件链接 / 网盘地址
                        </label>
                        <input
                          type="text"
                          value={deliveryLink}
                          onChange={(e) => setDeliveryLink(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-[#E2DBD0] rounded-lg focus:outline-none focus:border-[#2347E8]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#686259] mb-1">
                          交付备注说明
                        </label>
                        <input
                          type="text"
                          value={deliveryNote}
                          onChange={(e) => setDeliveryNote(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-white border border-[#E2DBD0] rounded-lg focus:outline-none focus:border-[#2347E8]"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSubmittingOrderId(null)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#686259] hover:bg-[#EFECE5] cursor-pointer"
                      >
                        取消
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmSubmit(order.id)}
                        className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#2347E8] text-white hover:bg-[#1B38BD] cursor-pointer"
                      >
                        确认提交验收
                      </button>
                    </div>
                  </div>
                )}

                {/* Action Footer for In-Progress Orders */}
                {order.status === 'in_progress' && !isSubmitting && (
                  <div className="mt-4 pt-4 border-t border-[#F0EBE1] flex flex-wrap items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => onReleaseOrder(order.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-[#686259] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      退回接单大厅
                    </button>
                    <button
                      type="button"
                      onClick={() => openSubmitForm(order)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2347E8] hover:bg-[#1B38BD] text-white shadow-sm transition cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      提交稿件验收
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
