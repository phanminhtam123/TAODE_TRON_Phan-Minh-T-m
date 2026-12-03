export interface MathTopicItem {
  id: string;
  name: string;
  type: 'TN' | 'TF' | 'TL' | 'TV';
  description: string;
  sampleQuestion?: string;
  sampleAnswer?: string;
}

export interface MathChapter {
  id: string;
  name: string;
  items: MathTopicItem[];
}

export interface MathGrade {
  grade: '12' | '11' | '10';
  name: string;
  chapters: MathChapter[];
}

export const MATH_BANK: MathGrade[] = [
  {
    grade: '12',
    name: 'Lớp 12',
    chapters: [
      {
        id: 'T12_C1',
        name: 'Chương I: Ứng dụng đạo hàm để khảo sát hàm số',
        items: [
          {
            id: 'T12_C1_B1',
            name: 'T12_C1_B1 - Tính đơn điệu và cực trị hàm số',
            type: 'TN',
            description: 'Tìm khoảng đồng biến, nghịch biến, điểm cực đại, cực tiểu',
          },
          {
            id: 'T12_C1_B2',
            name: 'T12_C1_B2 - Giá trị lớn nhất, giá trị nhỏ nhất',
            type: 'TN',
            description: 'Tìm GTLN, GTNN của hàm số trên đoạn, khoảng',
          },
          {
            id: 'T12_C1_B3',
            name: 'T12_C1_B3 - Đường tiệm cận của đồ thị hàm số',
            type: 'TN',
            description: 'Xác định đường tiệm cận đứng, ngang, tiệm cận xiên',
          },
          {
            id: 'T12_C1_B4',
            name: 'T12_C1_B4 - Khảo sát và vẽ đồ thị hàm số',
            type: 'TN',
            description: 'Nhận dạng bảng biến thiên, đồ thị hàm bậc ba, phân thức',
          },
          {
            id: 'T12_C1_TF',
            name: 'T12_C1_TF - Ứng dụng đạo hàm (Đúng/Sai)',
            type: 'TF',
            description: 'Câu hỏi Đúng/Sai về đạo hàm, tiệm cận, điểm uốn',
          },
          {
            id: 'T12_C1_TL',
            name: 'T12_C1_TL - Ứng dụng đạo hàm (Trả lời ngắn)',
            type: 'TL',
            description: 'Bài toán tối ưu thực tế, tìm m để hàm số đạt cực trị',
          },
        ],
      },
      {
        id: 'T12_C2',
        name: 'Chương II: Véctơ và hệ tọa độ trong không gian',
        items: [
          {
            id: 'T12_C2_B1',
            name: 'T12_C2_B1 - Véctơ và các phép toán trong không gian',
            type: 'TN',
            description: 'Quy tắc hình hộp, ba véctơ đồng phẳng, tích vô hướng',
          },
          {
            id: 'T12_C2_B2',
            name: 'T12_C2_B2 - Tọa độ của véctơ trong không gian Oxyz',
            type: 'TN',
            description: 'Tìm tọa độ véctơ, trung điểm, trọng tâm tam giác',
          },
          {
            id: 'T12_C2_B3',
            name: 'T12_C2_B3 - Biểu thức tọa độ các phép toán véctơ',
            type: 'TN',
            description: 'Tích vô hướng, độ dài véctơ, góc giữa hai véctơ',
          },
          {
            id: 'T12_C2_TF',
            name: 'T12_C2_TF - Véctơ trong không gian (Đúng/Sai)',
            type: 'TF',
            description: 'Câu hỏi Đúng/Sai về tọa độ điểm và véctơ trong Oxyz',
          },
          {
            id: 'T12_C2_TL',
            name: 'T12_C2_TL - Véctơ trong không gian (Trả lời ngắn)',
            type: 'TL',
            description: 'Tính góc giữa 2 véctơ, độ dài đoạn thẳng, khoảng cách',
          },
        ],
      },
      {
        id: 'T12_C3',
        name: 'Chương III: Các số đặc trưng đo mức độ phân tán',
        items: [
          {
            id: 'T12_C3_B1',
            name: 'T12_C3_B1 - Khoảng biến thiên và khoảng tứ phân vị',
            type: 'TN',
            description: 'Tính R và Delta Q của mẫu số liệu ghép nhóm',
          },
          {
            id: 'T12_C3_B2',
            name: 'T12_C3_B2 - Phương sai và độ lệch chuẩn mẫu ghép nhóm',
            type: 'TN',
            description: 'Tính s^2 và s của mẫu ghép nhóm',
          },
          {
            id: 'T12_C3_TF',
            name: 'T12_C3_TF - Thống kê ghép nhóm (Đúng/Sai)',
            type: 'TF',
            description: 'Kiểm tra tính đúng sai các số đặc trưng',
          },
          {
            id: 'T12_C3_TL',
            name: 'T12_C3_TL - Thống kê ghép nhóm (Trả lời ngắn)',
            type: 'TL',
            description: 'Điền số liệu thống kê đo mức độ phân tán',
          },
        ],
      },
      {
        id: 'T12_C4',
        name: 'Chương IV: Nguyên hàm và Tích phân',
        items: [
          {
            id: 'T12_C4_B1',
            name: 'T12_C4_B1 - Khái niệm và tính chất của nguyên hàm',
            type: 'TN',
            description: 'Bảng nguyên hàm cơ bản và mở rộng',
          },
          {
            id: 'T12_C4_B2',
            name: 'T12_C4_B2 - Tích phân và các phương pháp tính',
            type: 'TN',
            description: 'Định nghĩa tích phân, đổi biến số, từng phần',
          },
          {
            id: 'T12_C4_B3',
            name: 'T12_C4_B3 - Ứng dụng hình học của tích phân',
            type: 'TN',
            description: 'Tính diện tích hình phẳng và thể tích vật thể tròn xoay',
          },
          {
            id: 'T12_C4_TF',
            name: 'T12_C4_TF - Nguyên hàm, Tích phân (Đúng/Sai)',
            type: 'TF',
            description: 'Các mệnh đề về nguyên hàm và ứng dụng thực tế',
          },
          {
            id: 'T12_C4_TL',
            name: 'T12_C4_TL - Nguyên hàm, Tích phân (Trả lời ngắn)',
            type: 'TL',
            description: 'Tính diện tích, quãng đường chuyển động',
          },
        ],
      },
      {
        id: 'T12_C5',
        name: 'Chương V: Phương trình mặt phẳng, đường thẳng, mặt cầu',
        items: [
          {
            id: 'T12_C5_B1',
            name: 'T12_C5_B1 - Phương trình mặt phẳng trong không gian',
            type: 'TN',
            description: 'Lập PTMP qua 1 điểm và có VTPT, khoảng cách từ điểm đến MP',
          },
          {
            id: 'T12_C5_B2',
            name: 'T12_C5_B2 - Phương trình mặt cầu',
            type: 'TN',
            description: 'Tâm, bán kính và lập phương trình mặt cầu',
          },
          {
            id: 'T12_C5_B3',
            name: 'T12_C5_B3 - Phương trình đường thẳng trong không gian',
            type: 'TN',
            description: 'Phương trình tham số, chính tắc của đường thẳng',
          },
          {
            id: 'T12_C5_TF',
            name: 'T12_C5_TF - Hình học Oxyz (Đúng/Sai)',
            type: 'TF',
            description: 'Vị trí tương đối giữa điểm, đường thẳng, mặt phẳng, mặt cầu',
          },
          {
            id: 'T12_C5_TL',
            name: 'T12_C5_TL - Hình học Oxyz (Trả lời ngắn)',
            type: 'TL',
            description: 'Tính khoảng cách, góc, bán kính mặt cầu',
          },
        ],
      },
      {
        id: 'T12_C6',
        name: 'Chương VI: Xác suất có điều kiện',
        items: [
          {
            id: 'T12_C6_B1',
            name: 'T12_C6_B1 - Xác suất có điều kiện',
            type: 'TN',
            description: 'Định nghĩa P(A|B) và quy tắc nhân xác suất',
          },
          {
            id: 'T12_C6_B2',
            name: 'T12_C6_B2 - Công thức xác suất toàn phần và Bayes',
            type: 'TN',
            description: 'Ứng dụng công thức Bayes vào bài toán y tế, sản xuất',
          },
          {
            id: 'T12_C6_TF',
            name: 'T12_C6_TF - Xác suất có điều kiện (Đúng/Sai)',
            type: 'TF',
            description: 'Tính đúng sai về bài toán xác suất thực tế',
          },
          {
            id: 'T12_C6_TL',
            name: 'T12_C6_TL - Xác suất có điều kiện (Trả lời ngắn)',
            type: 'TL',
            description: 'Tính giá trị xác suất làm tròn',
          },
        ],
      },
    ],
  },
  {
    grade: '11',
    name: 'Lớp 11',
    chapters: [
      {
        id: 'T11_C1',
        name: 'Chương I: Hàm số lượng giác và phương trình lượng giác',
        items: [
          { id: 'T11_C1_B1', name: 'T11_C1_B1 - Giá trị lượng giác của góc lượng giác', type: 'TN', description: 'Công thức lượng giác cơ bản' },
          { id: 'T11_C1_B2', name: 'T11_C1_B2 - Phương trình lượng giác cơ bản', type: 'TN', description: 'Giải sin x = m, cos x = m' },
          { id: 'T11_C1_TF', name: 'T11_C1_TF - Lượng giác (Đúng/Sai)', type: 'TF', description: 'Mệnh đề lượng giác' },
        ],
      },
      {
        id: 'T11_C2',
        name: 'Chương II: Dãy số, cấp số cộng và cấp số nhân',
        items: [
          { id: 'T11_C2_B1', name: 'T11_C2_B1 - Dãy số và tính chất tăng giảm', type: 'TN', description: 'Số hạng tổng quát u_n' },
          { id: 'T11_C2_B2', name: 'T11_C2_B2 - Cấp số cộng và cấp số nhân', type: 'TN', description: 'Công sai d, công bội q, tổng n số hạng S_n' },
          { id: 'T11_C2_TL', name: 'T11_C2_TL - Cấp số cộng/nhân (Trả lời ngắn)', type: 'TL', description: 'Tính u_n, S_n' },
        ],
      },
      {
        id: 'T11_C4',
        name: 'Chương IV: Quan hệ song song và vuông góc trong không gian',
        items: [
          { id: 'T11_C4_B1', name: 'T11_C4_B1 - Đường thẳng và mặt phẳng song song', type: 'TN', description: 'Định lý song song' },
          { id: 'T11_C4_B2', name: 'T11_C4_B2 - Đường thẳng vuông góc với mặt phẳng', type: 'TN', description: 'Chứng minh vuông góc, góc giữa đường và mặt' },
          { id: 'T11_C4_TF', name: 'T11_C4_TF - Hình không gian 11 (Đúng/Sai)', type: 'TF', description: 'Mệnh đề quan hệ không gian' },
        ],
      },
    ],
  },
  {
    grade: '10',
    name: 'Lớp 10',
    chapters: [
      {
        id: 'T10_C1',
        name: 'Chương I: Mệnh đề và tập hợp',
        items: [
          { id: 'T10_C1_B1', name: 'T10_C1_B1 - Mệnh đề toán học', type: 'TN', description: 'Mệnh đề phủ định, kéo theo, tương đương' },
          { id: 'T10_C1_B2', name: 'T10_C1_B2 - Tập hợp và các phép toán trên tập hợp', type: 'TN', description: 'Giao, hợp, hiệu của các tập hợp' },
          { id: 'T10_C1_TF', name: 'T10_C1_TF - Mệnh đề - Tập hợp (Đúng/Sai)', type: 'TF', description: 'Đúng sai về tập con và phép toán tập hợp' },
        ],
      },
      {
        id: 'T10_C2',
        name: 'Chương II: Bất phương trình và hệ bất phương trình bậc nhất hai ẩn',
        items: [
          { id: 'T10_C2_B1', name: 'T10_C2_B1 - Bất phương trình bậc nhất hai ẩn', type: 'TN', description: 'Miền nghiệm của BPT bậc nhất hai ẩn' },
          { id: 'T10_C2_B2', name: 'T10_C2_B2 - Hệ bất phương trình bậc nhất hai ẩn', type: 'TN', description: 'Miền nghiệm đa giác và bài toán quy hoạch' },
          { id: 'T10_C2_TL', name: 'T10_C2_TL - BPT bậc nhất 2 ẩn (Trả lời ngắn)', type: 'TL', description: 'Tìm GTLN, GTNN của F(x, y)' },
        ],
      },
      {
        id: 'T10_C3',
        name: 'Chương III: Hệ thức lượng trong tam giác',
        items: [
          { id: 'T10_C3_B1', name: 'T10_C3_B1 - Định lí cosin và định lí sin', type: 'TN', description: 'Giải tam giác, tính cạnh và góc' },
          { id: 'T10_C3_B2', name: 'T10_C3_B2 - Công thức tính diện tích tam giác', type: 'TN', description: 'Heron, R, r, chiều cao h_a' },
          { id: 'T10_C3_TF', name: 'T10_C3_TF - Hệ thức lượng tam giác (Đúng/Sai)', type: 'TF', description: 'Đúng sai về các yếu tố tam giác' },
        ],
      },
    ],
  },
];
