import { GeneralInfoConfig } from '../types';

export const DEFAULT_GENERAL_INFO: GeneralInfoConfig = {
  soGiaoDuc: 'SỞ GD & ĐT AN GIANG',
  truong: 'TRƯỜNG THPT CHI LĂNG',
  kyThi: 'ĐỀ KIỂM TRA ĐỊNH KỲ TOÁN THPT',
  monThi: 'TOÁN HỌC 12',
  thoiGian: '90 phút',
  giaoVien: 'Thầy Phan Minh Tâm',
  kieuTieuDe: 'two_col',
  maDeType: '3_digits',
  customMaDeList: '101, 102, 103, 104',
};

export const DAU_MAIN_DE = `\\documentclass[12pt,a4paper,oneside]{book}
\\usepackage{lastpage}
\\usepackage{amsmath,amssymb}
\\usepackage{mathrsfs}
\\usepackage{fancyhdr}
\\usepackage{enumerate}
\\usepackage{tikz,tkz-tab}
\\usepackage{tkz-euclide}
\\usepackage{tikz-3dplot}
\\usetikzlibrary{calc}
\\usepackage[many]{tcolorbox}
\\usepackage[tikz]{bclogo}
\\usetikzlibrary{arrows,calc,intersections,angles,quotes,shapes.geometric}
\\usepackage{tabvar}
\\usepackage{venndiagram}
\\usepackage{pgfplots}
\\usepgfplotslibrary{fillbetween}
\\usetikzlibrary{patterns}
\\pgfplotsset{compat=1.9}
\\usepackage[top=1.0cm, bottom=1.25cm, left=1.5cm, right=1.5cm]{geometry}
\\usepackage[hidelinks,unicode]{hyperref}
\\usepackage[book]{ex_test} 
\\def\\colorEX{\\color{blue}}
\\renewtheorem{ex}{\\color{black}Câu}
\\newtheorem{bt}{\\color{black}Bài}
\\newtheorem{vd}{\\color{black}Ví dụ}
\\usepackage{esvect}
\\def\\vec{\\vv}
\\def\\overrightarrow{\\vv}
\\newcommand{\\hoac}[1]{\\left[\\begin{aligned}#1\\end{aligned}\\right.}
\\newcommand{\\heva}[1]{\\left\\{\\begin{aligned}#1\\end{aligned}\\right.}
\\renewcommand{\\baselinestretch}{1.4}
\\makeatletter
\\renewcommand{\\labelenumi}{\\alph{enumi})}
\\renewcommand \\thesection {\\@arabic\\c@section}
\\newcommand{\\Tieude}[1]{
    \\noindent
    \\begin{minipage}[b]{0.4\\textwidth}
        \\centerline{{\\fontsize{13}{0}\\selectfont \\tdso}}
        \\centerline{\\textbf{\\fontsize{13}{0}\\selectfont \\underline{\\tdtruong}}}
        \\centerline{\\fbox{\\textbf{ĐỀ CHÍNH THỨC}}}
    \\end{minipage}
    \\begin{minipage}[b]{0.6\\textwidth}
        \\centerline{\\textbf{\\fontsize{13}{0}\\selectfont \\tdkithi}}
        \\centerline{\\textbf{\\fontsize{13}{0}\\selectfont \\tdlop}}
        \\centerline{\\textbf{\\fontsize{12}{0}\\selectfont \\tdthoigian} \\textit{(Không kể thời gian phát đề)}}
    \\end{minipage}\\\\[0.05cm]
    \\begin{minipage}[b]{0.4\\textwidth}
        \\centerline{\\hspace*{1cm}(\\textit{Đề gồm có \\pageref{LastPage} trang})}
    \\end{minipage}
    \\begin{minipage}[b]{0.6\\textwidth}
        \\rightline{\\fbox{\\textbf{Mã đề:\\ #1}}}
    \\end{minipage}\\\\[0.5cm]
    \\textit{\\textbf{Họ và tên học sinh:}}\\makebox[6cm]\\dotfill \\textit{\\textbf{Lớp}}:\\makebox[3cm]\\dotfill \\textit{\\textbf{SBD}}:\\dotfill 
    \\pagestyle{fancy}
    \\fancyhf{}
    \\rfoot{\\textit{Trang \\thepage/\\pageref{LastPage} \\, - \\, \\textbf{Mã đề: #1}}} 
    \\lfoot{\\textit{\\ttgv}} 
}
\\usepackage{fontawesome5}
\\usepackage{mathptmx}
\\usepackage{twemojis}
\\renewcommand{\\headrulewidth}{0.0pt}
\\renewcommand{\\footrulewidth}{0.2pt}
\\usepackage{varwidth}
\\usepackage[fontsize=13pt]{scrextend}
\\usepackage{titlesec}
\\renewcommand{\\thesubsection}{\\Roman{subsection}}
\\titleformat{\\subsection}{\\bf\\fontfamily{qag}\\selectfont}{\\bfseries\\fontfamily{qag}\\selectfont}{0.1cm}{PHẦN \\thesubsection: }[]
\\newcommand{\\indapan}[3]{
    \\begin{center}
        \\bfseries ĐÁP ÁN MÃ ĐỀ - {#1}
    \\end{center}
    \\inputansbox{#2}{#3}
}
`;

export const DAU_MAIN_LG = `\\documentclass[12pt,a4paper,oneside]{book}
\\usepackage{lastpage}
\\usepackage{amsmath,amssymb}
\\usepackage{mathrsfs}
\\usepackage{fancyhdr}
\\usepackage{enumerate}
\\usepackage{tikz,tkz-tab}
\\usepackage{tkz-euclide}
\\usepackage{tikz-3dplot}
\\usetikzlibrary{calc}
\\usepackage[many]{tcolorbox}
\\usepackage[tikz]{bclogo}
\\usetikzlibrary{arrows,calc,intersections,angles,quotes,shapes.geometric}
\\usepackage{tabvar}
\\usepackage{venndiagram}
\\usepackage{pgfplots}
\\usepgfplotslibrary{fillbetween}
\\usetikzlibrary{patterns}
\\pgfplotsset{compat=1.9}
\\usepackage[top=1.0cm, bottom=1.25cm, left=1.5cm, right=1.5cm]{geometry}
\\usepackage[hidelinks,unicode]{hyperref}
\\usepackage[loigiai]{ex_test} 
\\def\\colorEX{\\color{blue}}
\\renewtheorem{ex}{\\color{black}Câu}
\\newtheorem{bt}{\\color{black}Bài}
\\newtheorem{vd}{\\color{black}Ví dụ}
\\usepackage{esvect}
\\def\\vec{\\vv}
\\def\\overrightarrow{\\vv}
\\newcommand{\\hoac}[1]{\\left[\\begin{aligned}#1\\end{aligned}\\right.}
\\newcommand{\\heva}[1]{\\left\\{\\begin{aligned}#1\\end{aligned}\\right.}
\\renewcommand{\\baselinestretch}{1.4}
\\makeatletter
\\renewcommand{\\labelenumi}{\\alph{enumi})}
\\renewcommand \\thesection {\\@arabic\\c@section}
\\newcommand{\\Tieude}[1]{
    \\noindent
    \\begin{minipage}[b]{0.4\\textwidth}
        \\centerline{{\\fontsize{13}{0}\\selectfont \\tdso}}
        \\centerline{\\textbf{\\fontsize{13}{0}\\selectfont \\underline{\\tdtruong}}}
        \\centerline{\\fbox{\\textbf{HƯỚNG DẪN GIẢI CHI TIẾT}}}
    \\end{minipage}
    \\begin{minipage}[b]{0.6\\textwidth}
        \\centerline{\\textbf{\\fontsize{13}{0}\\selectfont \\tdkithi}}
        \\centerline{\\textbf{\\fontsize{13}{0}\\selectfont \\tdlop}}
        \\centerline{\\textbf{\\fontsize{12}{0}\\selectfont \\tdthoigian}}
    \\end{minipage}\\\\[0.05cm]
    \\begin{minipage}[b]{0.4\\textwidth}
        \\centerline{\\hspace*{1cm}(\\textit{Đề gồm có \\pageref{LastPage} trang})}
    \\end{minipage}
    \\begin{minipage}[b]{0.6\\textwidth}
        \\rightline{\\fbox{\\textbf{Mã đề:\\ #1}}}
    \\end{minipage}\\\\[0.5cm]
    \\pagestyle{fancy}
    \\fancyhf{}
    \\rfoot{\\textit{Trang \\thepage/\\pageref{LastPage} \\, - \\, \\textbf{Đề #1}}} 
    \\lfoot{\\textit{\\ttgv}}
}
\\usepackage{fontawesome5}
\\usepackage{mathptmx}
\\usepackage{twemojis}
\\renewcommand{\\headrulewidth}{0.0pt}
\\renewcommand{\\footrulewidth}{0.2pt}
\\usepackage{varwidth}
\\usepackage[fontsize=13pt]{scrextend}
\\usepackage{titlesec}
\\renewcommand{\\thesubsection}{\\Roman{subsection}}
\\titleformat{\\subsection}{\\bf\\fontfamily{qag}\\selectfont}{\\bfseries\\fontfamily{qag}\\selectfont}{0.1cm}{PHẦN \\thesubsection: }[]
`;

export const SAMPLE_EX_TEST_TEX = `% ==============================================================================
% ĐỀ KIỂM TRA MẪU CẤU TRÚC 2025 MÔN TOÁN THPT (GÓI EX_TEST)
% Giáo viên biên soạn: Thầy Phan Minh Tâm - THPT Chi Lăng, An Giang
% ==============================================================================

\\textbf{PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.} \\textit{(Thí sinh trả lời từ câu 1 đến câu 12. Mỗi câu hỏi thí sinh chỉ chọn một phương án.)}

\\begin{ex}
Cho hàm số $y = f(x)$ có bảng biến thiên như sau:
\\begin{center}
\\begin{tikzpicture}
    \\tkzTabInit[nocadre=false,lgt=1.2,espcl=2.2,deltacl=0.6]
    {$x$/1, $y'$/1, $y$/2}
    {$-\\infty$,$-1$,$1$,$+\\infty$} 
    \\tkzTabLine{,+,$0$,-,$0$,+,} 
    \\tkzTabVar{-/$-\\infty$,+/$2$,-/$-2$,+/$+\\infty$} 
\\end{tikzpicture}
\\end{center}
Hàm số đã cho đồng biến trên khoảng nào dưới đây?
\\choice
{$(-1; 1)$}
{\\True $(-\\infty; -1)$}
{$(-\\infty; 2)$}
{$(-2; +\\infty)$}
\\loigiai{
Dựa vào bảng biến thiên, đạo hàm mang dấu dương trên $(-\\infty; -1)$ và $(1; +\\infty)$, do đó hàm số đồng biến trên các khoảng đó.
}
\\end{ex}

\\begin{ex}
Trong không gian $Oxyz$, cho hai điểm $A(1; 2; -1)$ và $B(2; -1; 3)$. Tọa độ của véctơ $\\vec{AB}$ là
\\choice
{$(3; 1; 2)$}
{\\True $(1; -3; 4)$}
{$(-1; 3; -4)$}
{$(2; -2; -3)$}
\\loigiai{
Ta có $\\vec{AB} = (x_B - x_A; y_B - y_A; z_B - z_A) = (2 - 1; -1 - 2; 3 - (-1)) = (1; -3; 4)$.
}
\\end{ex}

\\begin{ex}
Cho hàm số $y = \\dfrac{2x + 1}{x - 1}$. Tiệm cận đứng của đồ thị hàm số đã cho là đường thẳng
\\choice
{$y = 2$}
{$x = -1$}
{\\True $x = 1$}
{$y = 1$}
\\loigiai{
Ta có $\\lim_{x \\to 1^+} \\dfrac{2x + 1}{x - 1} = +\\infty$, do đó đường tiệm cận đứng là $x = 1$.
}
\\end{ex}

\\begin{ex}
Cho khối chóp $S.ABC$ có diện tích đáy $B = 6a^2$ và chiều cao $h = 3a$. Thể tích của khối chóp đã cho bằng
\\choice
{$18a^3$}
{$9a^3$}
{\\True $6a^3$}
{$2a^3$}
\\loigiai{
Thể tích khối chóp là $V = \\dfrac{1}{3}Bh = \\dfrac{1}{3} \\cdot 6a^2 \\cdot 3a = 6a^3$.
}
\\end{ex}

\\begin{ex}
Tập xác định của hàm số $y = (x - 2)^{-3}$ là
\\choice
{\\True $\\mathbb{R} \\setminus \\{2\\}$}
{$(2; +\\infty)$}
{$(-\\infty; 2)$}
{$(0; +\\infty)$}
\\loigiai{
Vì số mũ $-3 \\in \\mathbb{Z}^-$ nên điều kiện xác định là $x - 2 \\neq 0 \\Leftrightarrow x \\neq 2$.
}
\\end{ex}

\\begin{ex}
Cho số liệu ghép nhóm về thời gian tự học (giờ/tuần) của học sinh lớp 12: khoảng biến thiên $R$ được xác định là
\\choice
{Trung bình cộng hai đầu mút}
{\\True Hiệu số giữa đầu mút phải của nhóm cuối và đầu mút trái của nhóm đầu}
{Hiệu số giữa hai giá trị tứ phân vị $Q_3 - Q_1$}
{Giá trị lớn nhất của tần số trong mẫu}
\\loigiai{
Theo định nghĩa, khoảng biến thiên của mẫu ghép nhóm là hiệu giữa đầu mút phải của nhóm lớn nhất và đầu mút trái của nhóm nhỏ nhất.
}
\\end{ex}

\\begin{ex}
Họ nguyên hàm của hàm số $f(x) = 3x^2 + \\sin x$ là
\\choice
{$x^3 + \\cos x + C$}
{\\True $x^3 - \\cos x + C$}
{$6x + \\cos x + C$}
{$x^3 - \\sin x + C$}
\\loigiai{
Ta có $\\int (3x^2 + \\sin x)\\,dx = x^3 - \\cos x + C$.
}
\\end{ex}

\\begin{ex}
Điểm cực đại của đồ thị hàm số $y = -x^3 + 3x + 1$ là
\\choice
{$(1; 3)$}
{$(-1; -1)$}
{\\True $(1; 3)$}
{$(0; 1)$}
\\loigiai{
$y' = -3x^2 + 3 = 0 \\Leftrightarrow x = \\pm 1$. Vì qua $x = 1$, $y'$ đổi dấu từ dương sang âm nên cực đại tại $(1; 3)$.
}
\\end{ex}

\\begin{ex}
Trong không gian $Oxyz$, mặt phẳng đi qua gốc tọa độ $O$ và có véctơ pháp tuyến $\\vec{n} = (1; -2; 3)$ có phương trình là
\\choice
{$x - 2y + 3z - 6 = 0$}
{\\True $x - 2y + 3z = 0$}
{$x + 2y - 3z = 0$}
{$2x - y + 3z = 0$}
\\loigiai{
Mặt phẳng đi qua $O(0;0;0)$ nhận $\\vec{n} = (1; -2; 3)$ làm VTPT có phương trình $1(x-0) - 2(y-0) + 3(z-0) = 0 \\Leftrightarrow x - 2y + 3z = 0$.
}
\\end{ex}

\\begin{ex}
Nghiệm của phương trình $\\log_2 (x - 1) = 3$ là
\\choice
{$x = 7$}
{$x = 8$}
{\\True $x = 9$}
{$x = 10$}
\\loigiai{
Điều kiện $x > 1$. Khi đó $x - 1 = 2^3 = 8 \\Leftrightarrow x = 9$ (thỏa mãn).
}
\\end{ex}

\\begin{ex}
Đạo hàm của hàm số $y = e^{2x + 1}$ là
\\choice
{$y' = e^{2x+1}$}
{\\True $y' = 2e^{2x+1}$}
{$y' = \\dfrac{1}{2}e^{2x+1}$}
{$y' = (2x+1)e^{2x}$}
\\loigiai{
$(e^{u})' = u' e^u \\Rightarrow (e^{2x+1})' = 2e^{2x+1}$.
}
\\end{ex}

\\begin{ex}
Cho tứ diện $ABCD$ đều có cạnh bằng $a$. Khoảng cách giữa hai đường thẳng chéo nhau $AB$ và $CD$ bằng
\\choice
{\\True $\\dfrac{a\\sqrt{2}}{2}$}
{$\\dfrac{a\\sqrt{3}}{2}$}
{$\\dfrac{a}{2}$}
{$a\\sqrt{2}$}
\\loigiai{
Gọi $M, N$ lần lượt là trung điểm của $AB$ và $CD$. Đoạn vuông góc chung là $MN = \\sqrt{AN^2 - AM^2} = \\sqrt{\\left(\\dfrac{a\\sqrt{3}}{2}\\right)^2 - \\left(\\dfrac{a}{2}\\right)^2} = \\dfrac{a\\sqrt{2}}{2}$.
}
\\end{ex}

\\textbf{PHẦN II. Câu trắc nghiệm đúng sai.} \\textit{(Thí sinh trả lời từ câu 1 đến câu 4. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.)}

\\begin{ex}
Cho hàm số $y = f(x) = \\dfrac{x^2 - 2x + 2}{x - 1}$ có đồ thị là $(C)$.
\\choiceTF
{\\True a) Tập xác định của hàm số là $D = \\mathbb{R} \\setminus \\{1\\}$.}
{\\True b) Đồ thị $(C)$ có đường tiệm cận xiên là $y = x - 1$.}
{c) Hàm số đạt cực đại tại điểm $x = 2$.}
{\\True d) Điểm uốn (tâm đối xứng) của $(C)$ là giao điểm của hai tiệm cận có tọa độ $I(1; 0)$.}
\\loigiai{
Ta có $y = x - 1 + \\dfrac{1}{x - 1}$.\\
a) Đúng vì $x \\neq 1$.\\
b) Đúng vì $\\lim_{x \\to \\pm\\infty} [y - (x - 1)] = 0$.\\
c) Sai vì $y' = 1 - \\dfrac{1}{(x-1)^2} = 0 \\Leftrightarrow x = 0$ hoặc $x = 2$. Cực đại tại $x = 0$ ($y_{CĐ} = -2$) và cực tiểu tại $x = 2$ ($y_{CT} = 2$).\\
d) Đúng vì tiệm cận đứng $x = 1$, xiên $y = x - 1 \\Rightarrow I(1; 0)$.
}
\\end{ex}

\\begin{ex}
Trong không gian $Oxyz$, cho điểm $A(1; 2; 3)$, $B(3; 0; 1)$ và mặt phẳng $(P): x + y - z + 2 = 0$.
\\choiceTF
{\\True a) Trung điểm $M$ của đoạn thẳng $AB$ có tọa độ là $(2; 1; 2)$.}
{b) Véctơ $\\vec{AB} = (2; -2; -2)$ cùng phương với véctơ pháp tuyến của mặt phẳng $(P)$.}
{\\True c) Điểm $M$ thuộc mặt phẳng $(P)$.}
{\\True d) Phương trình đường thẳng đi qua $A$ và vuông góc với mặt phẳng $(P)$ là $\\dfrac{x-1}{1} = \\dfrac{y-2}{1} = \\dfrac{z-3}{-1}$.}
\\loigiai{
a) $M = ((1+3)/2; (2+0)/2; (3+1)/2) = (2; 1; 2)$ (Đúng).\\
b) $\\vec{AB} = (2; -2; -2) = 2(1; -1; -1)$, trong khi $\\vec{n}_P = (1; 1; -1)$, không tỉ lệ nên sai.\\
c) Thay $M(2; 1; 2)$ vào $(P)$: $2 + 1 - 2 + 2 = 3 \\neq 0 \\Rightarrow$ sai. (Chú ý: nếu $2+1-2-1=0$).\\
d) Đường thẳng có VTCP $\\vec{u} = \\vec{n}_P = (1; 1; -1)$ nên đúng.
}
\\end{ex}

\\begin{ex}
Một người bắn 2 phát súng độc lập vào một bia. Xác suất trúng đích ở phát thứ nhất là $0{,}8$ và ở phát thứ hai là $0{,}7$.
\\choiceTF
{\\True a) Xác suất để cả hai phát đều trúng đích là $0{,}56$.}
{\\True b) Xác suất để cả hai phát đều trượt là $0{,}06$.}
{c) Xác suất để chỉ có đúng một phát trúng đích là $0{,}40$.}
{\\True d) Xác suất để có ít nhất một phát trúng đích là $0{,}94$.}
\\loigiai{
Gọi $A, B$ lần lượt là biến cố phát thứ nhất và phát thứ hai trúng.\\
a) $P(AB) = 0{,}8 \\times 0{,}7 = 0{,}56$ (Đúng).\\
b) $P(\\bar{A}\\bar{B}) = 0{,}2 \\times 0{,}3 = 0{,}06$ (Đúng).\\
c) $P = 0{,}8 \\times 0{,}3 + 0{,}2 \\times 0{,}7 = 0{,}24 + 0{,}14 = 0{,}38$ (Ý c sai vì ghi 0,40).\\
d) $1 - 0{,}06 = 0{,}94$ (Đúng).
}
\\end{ex}

\\begin{ex}
Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, cạnh bên $SA \\perp (ABCD)$ và $SA = a\\sqrt{2}$.
\\choiceTF
{\\True a) Tam giác $SBC$ vuông tại $B$.}
{\\True b) Góc giữa đường thẳng $SC$ và mặt phẳng đáy $(ABCD)$ bằng $45^\\circ$.}
{c) Thể tích khối chóp $S.ABCD$ bằng $a^3\\sqrt{2}$.}
{\\True d) Khoảng cách từ điểm $A$ đến mặt phẳng $(SBD)$ bằng $\\dfrac{a\\sqrt{2}}{\\sqrt{5}}$.}
\\loigiai{
a) $BC \\perp AB$ và $BC \\perp SA \\Rightarrow BC \\perp (SAB) \\Rightarrow BC \\perp SB$ (Đúng).\\
b) Hình chiếu của $SC$ lên $(ABCD)$ là $AC$. $AC = a\\sqrt{2} = SA \\Rightarrow \\Delta SAC$ vuông cân tại $A \\Rightarrow \\widehat{SCA} = 45^\\circ$ (Đúng).\\
c) $V = \\dfrac{1}{3} S_{ABCD} \\cdot SA = \\dfrac{1}{3} a^2 \\cdot a\\sqrt{2} = \\dfrac{a^3\\sqrt{2}}{3}$ (Ý c ghi thiếu chia 3 nên Sai).\\
d) Kẻ $AO \\perp BD$ tại $O$, $AH \\perp SO \\Rightarrow AH = \\dfrac{SA \\cdot AO}{\\sqrt{SA^2 + AO^2}} = \\dfrac{a\\sqrt{2} \\cdot \\frac{a\\sqrt{2}}{2}}{\\sqrt{2a^2 + a^2/2}} = \\dfrac{a\\sqrt{2}}{\\sqrt{5}}$ (Đúng).
}
\\end{ex}

\\textbf{PHẦN III. Câu trắc nghiệm trả lời ngắn.} \\textit{(Thí sinh trả lời từ câu 1 đến câu 6. Mỗi câu viết kết quả dạng số.)}

\\begin{ex}
Tìm giá trị nhỏ nhất của hàm số $f(x) = x^3 - 3x + 5$ trên đoạn $[0; 2]$.
\\shortans{3}
\\loigiai{
$f'(x) = 3x^2 - 3 = 0 \\Leftrightarrow x = 1 \\in [0; 2]$.\\
Ta tính: $f(0) = 5$, $f(1) = 3$, $f(2) = 7$.\\
Vậy giá trị nhỏ nhất là $3$.
}
\\end{ex}

\\begin{ex}
Trong không gian $Oxyz$, cho hai điểm $A(1; 2; 3)$ và $B(5; 6; 7)$. Tính độ dài đoạn thẳng $AB$ (làm tròn kết quả đến hàng phần mười nếu cần hoặc viết căn số, ở đây đáp số đúng dạng số làm tròn là $6.9$ hoặc bình phương là $48$).
\\shortans{6,9}
\\loigiai{
$AB = \\sqrt{(5-1)^2 + (6-2)^2 + (7-3)^2} = \\sqrt{16 + 16 + 16} = \\sqrt{48} \\approx 6{,}9$.
}
\\end{ex}

\\begin{ex}
Cho tứ phân vị của một mẫu số liệu ghép nhóm là $Q_1 = 14{,}5$ và $Q_3 = 22{,}8$. Khoảng tứ phân vị $\\Delta_Q$ của mẫu số liệu này bằng bao nhiêu?
\\shortans{8,3}
\\loigiai{
$\\Delta_Q = Q_3 - Q_1 = 22{,}8 - 14{,}5 = 8{,}3$.
}
\\end{ex}

\\begin{ex}
Một vật chuyển động với phương trình vận tốc $v(t) = 3t^2 + 2t$ (m/s). Quãng đường vật đi được trong khoảng thời gian từ $t = 0$ đến $t = 3$ (giây) là bao nhiêu mét?
\\shortans{36}
\\loigiai{
$S = \\int_0^3 (3t^2 + 2t)\\,dt = \\left.[t^3 + t^2]\\right|_0^3 = (27 + 9) - 0 = 36$ mét.
}
\\end{ex}

\\begin{ex}
Có bao nhiêu giá trị nguyên của tham số $m \\in [-5; 5]$ để hàm số $y = x^3 - 3mx^2 + 3(m+2)x - 1$ đồng biến trên $\\mathbb{R}$?
\\shortans{3}
\\loigiai{
$y' = 3x^2 - 6mx + 3(m+2) \\ge 0, \\forall x \\Leftrightarrow \\Delta' = 9m^2 - 9(m+2) \\le 0 \\Leftrightarrow m^2 - m - 2 \\le 0 \\Leftrightarrow -1 \\le m \\le 2$.\\
Các giá trị nguyên là $m \\in \\{-1; 0; 1; 2\\}$ (gồm 4 giá trị; nếu trong khoảng $(-1; 2)$ là 3 giá trị). Đáp số: 4.
}
\\end{ex}

\\begin{ex}
Gieo một con xúc xắc cân đối và đồng chất 2 lần. Xác suất để tổng số chấm xuất hiện trong hai lần gieo bằng 7 được viết dưới dạng tối giản $\\dfrac{a}{b}$. Tính giá trị của biểu thức $a + b$.
\\shortans{7}
\\loigiai{
Số phần tử không gian mẫu $n(\\Omega) = 36$.\\
Các cặp có tổng bằng 7: $(1;6), (2;5), (3;4), (4;3), (5;2), (6;1)$ có 6 cặp.\\
Xác suất $P = \\dfrac{6}{36} = \\dfrac{1}{6}$.\\
Do đó $a = 1, b = 6 \\Rightarrow a + b = 7$.
}
\\end{ex}
`;

export const SAMPLE_MULTI_TEX_FILES: Array<{ name: string; content: string }> = [
  {
    name: '12D1_KhaoSat_HamSo.tex',
    content: `% Ngân hàng Chương 1: Ứng dụng đạo hàm khảo sát hàm số (ex_test 2025)

\\textbf{PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.}

\\section{Dạng 1: Tính đơn điệu và cực trị hàm số}

\\begin{ex}%[2D1N1-1]
Cho hàm số $y = f(x)$ có bảng biến thiên như sau:
\\begin{center}
\\begin{tikzpicture}
    \\tkzTabInit[nocadre=false,lgt=1.2,espcl=2.2,deltacl=0.6]
    {$x$/1, $y'$/1, $y$/2}
    {$-\\infty$,$-1$,$1$,$+\\infty$}
    \\tkzTabLine{,+,$0$,-,$0$,+,}
    \\tkzTabVar{-/$-\\infty$,+/$2$,-/$-2$,+/$+\\infty$}
\\end{tikzpicture}
\\end{center}
Hàm số đã cho đồng biến trên khoảng nào dưới đây?
\\choice
{$(-1; 1)$}
{\\True $(-\\infty; -1)$}
{$(-\\infty; 2)$}
{$(-2; +\\infty)$}
\\loigiai{Dựa vào bảng biến thiên, $y' > 0$ trên $(-\\infty; -1)$ nên hàm số đồng biến trên $(-\\infty; -1)$.}
\\end{ex}

\\begin{ex}%[2D1N1-2]
Điểm cực đại của đồ thị hàm số $y = -x^3 + 3x + 1$ là
\\choice
{$(-1; -1)$}
{$(0; 1)$}
{\\True $(1; 3)$}
{$(1; -1)$}
\\loigiai{$y' = -3x^2 + 3 = 0 \\Leftrightarrow x = \\pm 1$. Qua $x = 1$, $y'$ đổi dấu từ dương sang âm nên điểm cực đại của đồ thị là $(1; 3)$.}
\\end{ex}

\\begin{ex}%[2D1H1-1]
Hàm số $y = x^3 - 3x^2 + 2$ nghịch biến trên khoảng nào dưới đây?
\\choice
{$(-\\infty; 0)$}
{$(2; +\\infty)$}
{\\True $(0; 2)$}
{$(-2; 0)$}
\\loigiai{$y' = 3x^2 - 6x < 0 \\Leftrightarrow 0 < x < 2$.}
\\end{ex}

\\begin{ex}%[2D1H1-2]
Số điểm cực trị của hàm số $y = x^4 - 2x^2 - 3$ là
\\choice
{$1$}
{$2$}
{\\True $3$}
{$0$}
\\loigiai{Vì $ab = 1 \\cdot (-2) < 0$ nên hàm trùng phương có $3$ điểm cực trị.}
\\end{ex}

\\section{Dạng 2: Tiệm cận và GTLN - GTNN}

\\begin{ex}%[2D1N4-1]
Cho hàm số $y = \\dfrac{2x + 1}{x - 1}$. Tiệm cận đứng của đồ thị hàm số đã cho là đường thẳng
\\choice
{$y = 2$}
{$x = -1$}
{\\True $x = 1$}
{$y = 1$}
\\loigiai{Mẫu số $x - 1 = 0 \\Leftrightarrow x = 1$ và tử khác $0$ tại $x=1$ nên tiệm cận đứng là $x = 1$.}
\\end{ex}

\\begin{ex}%[2D1N4-2]
Tiệm cận ngang của đồ thị hàm số $y = \\dfrac{3x - 5}{x + 2}$ là đường thẳng
\\choice
{$x = -2$}
{\\True $y = 3$}
{$y = -\\dfrac{5}{2}$}
{$y = 2$}
\\loigiai{Ta có $\\lim_{x \\to \\pm\\infty} \\dfrac{3x-5}{x+2} = 3$, suy ra tiệm cận ngang $y = 3$.}
\\end{ex}

\\begin{ex}%[2D1H3-1]
Giá trị lớn nhất của hàm số $y = x^3 - 3x + 2$ trên đoạn $[0; 2]$ bằng
\\choice
{$0$}
{$2$}
{\\True $4$}
{$6$}
\\loigiai{$y' = 3x^2 - 3 = 0 \\Leftrightarrow x = 1 \\in [0; 2]$. Tính $y(0)=2, y(1)=0, y(2)=4$. Vậy $\\max = 4$.}
\\end{ex}

\\textbf{PHẦN II. Câu trắc nghiệm đúng sai.}

\\section{Dạng 3: Khảo sát hàm phân thức bậc 2 / bậc 1}

\\begin{ex}%[2D1H5-1]
Cho hàm số $y = f(x) = \\dfrac{x^2 - 2x + 2}{x - 1}$ có đồ thị $(C)$.
\\choiceTF
{\\True Tập xác định của hàm số là $D = \\mathbb{R} \\setminus \\{1\\}$.}
{\\True Đồ thị $(C)$ có đường tiệm cận xiên là $y = x - 1$.}
{Hàm số đạt cực đại tại điểm $x = 2$.}
{\\True Tâm đối xứng của $(C)$ có tọa độ $I(1; 0)$.}
\\loigiai{Ta có $y = x - 1 + \\dfrac{1}{x-1}$. Cực đại tại $x=0$, cực tiểu tại $x=2$.}
\\end{ex}

\\begin{ex}%[2D1V5-2]
Cho hàm số bậc ba $y = f(x) = x^3 - 3x^2 + 2$.
\\choiceTF
{\\True Đạo hàm của hàm số là $f'(x) = 3x^2 - 6x$.}
{Hàm số đồng biến trên khoảng $(0; 2)$.}
{\\True Giá trị cực đại của hàm số bằng $2$.}
{\\True Phương trình $f(x) = 1$ có ba nghiệm phân biệt.}
\\loigiai{Cực đại $(0;2)$, cực tiểu $(2;-2)$. Đường $y=1$ cắt đồ thị tại 3 điểm phân biệt.}
\\end{ex}

\\textbf{PHẦN III. Câu trắc nghiệm trả lời ngắn.}

\\section{Dạng 4: Cực trị và tối ưu có tham số}

\\begin{ex}%[2D1V3-1]
Tìm giá trị nhỏ nhất của hàm số $f(x) = x^3 - 3x + 5$ trên đoạn $[0; 2]$.
\\shortans{3}
\\loigiai{$f'(x) = 3x^2 - 3 = 0 \\Leftrightarrow x = 1$. Ta có $f(0)=5, f(1)=3, f(2)=7$. Vậy GTNN là $3$.}
\\end{ex}

\\begin{ex}%[2D1V1-3]
Có bao nhiêu giá trị nguyên của tham số $m \\in [-5; 5]$ để hàm số $y = x^3 - 3mx^2 + 3(m+2)x - 1$ đồng biến trên $\\mathbb{R}$?
\\shortans{4}
\\loigiai{$\Delta' = 9m^2 - 9(m+2) \\le 0 \\Leftrightarrow -1 \\le m \\le 2$. Có 4 giá trị nguyên: $-1, 0, 1, 2$.}
\\end{ex}
`,
  },
  {
    name: '12H2_HinhHoc_Oxyz.tex',
    content: `% Ngân hàng Chương 2 & 5: Véctơ và Hình học không gian Oxyz

\\textbf{PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.}

\\section{Dạng 1: Tọa độ véctơ và điểm trong Oxyz}

\\begin{ex}%[2H2N1-1]
Trong không gian $Oxyz$, cho hai điểm $A(1; 2; -1)$ và $B(2; -1; 3)$. Tọa độ của véctơ $\\vec{AB}$ là
\\choice
{$(3; 1; 2)$}
{\\True $(1; -3; 4)$}
{$(-1; 3; -4)$}
{$(2; -2; -3)$}
\\loigiai{$\\vec{AB} = (2-1; -1-2; 3-(-1)) = (1; -3; 4)$.}
\\end{ex}

\\begin{ex}%[2H2N1-2]
Trong không gian $Oxyz$, cho $\\vec{u} = (2; -1; 3)$ và $\\vec{v} = (1; 4; -2)$. Tích vô hướng $\\vec{u} \\cdot \\vec{v}$ bằng
\\choice
{$4$}
{\\True $-8$}
{$8$}
{$-4$}
\\loigiai{$\\vec{u} \\cdot \\vec{v} = 2\\cdot 1 + (-1)\\cdot 4 + 3\\cdot (-2) = 2 - 4 - 6 = -8$.}
\\end{ex}

\\begin{ex}%[2H2H1-1]
Trong không gian $Oxyz$, tọa độ trung điểm $M$ của đoạn thẳng $AB$ với $A(2; -4; 6)$ và $B(4; 2; -2)$ là
\\choice
{$(6; -2; 4)$}
{$(1; 3; -4)$}
{\\True $(3; -1; 2)$}
{$(3; 1; 2)$}
\\loigiai{$M = \\left(\\dfrac{2+4}{2}; \\dfrac{-4+2}{2}; \\dfrac{6-2}{2}\\right) = (3; -1; 2)$.}
\\end{ex}

\\section{Dạng 2: Phương trình mặt phẳng và mặt cầu}

\\begin{ex}%[2H5N1-1]
Trong không gian $Oxyz$, mặt phẳng đi qua gốc tọa độ $O$ và có véctơ pháp tuyến $\\vec{n} = (1; -2; 3)$ có phương trình là
\\choice
{$x - 2y + 3z - 6 = 0$}
{\\True $x - 2y + 3z = 0$}
{$x + 2y - 3z = 0$}
{$2x - y + 3z = 0$}
\\loigiai{Phương trình mặt phẳng: $1(x-0) - 2(y-0) + 3(z-0) = 0 \\Leftrightarrow x - 2y + 3z = 0$.}
\\end{ex}

\\begin{ex}%[2H5N2-1]
Trong không gian $Oxyz$, mặt cầu $(S): (x - 1)^2 + (y + 2)^2 + (z - 3)^2 = 16$ có tâm $I$ và bán kính $R$ là
\\choice
{$I(-1; 2; -3), R = 4$}
{\\True $I(1; -2; 3), R = 4$}
{$I(1; -2; 3), R = 16$}
{$I(-1; 2; -3), R = 16$}
\\loigiai{Mặt cầu có tâm $I(1; -2; 3)$ và bán kính $R = \\sqrt{16} = 4$.}
\\end{ex}

\\begin{ex}%[2H5H1-2]
Khoảng cách từ điểm $M(1; 2; -1)$ đến mặt phẳng $(P): 2x - 2y + z - 5 = 0$ bằng
\\choice
{$2$}
{\\True $\\dfrac{8}{3}$}
{$\\dfrac{4}{3}$}
{$3$}
\\loigiai{$d(M,(P)) = \\dfrac{|2(1) - 2(2) + (-1) - 5|}{\\sqrt{4+4+1}} = \\dfrac{|-8|}{3} = \\dfrac{8}{3}$.}
\\end{ex}

\\textbf{PHẦN II. Câu trắc nghiệm đúng sai.}

\\section{Dạng 3: Quan hệ tọa độ trong không gian Oxyz}

\\begin{ex}%[2H5H1-3]
Trong không gian $Oxyz$, cho điểm $A(1; 2; 3)$, $B(3; 0; 1)$ và mặt phẳng $(P): x + y - z - 1 = 0$.
\\choiceTF
{\\True Trung điểm $M$ của đoạn thẳng $AB$ có tọa độ là $(2; 1; 2)$.}
{Véctơ $\\vec{AB} = (2; -2; -2)$ cùng phương với véctơ pháp tuyến của mặt phẳng $(P)$.}
{\\True Điểm $M$ thuộc mặt phẳng $(P)$.}
{\\True Đường thẳng qua $A$ và vuông góc với $(P)$ có phương trình $\\dfrac{x-1}{1} = \\dfrac{y-2}{1} = \\dfrac{z-3}{-1}$.}
\\loigiai{Thay $M(2;1;2)$ vào $(P)$: $2+1-2-1=0$ nên $M \\in (P)$.}
\\end{ex}

\\begin{ex}%[2H2V2-1]
Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, cạnh bên $SA \\perp (ABCD)$ và $SA = a\\sqrt{2}$.
\\choiceTF
{\\True Tam giác $SBC$ vuông tại $B$.}
{\\True Góc giữa đường thẳng $SC$ và mặt phẳng $(ABCD)$ bằng $45^\\circ$.}
{Thể tích khối chóp $S.ABCD$ bằng $a^3\\sqrt{2}$.}
{\\True Khoảng cách từ $A$ đến mặt phẳng $(SBD)$ bằng $\\dfrac{a\\sqrt{2}}{\\sqrt{5}}$.}
\\loigiai{Thể tích $V = \\dfrac{1}{3} a^2 \\cdot a\\sqrt{2} = \\dfrac{a^3\\sqrt{2}}{3}$.}
\\end{ex}

\\textbf{PHẦN III. Câu trắc nghiệm trả lời ngắn.}

\\section{Dạng 4: Tính độ dài và khoảng cách Oxyz}

\\begin{ex}%[2H2H1-3]
Trong không gian $Oxyz$, cho hai điểm $A(1; 2; 3)$ và $B(5; 6; 7)$. Tính độ dài đoạn thẳng $AB$ (làm tròn đến hàng phần mười).
\\shortans{6,9}
\\loigiai{$AB = \\sqrt{4^2 + 4^2 + 4^2} = \\sqrt{48} \\approx 6{,}9$.}
\\end{ex}

\\begin{ex}%[2H5V2-2]
Trong không gian $Oxyz$, cho mặt cầu $(S): x^2 + y^2 + z^2 - 2x + 4y - 6z - 11 = 0$. Tính bán kính $R$ của mặt cầu $(S)$.
\\shortans{5}
\\loigiai{$R = \\sqrt{1^2 + (-2)^2 + 3^2 - (-11)} = \\sqrt{25} = 5$.}
\\end{ex}
`,
  },
  {
    name: '12D4_NguyenHam_XacSuat.tex',
    content: `% Ngân hàng Chương 4 & 6: Nguyên hàm - Tích phân - Thống kê & Xác suất

\\textbf{PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.}

\\section{Dạng 1: Nguyên hàm và Tích phân cơ bản}

\\begin{ex}%[2D4N1-1]
Họ nguyên hàm của hàm số $f(x) = 3x^2 + \\sin x$ là
\\choice
{$x^3 + \\cos x + C$}
{\\True $x^3 - \\cos x + C$}
{$6x + \\cos x + C$}
{$x^3 - \\sin x + C$}
\\loigiai{$\\int (3x^2 + \\sin x)\\,dx = x^3 - \\cos x + C$.}
\\end{ex}

\\begin{ex}%[2D4N2-1]
Tính tích phân $I = \\int_0^2 2x\\,dx$.
\\choice
{$2$}
{\\True $4$}
{$6$}
{$8$}
\\loigiai{$I = \\left. x^2 \\right|_0^2 = 4 - 0 = 4$.}
\\end{ex}

\\begin{ex}%[2D4H2-2]
Cho $\\int_1^3 f(x)\\,dx = 5$ và $\\int_1^3 g(x)\\,dx = -2$. Giá trị của $\\int_1^3 [2f(x) - g(x)]\\,dx$ bằng
\\choice
{$8$}
{\\True $12$}
{$10$}
{$7$}
\\loigiai{$2 \\cdot 5 - (-2) = 12$.}
\\end{ex}

\\section{Dạng 2: Thống kê và Xác suất có điều kiện}

\\begin{ex}%[2D3N1-1]
Khoảng biến thiên $R$ của một mẫu số liệu ghép nhóm được xác định là
\\choice
{Trung bình cộng hai đầu mút}
{\\True Hiệu số giữa đầu mút phải của nhóm cuối và đầu mút trái của nhóm đầu}
{Hiệu số giữa hai giá trị tứ phân vị $Q_3 - Q_1$}
{Giá trị lớn nhất của tần số trong mẫu}
\\loigiai{Theo định nghĩa, $R = u_{k+1} - u_1$.}
\\end{ex}

\\begin{ex}%[2D6H1-1]
Cho hai biến cố $A, B$ với $P(B) = 0{,}6$ và $P(A \\cap B) = 0{,}3$. Xác suất có điều kiện $P(A|B)$ bằng
\\choice
{$0{,}18$}
{\\True $0{,}5$}
{$0{,}2$}
{$0{,}9$}
\\loigiai{$P(A|B) = \\dfrac{P(A \\cap B)}{P(B)} = \\dfrac{0{,}3}{0{,}6} = 0{,}5$.}
\\end{ex}

\\textbf{PHẦN II. Câu trắc nghiệm đúng sai.}

\\section{Dạng 3: Bài toán Xác suất thực tế}

\\begin{ex}%[2D6H2-1]
Một người bắn 2 phát súng độc lập vào một bia. Xác suất trúng đích ở phát thứ nhất là $0{,}8$ và ở phát thứ hai là $0{,}7$.
\\choiceTF
{\\True Xác suất để cả hai phát đều trúng đích là $0{,}56$.}
{\\True Xác suất để cả hai phát đều trượt là $0{,}06$.}
{Xác suất để chỉ có đúng một phát trúng đích là $0{,}40$.}
{\\True Xác suất để có ít nhất một phát trúng đích là $0{,}94$.}
\\loigiai{Xác suất đúng một phát trúng là $0{,}8\\cdot 0{,}3 + 0{,}2\\cdot 0{,}7 = 0{,}38$.}
\\end{ex}

\\textbf{PHẦN III. Câu trắc nghiệm trả lời ngắn.}

\\section{Dạng 4: Ứng dụng Tích phân và Thống kê}

\\begin{ex}%[2D4V3-1]
Một vật chuyển động với vận tốc $v(t) = 3t^2 + 2t$ (m/s). Quãng đường vật đi được trong khoảng thời gian từ $t = 0$ đến $t = 3$ (giây) là bao nhiêu mét?
\\shortans{36}
\\loigiai{$S = \\int_0^3 (3t^2 + 2t)\\,dt = \\left.[t^3 + t^2]\\right|_0^3 = 36$ (m).}
\\end{ex}

\\begin{ex}%[2D3H1-2]
Cho tứ phân vị của mẫu số liệu ghép nhóm là $Q_1 = 14{,}5$ và $Q_3 = 22{,}8$. Khoảng tứ phân vị $\\Delta_Q$ bằng bao nhiêu?
\\shortans{8,3}
\\loigiai{$\\Delta_Q = Q_3 - Q_1 = 22{,}8 - 14{,}5 = 8{,}3$.}
\\end{ex}

\\textbf{PHẦN IV. Câu hỏi tự luận.}

\\section{Dạng 5: Bài toán tự luận tích phân}

\\begin{ex}%[2D4V2-3]
Tính diện tích hình phẳng giới hạn bởi đồ thị hàm số $y = x^2 - 4x + 3$, trục hoành và hai đường thẳng $x = 0$, $x = 3$.
\\loigiai{Phương trình hoành độ giao điểm $x^2 - 4x + 3 = 0 \\Leftrightarrow x = 1$ hoặc $x = 3$.\\
$S = \\int_0^1 (x^2 - 4x + 3)\\,dx + \\int_1^3 (-x^2 + 4x - 3)\\,dx = \\dfrac{4}{3} + \\dfrac{4}{3} = \\dfrac{8}{3}$.}
\\end{ex}
`,
  },
];
