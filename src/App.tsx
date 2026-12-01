import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  Flame,
  Layers,
  LayoutGrid,
  LogOut,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { LoginPage } from './components/LoginPage';
import { MyOrdersView } from './components/MyOrdersView';
import { OrderCard } from './components/OrderCard';
import { OrderDetailDrawer } from './components/OrderDetailDrawer';
import { PublishOrderModal } from './components/PublishOrderModal';
import { StatsView } from './components/StatsView';
import { ToastContainer } from './components/ToastContainer';
import { ORDER_CATEGORIES } from './data/mockData';
import { Order, OrderCategory, OrderProgressStage, ToastMessage, UserAccount } from './types';
import {
  loadOrders,
  loadSession,
  loadUsers,
  resetAllDemoData,
  saveOrders,
  saveSession,
  saveUsers,
} from './utils/storage';

type ActiveTab = 'hall' | 'mine' | 'stats' | 'admin';
type BudgetRange = 'all' | 'under2k' | '2kTo4k' | 'over4k';
type SortOption = 'latest' | 'budget_desc' | 'unit_desc';

export default function App() {
  const [users, setUsers] = useState<UserAccount[]>(() => loadUsers());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => loadSession());
  const [activeTab, setActiveTab] = useState<ActiveTab>(() =>
    loadSession()?.role === 'admin' ? 'admin' : 'hall'
  );

  // Hall filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'全部' | OrderCategory>('全部');
  const [budgetRange, setBudgetRange] = useState<BudgetRange>('all');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [hideTaken, setHideTaken] = useState(false);

  // Interactive overlays
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  const addToast = (type: ToastMessage['type'], title: string, description?: string) => {
    const id = `t-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const openOrders = useMemo(() => orders.filter((o) => o.status === 'open'), [orders]);
  const totalPoolBudget = useMemo(
    () => openOrders.reduce((sum, o) => sum + o.budget, 0),
    [openOrders]
  );

  const myOrders = useMemo(
    () => (currentUser ? orders.filter((o) => o.assignedToId === currentUser.id) : []),
    [orders, currentUser]
  );

  const filteredHallOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = orders.filter((o) => {
      if (hideTaken && o.status !== 'open') return false;
      if (urgentOnly && !o.urgent) return false;
      if (selectedCategory !== '全部' && o.category !== selectedCategory) return false;
      if (budgetRange === 'under2k' && o.budget >= 2000) return false;
      if (budgetRange === '2kTo4k' && (o.budget < 2000 || o.budget > 4000)) return false;
      if (budgetRange === 'over4k' && o.budget <= 4000) return false;
      if (q) {
        const hay = `${o.title} ${o.code} ${o.industry} ${o.category} ${o.styleTags.join(' ')} ${o.brief}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Keep open orders prioritized above already-taken orders
    return [...list].sort((a, b) => {
      if (a.status === 'open' && b.status !== 'open') return -1;
      if (a.status !== 'open' && b.status === 'open') return 1;
      if (sortBy === 'budget_desc') return b.budget - a.budget;
      if (sortBy === 'unit_desc') {
        return b.budget / Math.max(b.pages, 1) - a.budget / Math.max(a.pages, 1);
      }
      return 0;
    });
  }, [orders, searchQuery, selectedCategory, budgetRange, sortBy, urgentOnly, hideTaken]);

  const handleLogin = (user: UserAccount) => {
    setCurrentUser(user);
    saveSession(user);
    setActiveTab(user.role === 'admin' ? 'admin' : 'hall');
    addToast('success', `欢迎回来，${user.name}`, `已进入${user.role === 'admin' ? '派单管理后台' : '设计师接单大厅'}`);
  };

  const handleRegister = (newUser: UserAccount) => {
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    saveSession(newUser);
    setActiveTab('hall');
    addToast('success', `注册成功，欢迎加入帧作社！`, `设计师 ${newUser.name}，现在可以开始挑选订单了`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    saveSession(null);
    setSelectedOrder(null);
    addToast('info', '已安全退出登录');
  };

  const handleAcceptOrder = (order: Order) => {
    if (!currentUser || currentUser.role !== 'designer') return;
    if (order.status !== 'open') {
      addToast('warning', '该订单已被其他设计师接走');
      return;
    }

    const nowText = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const updated: Order = {
      ...order,
      status: 'in_progress',
      assignedToId: currentUser.id,
      assignedToName: currentUser.name,
      acceptedAt: `今天 ${nowText}`,
      progressStage: '需求确认',
    };

    setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
    setSelectedOrder((prev) => (prev?.id === order.id ? updated : prev));
    addToast(
      'success',
      `接单成功！已锁定 ${order.code}`,
      `「${order.title}」已加入你的「我的订单」，预算 ¥${order.budget.toLocaleString()}`
    );
  };

  const handleUpdateStage = (orderId: string, stage: OrderProgressStage) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, progressStage: stage } : o))
    );
    addToast('info', `项目进度已更新为「${stage}」`);
  };

  const handleSubmitDelivery = (orderId: string, note: string, link: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'review',
              progressStage: '已提交待验收',
              deliveryNote: note,
              deliveryLink: link,
            }
          : o
      )
    );
    addToast('success', '稿件已提交，等待主管验收', '可切换管理员账号（admin / admin123）体验一键验收');
  };

  const handleReleaseOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'open',
              assignedToId: undefined,
              assignedToName: undefined,
              acceptedAt: undefined,
              progressStage: undefined,
              deliveryNote: undefined,
              deliveryLink: undefined,
            }
          : o
      )
    );
    addToast('info', '订单已退回接单大厅，重新开放抢单');
  };

  const handlePublishOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    addToast('success', `新订单 ${newOrder.code} 已发布`, `预算 ¥${newOrder.budget.toLocaleString()}，设计师现在可以抢单了`);
  };

  const handleApproveOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: 'completed', progressStage: '已完成交付', deadlineLabel: '已完结' }
          : o
      )
    );
    addToast('success', '验收通过，订单已标记完结结算');
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (selectedOrder?.id === orderId) setSelectedOrder(null);
    addToast('warning', '已从大厅移除该订单');
  };

  const handleResetDemo = () => {
    const fresh = resetAllDemoData();
    setOrders(fresh.orders);
    setUsers(fresh.users);
    setSelectedOrder(null);
    addToast('info', '已恢复初始演示订单数据');
  };

  // Unauthenticated -> Show Login Page
  if (!currentUser) {
    return (
      <>
        <LoginPage
          users={users}
          openOrderCount={openOrders.length}
          totalPoolBudget={totalPoolBudget}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  const isAdmin = currentUser.role === 'admin';
  const activeMyOrdersCount = myOrders.filter(
    (o) => o.status === 'in_progress' || o.status === 'review'
  ).length;
  const avgHallUnitPrice =
    openOrders.length > 0
      ? Math.round(
          openOrders.reduce((s, o) => s + o.budget / Math.max(o.pages, 1), 0) / openOrders.length
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1C1917] flex flex-col">
      {/* Top Studio Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F5F0]/90 backdrop-blur-md border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#1C1917] text-[#F7F5F0] flex items-center justify-center shadow-sm">
              <Layers className="w-4 h-4" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="font-editorial text-lg font-bold tracking-tight leading-none">
                  帧作社
                </span>
                <span className="text-[10px] font-semibold tracking-[0.18em] text-[#78716C] uppercase">
                  SLIDEWORK
                </span>
              </div>
            </div>
          </div>

          {/* Center Nav Tabs */}
          <nav className="flex items-center gap-1 bg-[#EFECE5] p-1 rounded-2xl border border-[#E2DBD0]">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-white text-[#1C1917] shadow-sm'
                    : 'text-[#686259] hover:text-[#1C1917]'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-[#D95D39]" />
                <span>派单管理</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('hall')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                activeTab === 'hall'
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-[#686259] hover:text-[#1C1917]'
              }`}
            >
              <LayoutGrid className="w-4 h-4 text-[#2347E8]" />
              <span>接单大厅</span>
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] bg-[#2347E8]/10 text-[#2347E8] tabular-nums">
                {openOrders.length}
              </span>
            </button>

            {!isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('mine')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    activeTab === 'mine'
                      ? 'bg-white text-[#1C1917] shadow-sm'
                      : 'text-[#686259] hover:text-[#1C1917]'
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  <span>我的订单</span>
                  {activeMyOrdersCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] bg-[#D95D39] text-white tabular-nums">
                      {activeMyOrdersCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('stats')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    activeTab === 'stats'
                      ? 'bg-white text-[#1C1917] shadow-sm'
                      : 'text-[#686259] hover:text-[#1C1917]'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span className="hidden md:inline">收益数据</span>
                </button>
              </>
            )}
          </nav>

          {/* Right User Profile & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setPublishOpen(true)}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2347E8] hover:bg-[#1B38BD] text-white text-xs font-semibold transition cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                发新单
              </button>
            )}

            <div className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-white border border-[#E6E0D4]">
              <div
                className="w-7 h-7 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                style={{ backgroundColor: currentUser.avatarBg }}
              >
                {currentUser.avatarText}
              </div>
              <div className="hidden md:block leading-tight">
                <div className="text-xs font-bold text-[#1C1917]">{currentUser.name}</div>
                <div className="text-[10px] text-[#78716C]">
                  {isAdmin ? '派单主管' : '签约设计师'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetDemo}
              title="重置演示订单数据"
              className="p-2 rounded-xl text-[#78716C] hover:text-[#1C1917] hover:bg-[#EFECE5] transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="退出 / 切换账号"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#686259] hover:text-[#1C1917] hover:bg-[#EFECE5] transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">切换账号</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'admin' && isAdmin && (
          <AdminDashboard
            orders={orders}
            onOpenPublish={() => setPublishOpen(true)}
            onSelectOrder={setSelectedOrder}
            onApproveOrder={handleApproveOrder}
            onReopenOrder={handleReleaseOrder}
            onDeleteOrder={handleDeleteOrder}
          />
        )}

        {activeTab === 'mine' && !isAdmin && (
          <MyOrdersView
            orders={myOrders}
            onSelectOrder={setSelectedOrder}
            onUpdateStage={handleUpdateStage}
            onSubmitDelivery={handleSubmitDelivery}
            onReleaseOrder={handleReleaseOrder}
            onGoToHall={() => setActiveTab('hall')}
          />
        )}

        {activeTab === 'stats' && !isAdmin && (
          <StatsView user={currentUser} myOrders={myOrders} />
        )}

        {activeTab === 'hall' && (
          <div className="space-y-7 animate-fade-up">
            {/* Editorial Hero Banner */}
            <section className="relative bg-[#EFECE5] bg-studio-grid border border-[#E2DBD0] rounded-3xl p-6 sm:p-8 overflow-hidden">
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#D95D39]">
                    <span>TODAY&apos;S ORDER BOARD</span>
                    <span>·</span>
                    <span>你好，{currentUser.name}</span>
                  </div>
                  <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1.5">
                    精选 PPT 接单大厅
                  </h1>
                  <p className="text-sm text-[#5C564E] mt-1.5 max-w-xl">
                    每一笔需求均已核实预算与素材完整度。点击任意卡片可预览完整 Brief，遇合适排期即可一键锁定接单。
                  </p>
                </div>

                {/* Live KPI Trio */}
                <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
                  <div className="bg-white/90 border border-[#E6E0D4] rounded-2xl px-4 py-3">
                    <div className="text-[11px] text-[#78716C]">待抢订单</div>
                    <div className="text-xl sm:text-2xl font-bold tabular-nums text-[#1C1917] mt-0.5">
                      {openOrders.length}
                      <span className="text-xs font-normal text-[#78716C] ml-0.5">单</span>
                    </div>
                  </div>
                  <div className="bg-white/90 border border-[#E6E0D4] rounded-2xl px-4 py-3">
                    <div className="text-[11px] text-[#78716C]">在池总预算</div>
                    <div className="text-xl sm:text-2xl font-bold tabular-nums text-[#2347E8] mt-0.5">
                      ¥{(totalPoolBudget / 1000).toFixed(1)}k
                    </div>
                  </div>
                  <div className="bg-white/90 border border-[#E6E0D4] rounded-2xl px-4 py-3">
                    <div className="text-[11px] text-[#78716C]">均页报价</div>
                    <div className="text-xl sm:text-2xl font-bold tabular-nums text-[#2A7B56] mt-0.5">
                      ¥{avgHallUnitPrice}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Filter & Search Toolbar */}
            <section className="bg-white border border-[#E6E0D4] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_2px_10px_rgba(28,25,23,0.02)]">
              <div className="flex flex-col md:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8C857B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索订单标题、行业、单号或风格关键词（如：路演、Keynote、Bento）..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8] transition"
                  />
                </div>

                {/* Budget & Sort Controls */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-1.5 bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl px-3 py-2">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#78716C]" />
                    <select
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value as BudgetRange)}
                      className="text-xs font-semibold text-[#1C1917] bg-transparent focus:outline-none cursor-pointer"
                    >
                      <option value="all">全部预算</option>
                      <option value="under2k">¥2,000 以下</option>
                      <option value="2kTo4k">¥2,000 - ¥4,000</option>
                      <option value="over4k">¥4,000 以上高客单</option>
                    </select>
                  </div>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="text-xs font-semibold text-[#1C1917] bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl px-3 py-2.5 focus:outline-none cursor-pointer"
                  >
                    <option value="latest">综合推荐</option>
                    <option value="budget_desc">总预算从高到低</option>
                    <option value="unit_desc">单页均价最高</option>
                  </select>
                </div>
              </div>

              {/* Category Pills & Quick Toggles */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['全部', ...ORDER_CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#1C1917] text-white'
                          : 'bg-[#F5F2EB] text-[#5C564E] hover:bg-[#EAE4D9]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-4 text-xs font-medium text-[#5C564E] shrink-0">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={urgentOnly}
                      onChange={(e) => setUrgentOnly(e.target.checked)}
                      className="rounded border-[#CFC7B8] text-[#D95D39] focus:ring-[#D95D39]"
                    />
                    <Flame className="w-3.5 h-3.5 text-[#D95D39]" />
                    仅看加急单
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={hideTaken}
                      onChange={(e) => setHideTaken(e.target.checked)}
                      className="rounded border-[#CFC7B8] text-[#2347E8] focus:ring-[#2347E8]"
                    />
                    仅看可接订单
                  </label>
                </div>
              </div>
            </section>

            {/* Order Cards Grid */}
            {filteredHallOrders.length === 0 ? (
              <div className="bg-white border border-[#E6E0D4] rounded-3xl p-14 text-center">
                <p className="font-editorial text-lg font-bold text-[#1C1917]">
                  没有找到符合当前筛选条件的订单
                </p>
                <p className="text-sm text-[#686259] mt-1">
                  试试放宽预算区间或清空搜索关键词
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('全部');
                    setBudgetRange('all');
                    setUrgentOnly(false);
                    setHideTaken(false);
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-[#1C1917] text-white text-xs font-semibold cursor-pointer"
                >
                  重置全部筛选
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredHallOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    currentUserId={currentUser.id}
                    isAdmin={isAdmin}
                    onSelect={setSelectedOrder}
                    onQuickAccept={handleAcceptOrder}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Subtle Editorial Footer */}
      <footer className="border-t border-[#E6E0D4] bg-[#FAF8F4] py-5 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#78716C]">
          <span>帧作社 SLIDEWORK · PPT 设计师专属接单工作台</span>
          <span>数据保存在当前浏览器本地 · 支持设计师接单与管理员派单全流程体验</span>
        </div>
      </footer>

      {/* Order Detail Slide-Over Drawer */}
      <OrderDetailDrawer
        order={selectedOrder}
        currentUser={currentUser}
        onClose={() => setSelectedOrder(null)}
        onAcceptOrder={handleAcceptOrder}
      />

      {/* Admin Publish Order Modal */}
      <PublishOrderModal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        onPublish={handlePublishOrder}
      />

      {/* Toasts */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
