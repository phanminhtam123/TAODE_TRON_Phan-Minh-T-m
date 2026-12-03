import React, { useState } from 'react';
import { GeneralInfoConfig } from '../types';
import { Save, CheckCircle, FileText, HelpCircle, Columns, AlignCenter } from 'lucide-react';

interface ThongTinChungTabProps {
  config: GeneralInfoConfig;
  onChangeConfig: (config: GeneralInfoConfig) => void;
  onNavigateToTab2: () => void;
}

export const ThongTinChungTab: React.FC<ThongTinChungTabProps> = ({
  config,
  onChangeConfig,
  onNavigateToTab2,
}) => {
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = () => {
    localStorage.setItem('pmt_exam_config', JSON.stringify(config));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const updateField = (field: keyof GeneralInfoConfig, val: any) => {
    onChangeConfig({
      ...config,
      [field]: val,
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <span className="w-2.5 h-8 bg-amber-500 rounded-full inline-block"></span>
            CẤU HÌNH THÔNG TIN CHUNG ĐỀ THI
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Thiết lập tiêu đề Sở, Trường, Kỳ thi, Môn, Thời gian và Giáo viên cho gói đề LaTeX (ex_test)
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-4 py-2 rounded-lg text-sm font-medium animate-fadeIn">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Đã lưu thông tin cấu hình thành công!</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form: Inputs */}
        <div className="lg:col-span-7 bg-slate-900/80 rounded-2xl border border-slate-800 shadow-xl p-6 space-y-6">
          <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            Thông tin đề thi & Biên soạn
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Tiêu đề Sở / Đơn vị chủ quản
              </label>
              <input
                type="text"
                value={config.soGiaoDuc}
                onChange={e => updateField('soGiaoDuc', e.target.value)}
                placeholder="VD: SỞ GD & ĐT AN GIANG"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Tiêu đề Trường / Đơn vị thi
              </label>
              <input
                type="text"
                value={config.truong}
                onChange={e => updateField('truong', e.target.value)}
                placeholder="VD: TRƯỜNG THPT CHI LĂNG"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Tiêu đề Kỳ thi / Bài kiểm tra
            </label>
            <input
              type="text"
              value={config.kyThi}
              onChange={e => updateField('kyThi', e.target.value)}
              placeholder="VD: ĐỀ KIỂM TRA ĐỊNH KỲ GIỮA KỲ I - NĂM HỌC 2024-2025"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Môn thi / Lớp
              </label>
              <input
                type="text"
                value={config.monThi}
                onChange={e => updateField('monThi', e.target.value)}
                placeholder="VD: TOÁN HỌC 12"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Thời gian làm bài
              </label>
              <input
                type="text"
                value={config.thoiGian}
                onChange={e => updateField('thoiGian', e.target.value)}
                placeholder="VD: 90 phút"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Giáo viên biên soạn / Chân trang
            </label>
            <input
              type="text"
              value={config.giaoVien}
              onChange={e => updateField('giaoVien', e.target.value)}
              placeholder="VD: Thầy Phan Minh Tâm"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition"
            />
          </div>

          {/* Header Layout Choice */}
          <div className="pt-2 border-t border-slate-800">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
              Định dạng khung tiêu đề LaTeX
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => updateField('kieuTieuDe', 'two_col')}
                className={`flex items-center space-x-3 p-3 rounded-xl border text-left transition cursor-pointer ${
                  config.kieuTieuDe === 'two_col'
                    ? 'bg-amber-500/10 border-amber-500/60 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Columns className="w-5 h-5 flex-shrink-0" />
                <div>
                  <div className="text-sm font-semibold">Đề kiểm tra 2 cột</div>
                  <div className="text-xs text-slate-400">Chuẩn minipage Sở / Trường và Kỳ thi</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => updateField('kieuTieuDe', 'one_col')}
                className={`flex items-center space-x-3 p-3 rounded-xl border text-left transition cursor-pointer ${
                  config.kieuTieuDe === 'one_col'
                    ? 'bg-amber-500/10 border-amber-500/60 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <AlignCenter className="w-5 h-5 flex-shrink-0" />
                <div>
                  <div className="text-sm font-semibold">Tiêu đề 1 cột căn giữa</div>
                  <div className="text-xs text-slate-400">Dùng hàng tiêu đề kỳ thi chính giữa</div>
                </div>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={handleSave}
              className="inline-flex items-center px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 shadow-lg shadow-amber-950/40 transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Save className="w-4 h-4 mr-2" />
              Xác nhận lưu cấu hình
            </button>

            <button
              onClick={onNavigateToTab2}
              className="text-sm text-slate-400 hover:text-amber-400 transition cursor-pointer"
            >
              Tiếp tục sang Tab 2: Tạo đề &rarr;
            </button>
          </div>
        </div>

        {/* Right Column: Live Preview & Guide */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Preview Box */}
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center justify-between">
              <span>Xem trước Tiêu đề Đề thi</span>
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px]">
                {config.kieuTieuDe === 'two_col' ? '2 Cột' : '1 Cột'}
              </span>
            </div>

            {config.kieuTieuDe === 'two_col' ? (
              <div className="font-serif border-b-2 border-slate-900 pb-4">
                <div className="grid grid-cols-12 gap-2 text-center text-xs">
                  {/* Left column */}
                  <div className="col-span-5 border-r border-slate-300 pr-2">
                    <div className="font-semibold text-slate-700">{config.soGiaoDuc || 'SỞ GD & ĐT ...'}</div>
                    <div className="font-bold underline text-slate-900 uppercase">
                      {config.truong || 'TRƯỜNG THPT ...'}
                    </div>
                    <div className="mt-1 inline-block border border-black font-bold px-2 py-0.5 text-[10px]">
                      ĐỀ CHÍNH THỨC
                    </div>
                  </div>

                  {/* Right column */}
                  <div className="col-span-7 pl-1">
                    <div className="font-bold text-slate-900 uppercase text-[13px]">
                      {config.kyThi || 'KỲ THI ...'}
                    </div>
                    <div className="font-bold text-slate-800">MÔN: {config.monThi || 'TOÁN'}</div>
                    <div className="text-[11px] text-slate-600 italic">
                      Thời gian: {config.thoiGian || '90 phút'} (Không kể thời gian phát đề)
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-2 mt-3 pt-2 border-t border-dotted border-slate-300 text-[11px]">
                  <div className="col-span-6 text-slate-600 italic">
                    (Đề gồm có 04 trang)
                  </div>
                  <div className="col-span-6 text-right">
                    <span className="border border-black font-bold px-2 py-0.5 text-[11px]">
                      Mã đề: 101
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-2 text-[11px] text-slate-700 flex flex-wrap gap-2">
                  <span><b>Họ và tên học sinh:</b> ........................................</span>
                  <span><b>Lớp:</b> .............</span>
                  <span><b>SBD:</b> .............</span>
                </div>
              </div>
            ) : (
              <div className="font-serif text-center border-b-2 border-slate-900 pb-4">
                <h3 className="font-bold text-base uppercase text-slate-900">
                  {config.kyThi || 'KỲ THI KHẢO SÁT CHẤT LƯỢNG'} - MÃ ĐỀ: 101
                </h3>
                <p className="text-xs text-slate-700 mt-1">
                  Môn: {config.monThi} &bull; Thời gian: {config.thoiGian}
                </p>
                <p className="text-xs text-slate-600 mt-2">
                  <b>Họ và tên:</b> .................................................... <b>Lớp:</b> ............
                </p>
              </div>
            )}

            <div className="mt-3 text-[10px] text-slate-400 text-right italic">
              Chân trang: GV: {config.giaoVien || 'Thầy Phan Minh Tâm'}
            </div>
          </div>

          {/* Guide Card */}
          <div className="bg-amber-950/20 border border-amber-600/30 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-400" />
              HƯỚNG DẪN SỬ DỤNG PHẦN MỀM
            </h3>
            <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
              <p>
                <b className="text-amber-200">1. Tab Thông tin chung:</b> Nhập tiêu đề Sở, Trường, Kỳ thi, Môn học, Thời gian, Giáo viên và chọn mẫu tiêu đề.
              </p>
              <p>
                <b className="text-amber-200">2. Tab Tạo đề theo ma trận:</b> Chọn dạng toán trong cây thư mục Lớp 10, 11, 12; nhập số lượng câu; cấu hình số đề, in đáp án, xuất TeX và Excel TNMaker.
              </p>
              <p>
                <b className="text-amber-200">3. Tab Tiện ích:</b>
                <br />&bull; <b className="text-emerald-300">Nút &ldquo;Trộn đề&rdquo;:</b> Tải lên một hoặc nhiều file TeX để phân loại câu hỏi theo từng dạng, chọn số câu lấy ra cho mỗi dạng, tách riêng Phần I (TN), Phần II (Đúng/Sai), Phần III (TLN), Phần IV (Tự luận), xuất bộ file TeX, Excel TNMaker và mã QR chấm bài tự động.
                <br />&bull; <b className="text-slate-200">Tạo đề nhanh:</b> Sinh đề tức thì theo khối lớp.
                <br />&bull; <b className="text-slate-200">Lấy code TikZ:</b> Sao chép các hình mẫu BBT, đồ thị, hình không gian.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
