import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { UserAccount } from '../types';

interface LoginPageProps {
  users: UserAccount[];
  openOrderCount: number;
  totalPoolBudget: number;
  onLogin: (user: UserAccount) => void;
  onRegister: (newUser: UserAccount) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  users,
  openOrderCount,
  totalPoolBudget,
  onLogin,
  onRegister,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [title, setTitle] = useState('商业 PPT 视觉设计师');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedUser = username.trim();
    const trimmedPass = password.trim();

    if (!trimmedUser || !trimmedPass) {
      setError('请输入完整的账号和密码');
      return;
    }

    if (mode === 'login') {
      const matched = users.find(
        (u) => u.username.toLowerCase() === trimmedUser.toLowerCase() && u.password === trimmedPass
      );
      if (!matched) {
        setError('账号或密码不正确，请核对后重试（或点击下方演示账号一键填入）');
        return;
      }
      onLogin(matched);
    } else {
      if (!displayName.trim()) {
        setError('请填写你的设计师称呼');
        return;
      }
      if (trimmedPass.length < 4) {
        setError('密码长度至少为 4 位');
        return;
      }
      const exists = users.some(
        (u) => u.username.toLowerCase() === trimmedUser.toLowerCase()
      );
      if (exists) {
        setError('该账号已被占用，请更换一个登录账号');
        return;
      }
      const colors = ['#2347E8', '#D95D39', '#2A7B56', '#7C3AED'];
      const newUser: UserAccount = {
        id: `u-designer-${Date.now()}`,
        username: trimmedUser,
        password: trimmedPass,
        name: displayName.trim(),
        role: 'designer',
        title: title.trim() || '自由 PPT 视觉设计师',
        avatarText: displayName.trim().slice(0, 1),
        avatarBg: colors[users.length % colors.length],
        specialties: ['商业路演', '企业宣传'],
        rating: 5.0,
      };
      onRegister(newUser);
    }
  };

  const fillDemoAccount = (demoUsername: string, demoPassword: string) => {
    setMode('login');
    setUsername(demoUsername);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1C1917] flex flex-col lg:flex-row">
      {/* Left Editorial Showcase Panel */}
      <div className="relative lg:w-[54%] bg-[#EFECE5] bg-studio-grid border-b lg:border-b-0 lg:border-r border-[#E2DBD0] p-8 sm:p-12 lg:p-16 flex flex-col justify-between overflow-hidden">
        {/* Decorative warm accents */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#2347E8]/8 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#D95D39]/10 blur-3xl" />

        {/* Masthead */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1C1917] text-[#F7F5F0] flex items-center justify-center shadow-sm">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-editorial text-xl font-bold tracking-tight text-[#1C1917]">
                  帧作社
                </span>
                <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#686259]">
                  SLIDEWORK
                </span>
              </div>
              <p className="text-xs text-[#686259]">精选商业演示 · 设计师专属接单工作室</p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-white/80 border border-[#E2DBD0] text-[#686259]">
            <span className="w-2 h-2 rounded-full bg-[#2A7B56]" />
            大厅实时派单中
          </span>
        </div>

        {/* Center Editorial Headline & Preview Cards */}
        <div className="relative z-10 my-10 lg:my-0 max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#D95D39] mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CURATED PRESENTATION STUDIO · ISSUE 04</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.2] tracking-tight text-[#1C1917]">
            专注好设计本身，
            <br />
            让每一份高客单 <span className="text-[#2347E8]">PPT 需求</span>
            <br />
            直达对味的设计师。
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-[#5C564E] max-w-lg">
            需求已前置梳理、预算透明标价、素材完备度一目了然。登录后即可按品类、预算与截稿周期筛选心仪订单，一键锁定排期。
          </p>

          {/* Editorial Live Snapshot Cards */}
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="bg-white/90 backdrop-blur-sm border border-[#E6E0D4] rounded-2xl p-5 shadow-[0_2px_12px_rgba(28,25,23,0.03)]">
              <div className="text-xs font-medium text-[#686259] mb-1">当前待接优质订单</div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums text-[#1C1917]">
                  {openOrderCount}
                </span>
                <span className="text-xs font-medium text-[#2A7B56]">单开放抢单</span>
              </div>
            </div>
            <div className="bg-white/90 backdrop-blur-sm border border-[#E6E0D4] rounded-2xl p-5 shadow-[0_2px_12px_rgba(28,25,23,0.03)]">
              <div className="text-xs font-medium text-[#686259] mb-1">大厅在池总预算</div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold tabular-nums text-[#2347E8]">
                  ¥{totalPoolBudget.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Sample Featured Order Strip */}
          <div className="mt-4 bg-[#1C1917] text-[#F7F5F0] rounded-2xl p-5 flex items-center justify-between gap-4 shadow-md">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] text-[#D95D39] font-semibold uppercase tracking-wider mb-1">
                <span>精选急单速递</span>
                <span>·</span>
                <span>SW-2026-089</span>
              </div>
              <div className="text-sm font-medium truncate">
                A 轮融资路演 Deck · AI 具身智能机器人赛道（24页）
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-lg font-bold tabular-nums text-white">¥4,800</div>
              <div className="text-[11px] text-[#A8A29E]">折合 ¥200/页</div>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] pt-4 border-t border-[#E2DBD0]">
          <span>© 2026 帧作社 SLIDEWORK Studio</span>
          <span>透明报价 · 版权清晰 · 极速结算</span>
        </div>
      </div>

      {/* Right Login / Register Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-[430px] animate-fade-up">
          <div className="bg-white border border-[#E6E0D4] rounded-3xl p-7 sm:p-9 shadow-[0_12px_40px_rgba(28,25,23,0.05)]">
            {/* Mode Tabs */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[#1C1917]">
                  {mode === 'login' ? '欢迎回到工作台' : '注册设计师账号'}
                </h2>
                <p className="text-sm text-[#686259] mt-1">
                  {mode === 'login'
                    ? '输入账号与密码进入接单大厅'
                    : '创建你的专属账号，即刻浏览并接取订单'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 p-1 bg-[#F3EFE7] rounded-xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-2 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#1C1917] shadow-sm'
                    : 'text-[#686259] hover:text-[#1C1917]'
                }`}
              >
                账号登录
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`py-2 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-[#1C1917] shadow-sm'
                    : 'text-[#686259] hover:text-[#1C1917]'
                }`}
              >
                设计师注册
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                      设计师昵称 / 姓名
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="例如：苏禾"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8] focus:ring-3 focus:ring-[#2347E8]/10 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                      擅长头衔（选填）
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="例如：商业路演与视觉排版设计师"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8] focus:ring-3 focus:ring-[#2347E8]/10 transition"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                  登录账号
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8C857B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={mode === 'login' ? '请输入账号（如 designer）' : '设置你的英文/数字账号'}
                    autoComplete="username"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8] focus:ring-3 focus:ring-[#2347E8]/10 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#44403C] mb-1.5">
                  登录密码
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C857B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'login' ? '请输入密码（如 123456）' : '至少 4 位密码'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#FAF8F4] border border-[#E2DBD0] rounded-xl focus:outline-none focus:bg-white focus:border-[#2347E8] focus:ring-3 focus:ring-[#2347E8]/10 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C857B] hover:text-[#1C1917] p-1 cursor-pointer"
                    aria-label="切换密码显示"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5 leading-relaxed">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#2347E8] hover:bg-[#1B38BD] active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(35,71,232,0.24)] transition cursor-pointer"
              >
                {mode === 'login' ? (
                  <>
                    <span>进入接单工作台</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>完成注册并登录</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Account Selector */}
            <div className="mt-6 pt-5 border-t border-[#EFECE5]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#686259]">快速体验演示账号（点击自动填入）</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => fillDemoAccount('designer', '123456')}
                  className="text-left p-3 rounded-xl border border-[#E6E0D4] bg-[#FAF8F4] hover:border-[#2347E8] hover:bg-[#2347E8]/[0.03] transition group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1C1917] group-hover:text-[#2347E8]">
                      设计师 · 林知夏
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#2347E8]/10 text-[#2347E8] font-medium">
                      接单端
                    </span>
                  </div>
                  <div className="text-[11px] text-[#686259] mt-1 font-mono">
                    designer / 123456
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => fillDemoAccount('admin', 'admin123')}
                  className="text-left p-3 rounded-xl border border-[#E6E0D4] bg-[#FAF8F4] hover:border-[#D95D39] hover:bg-[#D95D39]/[0.03] transition group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1C1917] group-hover:text-[#D95D39] flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      派单主管
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#D95D39]/10 text-[#D95D39] font-medium">
                      管理端
                    </span>
                  </div>
                  <div className="text-[11px] text-[#686259] mt-1 font-mono">
                    admin / admin123
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
