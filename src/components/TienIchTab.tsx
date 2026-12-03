import React from 'react';
import {
  Shuffle,
  Zap,
  Code2,
  ArrowRight,
  CheckCircle2,
  Files,
  ListFilter,
} from 'lucide-react';

interface TienIchTabProps {
  onOpenShuffler: () => void;
  onOpenQuickExam: () => void;
  onOpenTikzSamples: () => void;
}

export const TienIchTab: React.FC<TienIchTabProps> = ({
  onOpenShuffler,
  onOpenQuickExam,
  onOpenTikzSamples,
}) => {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Tiện ích mở rộng Toán THPT
        </h1>
        <p className="text-sm text-slate-400 mt-1.5">
          Trộn đề chuyên nghiệp từ nhiều file TeX theo cấu trúc ex_test, tạo đề nhanh theo khối lớp và thư viện mã TikZ chuẩn.
        </p>
      </div>

      {/* FEATURE 1: TRỘN ĐỀ TỪ NHIỀU FILE TEX - PRIMARY WORKSPACE CARD */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8 transition-colors hover:border-emerald-500/40">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <span>Gói ex_test chuẩn 2025</span>
              <span aria-hidden="true">·</span>
              <span>Hỗ trợ nạp nhiều file .tex</span>
              <span aria-hidden="true">·</span>
              <span>Phân loại &amp; chọn số câu theo dạng</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Shuffle className="w-7 h-7 text-emerald-400 shrink-0" />
              <span>Trộn đề từ nhiều file TeX</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Tải lên một hoặc nhiều file <span className="font-mono text-emerald-300">.tex</span> chứa ngân hàng câu hỏi để tự động phân loại theo từng dạng toán, từng file nguồn hoặc mã ID <span className="font-mono text-slate-200">ex_test</span>. Chọn chính xác số câu muốn rút ra cho từng dạng và tách rành mạch Phần I (Trắc nghiệm), Phần II (Đúng/Sai), Phần III (Trả lời ngắn) và Phần IV (Tự luận).
            </p>

            {/* Feature highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <Files className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Nạp đồng thời nhiều file .tex từ các chương, bài khác nhau</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ListFilter className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Phân loại câu hỏi theo file nguồn, mục Dạng/Section hoặc mã ID ex_test</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Chọn số lượng câu lấy ngẫu nhiên cho từng dạng và ghim câu cố định</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Xuất trọn bộ LaTeX (main.tex, mainLG.tex), Excel và QR Code TNMaker</span>
              </div>
            </div>
          </div>

          {/* Primary Action */}
          <div className="flex flex-col items-stretch sm:items-end w-full lg:w-auto shrink-0 gap-2">
            <button
              onClick={onOpenShuffler}
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl font-semibold text-sm sm:text-base text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Trộn đề</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>
            <span className="text-xs text-slate-400 text-center sm:text-right">
              Hỗ trợ kéo thả nhiều file .tex hoặc nạp bộ 3 file mẫu
            </span>
          </div>
        </div>
      </div>

      {/* Remaining 2 Utility Features in clean 2-column grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quick Exam */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between hover:border-slate-700 transition-colors">
          <div className="space-y-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">
              Tạo đề nhanh theo lớp
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Sinh nhanh bộ đề theo khối lớp 10, 11, 12 hoặc THPT tổng hợp. Cho phép lọc theo từng chương và tùy chỉnh số lượng câu TN, TF, TL, TV theo ý muốn.
            </p>
          </div>

          <button
            onClick={onOpenQuickExam}
            className="mt-6 w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Mở tạo đề nhanh</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* TikZ Code Samples */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between hover:border-slate-700 transition-colors">
          <div className="space-y-3">
            <div className="w-11 h-11 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">
              Lấy code TikZ hình mẫu
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Kho mã TikZ bảng biến thiên hàm bậc hai, bậc ba, phân thức; đồ thị các hàm số; hình chóp, lăng trụ, lập phương và khối tròn xoay chuẩn ex_test.
            </p>
          </div>

          <button
            onClick={onOpenTikzSamples}
            className="mt-6 w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Xem thư viện TikZ mẫu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
