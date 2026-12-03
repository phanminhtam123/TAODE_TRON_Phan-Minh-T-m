import React from 'react';
import { FileText, Shuffle, Sparkles, BookOpen, Layers, CheckCircle2 } from 'lucide-react';

interface NavbarProps {
  activeTab: number;
  setActiveTab: (tab: number) => void;
  onOpenShuffler: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenShuffler }) => {
  return (
    <header className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-indigo-800/40 sticky top-0 z-30 shadow-lg backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-indigo-600 to-emerald-400 p-[2px] shadow-md shadow-indigo-950/50 flex-shrink-0">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                <FileText className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-white font-bold text-base sm:text-lg tracking-tight">
                  TẠO & TRỘN ĐỀ TOÁN THPT
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  ex_test 2025
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Thầy Phan Minh Tâm — THPT Chi Lăng, An Giang
              </p>
            </div>
          </div>

          {/* Quick Action Button for Trộn Đề */}
          <div className="hidden md:flex items-center space-x-2 shrink-0">
            <button
              onClick={onOpenShuffler}
              className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-4 h-4 mr-2" />
              Trộn đề TeX
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 border-t border-slate-800/80 pt-1 -mb-px overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab(1)}
            className={`flex items-center space-x-2 py-2.5 px-4 text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 1
                ? 'border-amber-400 text-amber-300 bg-white/5 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Tab 1: Thông tin chung</span>
          </button>

          <button
            onClick={() => setActiveTab(2)}
            className={`flex items-center space-x-2 py-2.5 px-4 text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 2
                ? 'border-amber-400 text-amber-300 bg-white/5 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Tab 2: Tạo đề theo ma trận</span>
          </button>

          <button
            onClick={() => setActiveTab(3)}
            className={`flex items-center space-x-2 py-2.5 px-4 text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 3
                ? 'border-amber-400 text-amber-300 bg-white/5 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Tab 3: Tiện ích mở rộng</span>
          </button>
        </div>
      </div>
    </header>
  );
};
