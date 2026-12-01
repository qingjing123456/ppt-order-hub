import React, { useState } from 'react';
import { Flame, PlusCircle, X } from 'lucide-react';
import { ORDER_CATEGORIES } from '../data/mockData';
import { Order, OrderCategory } from '../types';

interface PublishOrderModalProps {
  open: boolean;
  onClose: () => void;
  onPublish: (order: Order) => void;
}

export const PublishOrderModal: React.FC<PublishOrderModalProps> = ({
  open,
  onClose,
  onPublish,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<OrderCategory>('商业路演');
  const [industry, setIndustry] = useState('');
  const [budget, setBudget] = useState('3500');
  const [pages, setPages] = useState('25');
  const [deadline, setDeadline] = useState('2026-12-06 18:00');
  const [deadlineLabel, setDeadlineLabel] = useState('4 天后截稿');
  const [urgent, setUrgent] = useState(false);
  const [repeatClient, setRepeatClient] = useState(false);
  const [styleTagsText, setStyleTagsText] = useState('极简高级, 数据图表, 16:9');
  const [materialStatus, setMaterialStatus] = useState('文案终稿与品牌 VI 素材已备齐');
  const [brief, setBrief] = useState('');
  const [requirementsText, setRequirementsText] = useState(
    '先出 3 页风格定调稿确认\n核心数据页需重新绘制可视化图表'
  );
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !brief.trim()) {
      setError('请至少填写订单标题和需求简介');
      return;
    }

    const numBudget = Math.max(300, Number(budget) || 2000);
    const numPages = Math.max(1, Number(pages) || 20);
    const randomCode = `SW-2026-${Math.floor(100 + Math.random() * 899)}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      code: randomCode,
      title: title.trim(),
      category,
      industry: industry.trim() || '商业综合 / 定制演示',
      budget: numBudget,
      pages: numPages,
      deadline: deadline.trim() || '2026-12-07 18:00',
      deadlineLabel: urgent ? '48h 加急' : deadlineLabel.trim() || '3 天后截稿',
      urgent,
      repeatClient,
      styleTags: styleTagsText
        .split(/[,，、]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4),
      aspectRatio: '16:9',
      deliverables: ['可编辑 .pptx', '高清 PDF'],
      materialStatus: materialStatus.trim() || '客户素材已整理完毕',
      brief: brief.trim(),
      requirements: requirementsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      status: 'open',
      createdAt: '刚刚发布',
    };

    onPublish(newOrder);
    // Reset form
    setTitle('');
    setIndustry('');
    setBrief('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#1C1917]/40 backdrop-blur-[2px]"
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl border border-[#E6E0D4] shadow-2xl flex flex-col overflow-hidden animate-fade-up">
        <div className="px-6 py-5 border-b border-[#EFECE5] flex items-center justify-between bg-[#FAF8F4]">
          <div>
            <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
              发布新 PPT 订单至接单大厅
            </h3>
            <p className="text-xs text-[#686259] mt-0.5">
              发布后，所有设计师登录即可在大厅顶部看到并抢接此单
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#686259] hover:text-[#1C1917] hover:bg-[#EFECE5] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
              订单标题 *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：B 轮融资路演 PPT · 低空经济无人机方案"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                订单品类
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as OrderCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
              >
                {ORDER_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                客户行业
              </label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="例如：新能源 / SaaS 科技"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                总预算 (¥)
              </label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full px-3 py-2.5 text-sm tabular-nums bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                预计页数
              </label>
              <input
                type="number"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                className="w-full px-3 py-2.5 text-sm tabular-nums bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                截稿标签
              </label>
              <input
                type="text"
                value={deadlineLabel}
                onChange={(e) => setDeadlineLabel(e.target.value)}
                placeholder="3 天后截稿"
                className="w-full px-3 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                具体截稿时间
              </label>
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1C1917] cursor-pointer">
              <input
                type="checkbox"
                checked={urgent}
                onChange={(e) => setUrgent(e.target.checked)}
                className="rounded border-[#CFC7B8] text-[#D95D39] focus:ring-[#D95D39]"
              />
              <Flame className="w-3.5 h-3.5 text-[#D95D39]" />
              标记为加急单
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1C1917] cursor-pointer">
              <input
                type="checkbox"
                checked={repeatClient}
                onChange={(e) => setRepeatClient(e.target.checked)}
                className="rounded border-[#CFC7B8] text-[#2A7B56] focus:ring-[#2A7B56]"
              />
              标记为复购老客
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                风格标签（逗号分隔）
              </label>
              <input
                type="text"
                value={styleTagsText}
                onChange={(e) => setStyleTagsText(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                客户素材情况
              </label>
              <input
                type="text"
                value={materialStatus}
                onChange={(e) => setMaterialStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
              需求背景说明 *
            </label>
            <textarea
              rows={3}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="简要描述客户背景、演讲场景及核心设计目标..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
              制作要求（每行一条）
            </label>
            <textarea
              rows={2}
              value={requirementsText}
              onChange={(e) => setRequirementsText(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8]"
            />
          </div>

          {error && (
            <div className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2">
              {error}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#686259] hover:bg-[#F3EFE7] transition cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#2347E8] hover:bg-[#1B38BD] text-white shadow-[0_4px_14px_rgba(35,71,232,0.25)] transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              立即发布到大厅
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
