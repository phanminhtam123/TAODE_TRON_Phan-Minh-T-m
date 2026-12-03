import React, { useState } from 'react';
import { TIKZ_SAMPLES, TikzSample } from '../utils/tikzSamples';
import { X, Code2, Copy, Check, Eye } from 'lucide-react';

interface TikzSamplesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TikzSamplesModal: React.FC<TikzSamplesModalProps> = ({ isOpen, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'bbt' | 'dothi' | 'khonggian' | 'tronxoay'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeSample, setActiveSample] = useState<TikzSample>(TIKZ_SAMPLES[0]);

  if (!isOpen) return null;

  const filteredSamples = selectedCategory === 'all'
    ? TIKZ_SAMPLES
    : TIKZ_SAMPLES.filter(s => s.category === selectedCategory);

  const handleCopy = (sample: TikzSample) => {
    navigator.clipboard.writeText(sample.code);
    setCopiedId(sample.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-5xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500/20 text-blue-400 rounded-xl">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">LẤY MÃ TIKZ HÌNH MẪU VÀO CLIPBOARD</h2>
              <p className="text-xs text-slate-400">Chọn mẫu hình để sao chép mã TikZ chuẩn cho gói ex_test</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Pills */}
        <div className="px-6 py-3 bg-slate-900/60 border-b border-slate-800 flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Tất cả ({TIKZ_SAMPLES.length})
          </button>
          <button
            onClick={() => setSelectedCategory('bbt')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              selectedCategory === 'bbt'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Bảng biến thiên (BBT)
          </button>
          <button
            onClick={() => setSelectedCategory('dothi')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              selectedCategory === 'dothi'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Đồ thị hàm số
          </button>
          <button
            onClick={() => setSelectedCategory('khonggian')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              selectedCategory === 'khonggian'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Hình không gian
          </button>
          <button
            onClick={() => setSelectedCategory('tronxoay')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              selectedCategory === 'tronxoay'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Khối tròn xoay
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left list of items */}
          <div className="md:col-span-5 space-y-2 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-700">
            {filteredSamples.map(sample => {
              const isSelected = activeSample.id === sample.id;
              const isCopied = copiedId === sample.id;
              return (
                <div
                  key={sample.id}
                  onClick={() => setActiveSample(sample)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition flex items-center justify-between ${
                    isSelected
                      ? 'bg-blue-500/15 border-blue-500 text-white shadow-md'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
                  }`}
                >
                  <div className="flex-1 pr-2">
                    <div className="text-xs font-bold">{sample.name}</div>
                    <div className="text-[11px] text-slate-400 line-clamp-1">{sample.description}</div>
                  </div>

                  <button
                    onClick={e => {
                      e.stopPropagation();
                      handleCopy(sample);
                    }}
                    title="Sao chép mã"
                    className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1 ${
                      isCopied
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-blue-500 hover:text-white'
                    }`}
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Right code viewer */}
          <div className="md:col-span-7 bg-slate-950 rounded-2xl border border-slate-800 p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-white">{activeSample.name}</h3>
                  <p className="text-xs text-slate-400">{activeSample.description}</p>
                </div>

                <button
                  onClick={() => handleCopy(activeSample)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                    copiedId === activeSample.id
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'
                  }`}
                >
                  {copiedId === activeSample.id ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>ĐÃ SAO CHÉP!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Sao chép mã TikZ</span>
                    </>
                  )}
                </button>
              </div>

              {copiedId === activeSample.id && (
                <div className="mt-3 p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs font-medium text-center">
                  &check; Đã sao chép mã TikZ vào Clipboard! Thầy cô chỉ cần nhấn <b>Ctrl + V</b> để dán vào file LaTeX.
                </div>
              )}

              <div className="mt-3">
                <textarea
                  readOnly
                  value={activeSample.code}
                  rows={14}
                  className="w-full bg-slate-900 font-mono text-xs text-emerald-300 p-4 rounded-xl border border-slate-800 focus:outline-none scrollbar-thin scrollbar-thumb-slate-700"
                />
              </div>
            </div>

            <div className="text-[11px] text-slate-500 italic text-right">
              Gói yêu cầu: \usepackage&#123;tikz,tkz-tab,tkz-euclide&#125;
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
