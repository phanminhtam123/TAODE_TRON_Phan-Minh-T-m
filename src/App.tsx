/**
 * PHẦN MỀM TẠO VÀ TRỘN ĐỀ TOÁN THPT - GÓI EX_TEST & LATEX
 * Tác giả gốc: Thầy Phan Minh Tâm - THPT Chi Lăng, An Giang
 * Phát triển trên nền tảng React & TypeScript
 */

import React, { useState, useEffect } from 'react';
import { GeneralInfoConfig } from './types';
import { DEFAULT_GENERAL_INFO } from './utils/latexTemplates';
import { Navbar } from './components/Navbar';
import { ThongTinChungTab } from './components/ThongTinChungTab';
import { TaoDeMaTranTab } from './components/TaoDeMaTranTab';
import { TienIchTab } from './components/TienIchTab';
import { ExTestShufflerModal } from './components/ExTestShufflerModal';
import { QuickExamModal } from './components/QuickExamModal';
import { TikzSamplesModal } from './components/TikzSamplesModal';

export default function App() {
  // Current active tab: 1 (Thông tin chung), 2 (Tạo đề ma trận), 3 (Tiện ích)
  const [activeTab, setActiveTab] = useState<number>(3);

  // General configuration state with localStorage loading
  const [generalConfig, setGeneralConfig] = useState<GeneralInfoConfig>(() => {
    try {
      const saved = localStorage.getItem('pmt_exam_config');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_GENERAL_INFO;
  });

  // Modal open states
  const [isShufflerOpen, setIsShufflerOpen] = useState(false);
  const [isQuickExamOpen, setIsQuickExamOpen] = useState(false);
  const [isTikzOpen, setIsTikzOpen] = useState(false);

  // Sync config changes to localStorage
  const handleChangeConfig = (newConfig: GeneralInfoConfig) => {
    setGeneralConfig(newConfig);
    try {
      localStorage.setItem('pmt_exam_config', JSON.stringify(newConfig));
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenShuffler={() => setIsShufflerOpen(true)}
      />

      {/* Main Tab Content */}
      <main className="flex-1 pb-16">
        {activeTab === 1 && (
          <ThongTinChungTab
            config={generalConfig}
            onChangeConfig={handleChangeConfig}
            onNavigateToTab2={() => setActiveTab(2)}
          />
        )}

        {activeTab === 2 && (
          <TaoDeMaTranTab
            config={generalConfig}
            onChangeConfig={handleChangeConfig}
            onOpenShuffler={() => setIsShufflerOpen(true)}
          />
        )}

        {activeTab === 3 && (
          <TienIchTab
            onOpenShuffler={() => setIsShufflerOpen(true)}
            onOpenQuickExam={() => setIsQuickExamOpen(true)}
            onOpenTikzSamples={() => setIsTikzOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span>Phần mềm Tạo &amp; Trộn Đề Toán THPT (Gói ex_test &amp; LaTeX)</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-400 font-medium">Thầy Phan Minh Tâm (THPT Chi Lăng, An Giang)</span>
          </div>

          <div className="flex items-center space-x-2 text-slate-400">
            <span>Tương thích chuẩn định dạng 2025</span>
            <span aria-hidden="true">·</span>
            <span>Chấm bài tự động qua TNMaker QR Code</span>
          </div>
        </div>
      </footer>

      {/* MODAL 1: GIAO DIỆN TRỘN ĐỀ CHUYÊN NGHIỆP TỪ NHIỀU FILE TEX (ex_test) */}
      <ExTestShufflerModal
        isOpen={isShufflerOpen}
        onClose={() => setIsShufflerOpen(false)}
        generalInfo={generalConfig}
      />

      {/* MODAL 2: TẠO ĐỀ NHANH THEO LỚP */}
      <QuickExamModal
        isOpen={isQuickExamOpen}
        onClose={() => setIsQuickExamOpen(false)}
        generalInfo={generalConfig}
      />

      {/* MODAL 3: LẤY CODE TIKZ HÌNH MẪU */}
      <TikzSamplesModal
        isOpen={isTikzOpen}
        onClose={() => setIsTikzOpen(false)}
      />
    </div>
  );
}
