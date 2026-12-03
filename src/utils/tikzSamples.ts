export interface TikzSample {
  id: string;
  category: 'bbt' | 'dothi' | 'khonggian' | 'tronxoay';
  name: string;
  description: string;
  code: string;
  previewType?: string;
}

export const TIKZ_SAMPLES: TikzSample[] = [
  // --- BẢNG BIẾN THIÊN ---
  {
    id: 'bbt-bac2-1',
    category: 'bbt',
    name: 'BBT Hàm bậc hai (a > 0)',
    description: 'Bảng biến thiên parabol bề lõm quay lên, đỉnh thấp nhất',
    code: `\\begin{tikzpicture}
    \\tkzTabInit[nocadre=false,lgt=1.5,espcl=2.5,deltacl=0.6]
    {$x$/1, $y$/2}
    {$-\\infty$,$-\\dfrac{b}{2a}$,$+\\infty$} 
    \\tkzTabVar{+/$+\\infty$,-/$-\\dfrac{\\Delta}{4a}$,+/$+\\infty$} 
\\end{tikzpicture}`,
  },
  {
    id: 'bbt-bac2-2',
    category: 'bbt',
    name: 'BBT Hàm bậc hai (a < 0)',
    description: 'Bảng biến thiên parabol bề lõm quay xuống, đỉnh cao nhất',
    code: `\\begin{tikzpicture}
    \\tkzTabInit[nocadre=false,lgt=1.5,espcl=2.5,deltacl=0.6]
    {$x$/1, $y$/2}
    {$-\\infty$,$-\\dfrac{b}{2a}$,$+\\infty$} 
    \\tkzTabVar{-/$-\\infty$,+/$-\\dfrac{\\Delta}{4a}$,-/$-\\infty$} 
\\end{tikzpicture}`,
  },
  {
    id: 'bbt-bac3-1',
    category: 'bbt',
    name: 'BBT Hàm bậc ba (a > 0)',
    description: 'Hàm số bậc ba có 2 cực trị, hệ số a > 0 (+, 0, -, 0, +)',
    code: `\\begin{tikzpicture}
    \\tkzTabInit[nocadre=false,lgt=1.5,espcl=2.5,deltacl=0.6]
    {$x$/1, $y'$/1, $y$/2}
    {$-\\infty$,$x_1$,$x_2$,$+\\infty$} 
    \\tkzTabLine{,+,$0$,-,$0$,+,} 
    \\tkzTabVar{-/$-\\infty$,+/$y_1$,-/$y_2$,+/$+\\infty$} 
\\end{tikzpicture}`,
  },
  {
    id: 'bbt-bac3-2',
    category: 'bbt',
    name: 'BBT Hàm bậc ba (a < 0)',
    description: 'Hàm số bậc ba có 2 cực trị, hệ số a < 0 (-, 0, +, 0, -)',
    code: `\\begin{tikzpicture}
    \\tkzTabInit[nocadre=false,lgt=1.5,espcl=2.5,deltacl=0.6]
    {$x$/1, $y'$/1, $y$/2}
    {$-\\infty$,$x_1$,$x_2$,$+\\infty$} 
    \\tkzTabLine{,-,$0$,+,$0$,-,} 
    \\tkzTabVar{+/$+\\infty$,-/$y_1$,+/$y_2$,-/$-\\infty$} 
\\end{tikzpicture}`,
  },
  {
    id: 'bbt-nhatbien-1',
    category: 'bbt',
    name: 'BBT Phân thức bậc 1 / bậc 1 (+)',
    description: 'Hàm nhất biến đồng biến trên từng khoảng xác định, y\' > 0',
    code: `\\begin{tikzpicture}
    \\tikzset{double style/.append style={double distance=1.5pt}} 
    \\tkzTabInit[nocadre=false,lgt=1.2,espcl=2.5,deltacl=0.6]
    {$x$/1,$y'$/1,$y$/2}
    {$-\\infty$,$\\hspace*{-0.35cm}-\\tfrac{1}{2}$,$+\\infty$}
    \\tkzTabLine{,+,d,+,}  
    \\tkzTabVar{-/$\\tfrac{1}{2}$,+D-/$+\\infty$/$-\\infty$,+/$\\tfrac{1}{2}$}  
\\end{tikzpicture}`,
  },
  {
    id: 'bbt-nhatbien-2',
    category: 'bbt',
    name: 'BBT Phân thức bậc 1 / bậc 1 (-)',
    description: 'Hàm nhất biến nghịch biến trên từng khoảng xác định, y\' < 0',
    code: `\\begin{tikzpicture}
    \\tikzset{double style/.append style={double distance=2.5pt}}
    \\tkzTabInit[nocadre=false,lgt=1.2,espcl=2.5,deltacl=0.6]
    {$x$/1,$y'$/1,$y$/2}
    {$-\\infty$,$-2$,$+\\infty$}  
    \\tkzTabLine{,-,d,-,}  
    \\tkzTabVar{+/$2$,-D+/$-\\infty$/$+\\infty$,-/$2$}  
\\end{tikzpicture}`,
  },

  // --- ĐỒ THỊ HÀM SỐ ---
  {
    id: 'dt-bac2-1',
    category: 'dothi',
    name: 'Đồ thị Parabol bậc hai (a > 0)',
    description: 'Đồ thị hàm số y = 2x^2 - 4x + 3 có trục tọa độ',
    code: `\\begin{tikzpicture}[scale=0.8, font=\\footnotesize, line join=round, line cap=round, >=stealth]
    \\draw[->] (-3,0)--(3,0) node[below left] {$x$};
    \\draw[->] (0,-1.5)--(0,4) node[below left] {$y$};
    \\draw (0,0) node [below left] {$O$};
    \\clip (-2.9,-1.4) rectangle (2.9,3.9);
    \\draw[red,thick,samples=200,domain=-2.5:2.5,smooth] plot (\\x,{2*(\\x)^2-4*(\\x)+3});
\\end{tikzpicture}`,
  },
  {
    id: 'dt-bac2-2',
    category: 'dothi',
    name: 'Đồ thị Parabol bậc hai (a < 0)',
    description: 'Đồ thị hàm số y = -x^2 - 2x + 2 có lưới tọa độ chuẩn',
    code: `\\begin{tikzpicture}[scale=1, font=\\footnotesize, line join=round, line cap=round, >=stealth]
    \\def \\xmin{-4} \\def \\xmax{2} \\def \\ymin{-2.5} \\def \\ymax{3.5}
    \\draw[step=1.0cm,color=gray] (\\xmin,\\ymin) grid (\\xmax,\\ymax);
    \\def \\hamso{-1*(\\x)^2-2*(\\x)+2}
    \\draw[->,color=blue] (\\xmin,0)--(\\xmax,0) node[below left] {$x$};
    \\draw[->,color=blue] (0,\\ymin)--(0,\\ymax) node[below left] {$y$};
    \\draw (0,0) node [below left] {$O$};
    \\begin{scope}
        \\clip (\\xmin+0.01,\\ymin+0.01) rectangle (\\xmax-0.01,\\ymax-0.01);
        \\draw[red,thick,samples=350,domain=\\xmin+0.01:\\xmax-0.01,smooth,variable=\\x] plot (\\x,{\\hamso});
    \\end{scope}
\\end{tikzpicture}`,
  },
  {
    id: 'dt-bac3-1',
    category: 'dothi',
    name: 'Đồ thị Bậc ba (a > 0)',
    description: 'Đồ thị hàm số bậc ba y = x^3 - 3x + 1',
    code: `\\begin{tikzpicture}[scale=0.7, font=\\footnotesize, line join=round, line cap=round, >=stealth]
    \\draw[->] (-3,0)--(3,0) node[below left] {$x$};
    \\draw[->] (0,-2)--(0,4) node[below left] {$y$};
    \\draw (0,0) node [below left] {$O$};
    \\clip (-2.9,-1.9) rectangle (2.9,3.9);
    \\draw[blue,thick,samples=200,domain=-2.5:2.5,smooth] plot (\\x,{(\\x)^3-3*(\\x)+1});
\\end{tikzpicture}`,
  },
  {
    id: 'dt-bac3-2',
    category: 'dothi',
    name: 'Đồ thị Bậc ba (a < 0)',
    description: 'Đồ thị hàm số bậc ba y = -x^3 + 3x - 1 có đường gióng cực trị',
    code: `\\begin{tikzpicture}[line join=round, line cap=round,>=stealth,thick, scale=0.7]
    \\tikzset{label style/.style={font=\\footnotesize}}
    \\draw[->] (-3.1,0)--(3.1,0) node[below left] {$x$};
    \\draw[->] (0,-3.6)--(0,2.1) node[below left] {$y$};
    \\draw (0,0) node [above left] {$O$};
    \\foreach \\x in {-1,1} \\draw[thin] (\\x,1pt)--(\\x,-1pt) node [below] {$\\x$};
    \\foreach \\y in {-3,-1} \\draw[thin] (1pt,\\y)--(-1pt,\\y) node [right] {$\\y$};
    \\foreach \\y in {1} \\draw[thin] (1pt,\\y)--(-1pt,\\y) node [left] {$\\y$};
    \\draw[dashed] (-1,0) -- (-1,-3) -- (0,-3);
    \\draw[dashed] (1,0) -- (1,1) -- (0,1);
    \\begin{scope}
    \\clip (-3,-3.5) rectangle (3,2);
    \\draw[samples=200,domain=-2.5:2.5,smooth,variable=\\x] plot (\\x,{-1*((\\x)^3)+0*((\\x)^2)+3*(\\x)+-1});
    \\end{scope}
\\end{tikzpicture}`,
  },
  {
    id: 'dt-bac4-1',
    category: 'dothi',
    name: 'Đồ thị Trùng phương (a > 0)',
    description: 'Đồ thị hàm số y = x^4 - 2x^2 có 3 cực trị',
    code: `\\begin{tikzpicture}[scale=.8, font=\\footnotesize, line join=round, line cap=round, >=stealth] 
    \\draw[->] (-2,0)--(2,0) node[below]{$x$};
    \\draw[->] (0,-1.2)--(0,3) node[left]{$y$};
    \\draw[dashed] (-1,0)--(-1,-1)--(1,-1)--(1,0);
    \\draw[domain=-1.7:1.7] plot(\\x,{(\\x)^4-2*(\\x)^2});
    \\path
    (0,0) node[above right]{$O$}
    (1,0) node[above ]{$1$}
    (-1,0) node[above ]{$-1$}
    (0,-1) node [below right]{$-1$};
\\end{tikzpicture}`,
  },
  {
    id: 'dt-nhatbien-1',
    category: 'dothi',
    name: 'Đồ thị Phân thức b1/b1 (+)',
    description: 'Đồ thị hàm số y = (2x - 1)/(x + 1) kèm 2 đường tiệm cận',
    code: `\\begin{tikzpicture}[scale=0.6,>=stealth, font=\\footnotesize, line join=round, line cap=round]
    \\draw[->] (-5,0)--(3,0) node [below]{$x$};
    \\draw[->] (0,-3)--(0,6) node [left]{$y$};
    \\node at (0,0) [above left]{$O$};
    \\clip (-4.9,-2.9) rectangle (2.9,5.9);
    \\draw[dashed] (-1,-3)--(-1,6) (-5,2)--(3,2);
    \\draw[thick,red,smooth,samples=200,domain=-5:-1.1] plot(\\x,{(2*(\\x)-1)/((\\x)+1)});
    \\draw[thick,red,smooth,samples=200,domain=-0.9:3] plot(\\x,{(2*(\\x)-1)/((\\x)+1)});
\\end{tikzpicture}`,
  },

  // --- HÌNH KHÔNG GIAN ---
  {
    id: 'hh-hop-1',
    category: 'khonggian',
    name: 'Chóp tam giác S.ABC đứng',
    description: 'Hình chóp có SA vuông góc đáy ABC',
    code: `\\begin{tikzpicture}[line join=round,line cap=round,font=\\footnotesize,scale=1]
    \\coordinate[label=left:$A$] (A) at (0,0);
    \\coordinate[label=below left:$B$] (B) at (1,-1);
    \\coordinate[label=right:$C$] (C) at (4,0);
    \\coordinate[label=above left:$S$] (S) at ($(A)+(90:3)$);
    \\draw (A)--(B)--(C)--(S)--cycle (S)--(B);
    \\draw[dashed] (A)--(C);
    \\foreach \\diem in {A,B,C,S} \\fill (\\diem) circle(1.2pt);
\\end{tikzpicture}`,
  },
  {
    id: 'hh-hop-4',
    category: 'khonggian',
    name: 'Chóp tứ giác đều S.ABCD',
    description: 'Chóp đều có SO vuông góc mặt phẳng đáy ABCD tại tâm O',
    code: `\\begin{tikzpicture}[scale=0.9,line join=round,line cap=round,font=\\footnotesize]
    \\coordinate[label=left:$A$] (A) at (0,0);
    \\coordinate[label=below left:$B$] (B) at (-1.5,-1.2);
    \\coordinate[label=below right:$C$] (C) at (2.5,-1.2);
    \\coordinate[label=right:$D$] (D) at ($(A)+(C)-(B)$);
    \\coordinate (O) at ($(A)!0.5!(C)$);
    \\coordinate[label=above:$S$] (S) at ($(O)+(0,3.2)$);
    \\draw (S)--(B)--(C)--(D)--(S)--(C);
    \\draw[dashed] (B)--(A)--(D) (S)--(A)--(C) (B)--(D) (S)--(O);
    \\foreach \\p in {A,B,C,D,O,S} \\fill (\\p) circle(1.2pt);
\\end{tikzpicture}`,
  },
  {
    id: 'hh-langtru-1',
    category: 'khonggian',
    name: 'Lăng trụ tam giác ABC.A\'B\'C\'',
    description: 'Lăng trụ đứng đáy tam giác có các cạnh bên thẳng đứng',
    code: `\\begin{tikzpicture}[scale=0.8, font=\\footnotesize, line join=round, line cap=round, >=stealth]
    \\coordinate[label=left:$A$] (A) at (0,0);
    \\coordinate[label=below:$B$] (B) at (1.5,-1);
    \\coordinate[label=right:$C$] (C) at (4,0);
    \\def\\h{3}
    \\coordinate[label=left:$A'$] (A') at ($(A)+(0,\\h)$);
    \\coordinate[label=above:$B'$] (B') at ($(B)+(0,\\h)$);
    \\coordinate[label=right:$C'$] (C') at ($(C)+(0,\\h)$);
    \\draw (A)--(B)--(C)--(C')--(B')--(A')--cycle (B)--(B') (A')--(C');
    \\draw[dashed] (A)--(C);
    \\foreach \\p in {A,B,C,A',B',C'} \\fill (\\p) circle(1.2pt);
\\end{tikzpicture}`,
  },
  {
    id: 'hh-lapphuong',
    category: 'khonggian',
    name: 'Hình lập phương ABCD.A\'B\'C\'D\'',
    description: 'Hình lập phương chuẩn phối cảnh với nét khuất chuẩn',
    code: `\\begin{tikzpicture}[line join = round, line cap = round,>=stealth,font=\\footnotesize,scale=0.8]
    \\coordinate[label=above left:$A$] (A) at (0,0);
    \\coordinate[label=below right:$B$] (B) at (3,0);
    \\coordinate[label=right:$C$] (C) at (4.2,1.2);
    \\coordinate[label=above left:$D$] (D) at ($(A)+(C)-(B)$);
    \\def\\h{3}
    \\coordinate[label=above left:$A'$] (A') at ($(A)+(0,\\h)$);
    \\coordinate[label=below right:$B'$] (B') at ($(B)+(0,\\h)$);
    \\coordinate[label=right:$C'$] (C') at ($(C)+(0,\\h)$);
    \\coordinate[label=above left:$D'$] (D') at ($(D)+(0,\\h)$);
    \\draw (A)--(B)--(C)--(C')--(D')--(A')--(B')--(C') (B)--(B') (A')--(A);
    \\draw[dashed] (A)--(D)--(C) (D)--(D');
    \\foreach \\p in {A,B,C,D,A',B',C',D'} \\fill (\\p) circle(1.2pt);
\\end{tikzpicture}`,
  },

  // --- TRÒN XOAY ---
  {
    id: 'tx-non',
    category: 'tronxoay',
    name: 'Hình nón đỉnh S',
    description: 'Hình nón tròn xoay có trục SO và đường sinh SA',
    code: `\\begin{tikzpicture}[scale=0.9]
    \\draw[dashed] (2,0) arc [start angle=0, end angle=180, x radius=2, y radius=0.6];
    \\draw (-2,0) arc [start angle=180, end angle=360, x radius=2, y radius=0.6];
    \\draw (-2,0)--(0,3.5)--(2,0);
    \\draw[dashed] (0,3.5)--(0,0)--(2,0);
    \\fill (0,0) circle(1.2pt) node[below]{$O$};
    \\fill (0,3.5) circle(1.2pt) node[above]{$S$};
\\end{tikzpicture}`,
  },
  {
    id: 'tx-tru',
    category: 'tronxoay',
    name: 'Hình trụ hai đáy O và O\'',
    description: 'Hình trụ tròn xoay với trục OO\' và các đường sinh',
    code: `\\begin{tikzpicture}[scale=0.9]
    \\draw[dashed] (2,0) arc (0:180:2cm and 0.6cm);
    \\draw (2,0) arc (360:180:2cm and 0.6cm);
    \\draw (0,3) ellipse (2cm and 0.6cm);
    \\draw (-2,0)--(-2,3) (2,0)--(2,3);
    \\draw[dashed] (0,3)--(0,0);
    \\fill (0,0) circle(1.2pt) node[below]{$O'$};
    \\fill (0,3) circle(1.2pt) node[above]{$O$};
\\end{tikzpicture}`,
  },
  {
    id: 'tx-cau',
    category: 'tronxoay',
    name: 'Mặt cầu tâm O, bán kính R',
    description: 'Mặt cầu không gian có đường tròn xích đạo và bán kính R',
    code: `\\begin{tikzpicture}[scale=0.9]
    \\draw (0,0) circle (2.2);
    \\draw[dashed] (2.2,0) arc (0:180:2.2cm and 0.6cm);
    \\draw (-2.2,0) arc (180:360:2.2cm and 0.6cm);
    \\fill (0,0) circle(1.2pt) node[below left]{$O$};
    \\draw[dashed] (0,0)--(2.2,0) node[midway,above]{$R$};
\\end{tikzpicture}`,
  },
];
