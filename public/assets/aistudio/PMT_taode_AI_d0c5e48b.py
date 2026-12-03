# ==============================================================================
# PHẦN MỀM TẠO ĐỀ TOÁN THPT - GÓI EX_TEST & PYTHON
# Tác giả: Thầy Phan Minh Tâm - THPT Chi Lăng, An Giang
# ==============================================================================

import sys
import os
import re
import time
import shutil
import random
import codecs
import inspect
import subprocess
import importlib.util
from datetime import datetime as dt_standard
from collections import defaultdict
from itertools import groupby
from concurrent.futures import ThreadPoolExecutor, TimeoutError

from PyQt6 import QtCore, QtGui, QtWidgets
from PyQt6.QtCore import Qt, QDateTime, QTimer
from PyQt6.QtWidgets import (
    QComboBox, QHeaderView, QFileDialog, QPlainTextEdit, QApplication, 
    QTreeWidget, QLabel, QLineEdit, QTreeWidgetItem, QMenuBar, QVBoxLayout, 
    QWidget, QTextEdit, QSplitter, QPushButton, QSlider, QFrame, QTableView,  
    QTableWidgetItem, QCheckBox, QMessageBox
)
from PyQt6.QtGui import QStandardItemModel, QStandardItem, QFont, QColor, QIcon, QAction, QClipboard

import pandas as pd
import openpyxl
from openpyxl import load_workbook
import qrcode
import pyperclip
# Xác định đường dẫn thư mục gốc và thư mục thực thi
if getattr(sys, 'frozen', False):
    base_path = sys._MEIPASS  # PyInstaller runtime folder
    thumucgoc = os.path.dirname(sys.executable)
else:
    base_path = os.path.dirname(os.path.abspath(__file__))
    thumucgoc = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

# Đường dẫn thư mục core chứa các hàm sinh bài toán
math_folder = os.path.join(base_path, "core")

chonmd = 3
troncauhoi = 0
indapan = 0
taopdf = 0
dsdang = ["Lớp 12", "Lớp 11", "Lớp 10"]

# Danh mục ánh xạ tên chương, chủ đề
mychude = {
    "T12_C1": "ỨD đạo hàm",
    "T12_C1_B1": "Đơn điệu, cực trị",
    "T12_C1_B2": "GTLN, GTNN",
    "T12_C1_B3": "Tiệm cận",
    "T12_C1_B4": "Đồ thị",
    "T12_C1_TF": "ƯDĐH",
    "T12_C1_TL": "ƯDĐH",
    "T12_C1_TV": "ƯDĐH",
    "T12_C2_TF": "VÉC-TƠ",
    "T12_C2_TL": "VÉC-TƠ",
    "T12_C2_TV": "VÉC-TƠ",
    "T12_C2": "Véc-tơ KG",
    "T12_C2_B1": "Véc-tơ, p.toán KG",
    "T12_C2_B2": "T.độ véc-tơ",
    "T12_C2_B3": "B.thức T.độ của các p.toán véc-tơ",
    "T12_C3": "Thống kê",
    "T12_C3_TF": "Thống kê",
    "T12_C3_TL": "Thống kê",
    "T12_C3_TV": "Thống kê",
    "T12_C3_B1": "Khoảng biến thiên, tứ phân vị",
    "T12_C3_B2": "P.sai; độ lệch chuẩn",
    "T12_C4": "Nguyên hàm, TP",
    "T12_C4_B1": "Nguyên hàm",
    "T12_C4_B2": "Tích phân",
    "T12_C4_B3": "Ứng dụng",
    "T12_C4_TF": "NH-TP-Ứdụng",
    "T12_C4_TL": "NH-TP-Ứdụng",
    "T12_C5": "MP, ĐT, MC",
    "T12_C5_TF": "MP, ĐT, MC",
    "T12_C5_TL": "MP, ĐT, MC",
    "T12_C5_B1": "PTMP",
    "T12_C5_B2": "PTMC",
    "T12_C5_B3": "PTĐT",
    "T12_C6": "Xác suất có ĐK",
    "T12_C6_B1": "Xác suất có ĐK",
    "T12_C6_B2": "Công thức Bayes",
    "T12_C6_TF": "Xác suất",
    "T12_C6_TL": "Xác suất",
    "T10_C1": "Mệnh đề - Tập hợp",
    "T10_C1_B1": "Mệnh đề - Tập hợp",
    "T10_C1_B2": "Mệnh đề - Tập hợp",
    "T10_C1_B3": "Mệnh đề - Tập hợp",
    "T10_C2": "PT, HPT bậc nhất 2 ẩn",
    "T10_C2_B1": "BPT bậc nhất 2 ẩn",
    "T10_C2_B2": "HBPT bậc nhất 2 ẩn",
    "T10_CD": "Chuyên đề 10",
    "T10_C3": "Hệ thức lượng. Giải tam giác",
    "T10_C3_B1": "Các góc 0->180",
    "T10_C3_B2": "Hệ thức lượng tam giác",
    "T10_C3_B3": ".",
    "T10_C1_TL": ".", "T10_C1_TF": ".", "T10_C1_TV": ".",
    "T10_C2_TL": ".", "T10_C2_TF": ".", "T10_C2_TV": ".",
    "T10_C3_TL": ".", "T10_C3_TF": ".", "T10_C3_TV": ".",
    "T10_C4_TL": ".", "T10_C4_TF": ".", "T10_C4_TV": ".",
    "T10_C4": "",
    "T10_C4_B1": "Véc-tơ", "T10_C4_B2": "Véc-tơ", "T10_C4_B3": "Véc-tơ", "T10_C4_B4": "Véc-tơ", "T10_C4_B5": "Véc-tơ",
    "T10_C5": "",
    "T10_C5_B1": "Véc-tơ", "T10_C5_B2": "Véc-tơ", "T10_C5_B3": "Véc-tơ", "T10_C5_B4": "Véc-tơ", "T10_C5_B5": "Véc-tơ",
    "T10_C6": "",
    "T10_C6_B1": "Véc-tơ", "T10_C6_B2": "Véc-tơ", "T10_C6_B3": "Véc-tơ", "T10_C6_B4": "Véc-tơ", "T10_C6_B5": "Véc-tơ",
    "T10_CD_TL": "", "T11_C5": "", "T11_C5_B2": "", "T11_C5_B1": ""
}

from core.danhmucPMT import *

# ==============================================================================
# HÀM BỔ TRỢ HỆ THỐNG
# ==============================================================================

def get_current_timestamp():
    """Lấy chuỗi thời gian hiện tại định dạng ddMMyyyy-HHmmss an toàn"""
    return QDateTime.currentDateTime().toString("ddMMyyyy-HHmmss")

def taomade(count, md_mode=3):
    """Tạo danh sách mã đề ngẫu nhiên không trùng lặp (3 chữ số hoặc 4 chữ số)"""
    numbers = set()
    low = 100 if md_mode == 3 else 1000
    high = 999 if md_mode == 3 else 9999
    while len(numbers) < count:
        num = random.randint(low, high)
        numbers.add(num)
    return sorted(list(numbers))

def create_pdf(input_filename):
    """Biên dịch file LaTeX sang PDF bằng pdflatex"""
    tex_dir = os.path.dirname(input_filename)
    tex_file = os.path.basename(input_filename)
    subprocess.run(
        ["pdflatex", "-interaction=nonstopmode", tex_file],
        cwd=tex_dir,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )

def run_function(function_name, module_dict):
    """Chạy hàm sinh đề từ dictionary module đã load"""
    for module_name, module in module_dict.items():
        if hasattr(module, function_name):
            func = getattr(module, function_name)
            if callable(func):
                try:
                    return func()
                except Exception as e:
                    print(f"Lỗi khi thực thi hàm {function_name} từ module {module_name}: {e}")
                    return None
    print(f"Không tìm thấy hàm {function_name} trong các module.")
    return None

def run_with_timeout(func_name, timeout=5):
    """Chạy hàm với cơ chế kiểm soát thời gian tối đa để tránh bị treo"""
    def wrapper():
        func = getattr(sys.modules[__name__], func_name, None)
        if func and callable(func):
            return func()
        return None

    with ThreadPoolExecutor(max_workers=1) as executor:
        future = executor.submit(wrapper)
        try:
            return future.result(timeout=timeout)
        except Exception:
            print(f"Hàm {func_name} vượt quá thời gian cho phép ({timeout}s).")
            return None

def import_functions_from_folder(folder_path, function_list=None):
    """Quét và import động toàn bộ các module trong thư mục core"""
    if not os.path.isdir(folder_path):
        print(f"Thư mục {folder_path} không tồn tại.")
        return {}

    module_dict = {}
    for file_name in os.listdir(folder_path):
        if file_name.endswith(".py") and not file_name.startswith("__"):
            file_path = os.path.join(folder_path, file_name)
            module_name = os.path.splitext(file_name)[0]
            try:
                spec = importlib.util.spec_from_file_location(module_name, file_path)
                if spec and spec.loader:
                    module = importlib.util.module_from_spec(spec)
                    spec.loader.exec_module(module)
                    module_dict[module_name] = module
            except Exception as e:
                print(f"Lỗi import module {file_name}: {e}")
    return module_dict

# Tập hợp danh sách các dạng toán từ danh mục
dsdangtoan = []
for d in (dsdang12, dsdang10, dsdang11):
    for key, values in d.items():
        dsdangtoan.extend(values)

# Tiền tố và mẫu khung LaTeX
usepack = '''\n\\usepackage{pdflscape} % Landscape
\\usepackage{longtable} % Bảng dài
\\usepackage{adjustbox} % Tự động điều chỉnh kích thước
\\usepackage{booktabs} % Bảng đẹp
\\usepackage{multirow}
'''

daumainlg = r'''\documentclass[12pt,a4paper,oneside]{book}
\usepackage{lastpage}
\usepackage{amsmath,amssymb}
\usepackage{mathrsfs}
\usepackage{fancyhdr}
\usepackage{enumerate}
\usepackage{tikz,tkz-tab}
\usepackage{tkz-euclide}
\usepackage{tikz-3dplot}
\usetikzlibrary{calc}
\usepackage[many]{tcolorbox}
\usepackage[tikz]{bclogo}
\usetikzlibrary{arrows,calc,intersections,angles,quotes,shapes.geometric}
\usepackage{tabvar}
\usepackage{venndiagram}
\usepackage{pgfplots}
\usepgfplotslibrary{fillbetween}
\usetikzlibrary{patterns}
\pgfplotsset{compat=1.9}
\usepackage[top=1.0cm, bottom=1.25cm, left=1.5cm, right=1.5cm]{geometry}
\usepackage[hidelinks,unicode]{hyperref}
\usepackage[loigiai]{ex_test} 
\def\colorEX{\color{blue}}
\renewtheorem{ex}{\color{black}Câu}
\newtheorem{bt}{\color{black}Bài}
\newtheorem{vd}{\color{black}Ví dụ}
\usepackage{esvect}
\def\vec{\vv}
\def\overrightarrow{\vv}
\newcommand{\hoac}[1]{\left[\begin{aligned}#1\end{aligned}\right.}
\newcommand{\heva}[1]{\left\{\begin{aligned}#1\end{aligned}\right.}
\renewcommand{\baselinestretch}{1.4}
\makeatletter
\renewcommand{\labelenumi}{\alph{enumi})}
\renewcommand \thesection {\@arabic\c@section}
\newcommand{\Tieude}[1]{
    \noindent
    \begin{minipage}[b]{0.4\textwidth}
        \centerline{{\fontsize{13}{0}\selectfont \tdso}}
        \centerline{\textbf{\fontsize{13}{0}\selectfont \underline{\tdtruong}}}
        \centerline{\fbox{\textbf{ĐỀ CHÍNH THỨC}}}
    \end{minipage}
    \begin{minipage}[b]{0.6\textwidth}
        \centerline{\textbf{\fontsize{13}{0}\selectfont \tdkithi}}
        \centerline{\textbf{\fontsize{13}{0}\selectfont \tdlop}}
        \centerline{\textbf{\fontsize{12}{0}\selectfont \tdthoigian} \textit{(Không kể thời gian phát đề)}}
    \end{minipage}\\[0.05cm]
    \begin{minipage}[b]{0.4\textwidth}
        \centerline{\hspace*{1cm}(\textit{Đề gồm có \pageref{LastPage} trang})}
    \end{minipage}
    \begin{minipage}[b]{0.6\textwidth}
        \rightline{\fbox{\textbf{Mã đề:\ #1}}}
    \end{minipage}\\[0.5cm]
    \textit{\textbf{Họ và tên học sinh:}}\makebox[6cm]\dotfill \textit{\textbf{Lớp}}:\makebox[3cm]\dotfill \textit{\textbf{SBD}}:\dotfill 
    \pagestyle{fancy}
    \fancyhf{}
    \rfoot{\textit{Trang \thepage/\pageref{LastPage} \, - \, \textbf{Đề #1}}} 
}
\usepackage{fontawesome5}
\usepackage{mathptmx}
\usepackage{twemojis}
\renewcommand{\headrulewidth}{0.0pt}
\renewcommand{\footrulewidth}{0.2pt}
\usepackage{varwidth}
\usepackage[fontsize=13pt]{scrextend}
\usepackage{titlesec}
\renewcommand{\thesubsection}{\Roman{subsection}}
\titleformat{\subsection}{\bf\fontfamily{qag}\selectfont}{\bfseries\fontfamily{qag}\selectfont}{0.1cm}{PHẦN \thesubsection: }[]
\newcommand{\indapan}[2]{
    \begin{center}
        \bfseries ĐÁP ÁN
    \end{center}
    \inputansbox{#1}{#2}
}
'''

daumainde = r'''\documentclass[12pt,a4paper,oneside]{book}
\usepackage{lastpage}
\usepackage{amsmath,amssymb}
\usepackage{mathrsfs}
\usepackage{fancyhdr}
\usepackage{enumerate}
\usepackage{tikz,tkz-tab}
\usepackage{tkz-euclide}
\usepackage{tikz-3dplot}
\usetikzlibrary{calc}
\usepackage[many]{tcolorbox}
\usepackage[tikz]{bclogo}
\usetikzlibrary{arrows,calc,intersections,angles,quotes,shapes.geometric}
\usepackage{tabvar}
\usepackage{venndiagram}
\usepackage{pgfplots}
\usepgfplotslibrary{fillbetween}
\usetikzlibrary{patterns}
\pgfplotsset{compat=1.9}
\usepackage[top=1.0cm, bottom=1.25cm, left=1.5cm, right=1.5cm]{geometry}
\usepackage[hidelinks,unicode]{hyperref}
\usepackage[book]{ex_test} 
\def\colorEX{\color{blue}}
\renewtheorem{ex}{\color{black}Câu}
\newtheorem{bt}{\color{black}Bài}
\newtheorem{vd}{\color{black}Ví dụ}
\usepackage{esvect}
\def\vec{\vv}
\def\overrightarrow{\vv}
\newcommand{\hoac}[1]{\left[\begin{aligned}#1\end{aligned}\right.}
\newcommand{\heva}[1]{\left\{\begin{aligned}#1\end{aligned}\right.}
\renewcommand{\baselinestretch}{1.4}
\makeatletter
\renewcommand{\labelenumi}{\alph{enumi})}
\renewcommand \thesection {\@arabic\c@section}
\newcommand{\Tieude}[1]{
    \noindent
    \begin{minipage}[b]{0.4\textwidth}
        \centerline{{\fontsize{13}{0}\selectfont \tdso}}
        \centerline{\textbf{\fontsize{13}{0}\selectfont \underline{\tdtruong}}}
        \centerline{\fbox{\textbf{ĐỀ CHÍNH THỨC}}}
    \end{minipage}
    \begin{minipage}[b]{0.6\textwidth}
        \centerline{\textbf{\fontsize{13}{0}\selectfont \tdkithi}}
        \centerline{\textbf{\fontsize{13}{0}\selectfont \tdlop}}
        \centerline{\textbf{\fontsize{12}{0}\selectfont \tdthoigian} \textit{(Không kể thời gian phát đề)}}
    \end{minipage}\\[0.05cm]
    \begin{minipage}[b]{0.4\textwidth}
        \centerline{\hspace*{1cm}(\textit{Đề gồm có \pageref{LastPage} trang})}
    \end{minipage}
    \begin{minipage}[b]{0.6\textwidth}
        \rightline{\fbox{\textbf{Mã đề:\ #1}}}
    \end{minipage}\\[0.5cm]
    \textit{\textbf{Họ và tên học sinh:}}\makebox[6cm]\dotfill \textit{\textbf{Lớp}}:\makebox[3cm]\dotfill \textit{\textbf{SBD}}:\dotfill 
    \pagestyle{fancy}
    \fancyhf{}
    \rfoot{\textit{Trang \thepage/\pageref{LastPage} \, - \, \textbf{Mã đề: #1}}} 
    \lfoot{\textit{\ttgv}} 
}
\usepackage{fontawesome5}
\usepackage{mathptmx}
\usepackage{twemojis}
\renewcommand{\headrulewidth}{0.0pt}
\renewcommand{\footrulewidth}{0.2pt}
\usepackage{varwidth}
\usepackage[fontsize=13pt]{scrextend}
\usepackage{titlesec}
\renewcommand{\thesubsection}{\Roman{subsection}}
\titleformat{\subsection}{\bf\fontfamily{qag}\selectfont}{\bfseries\fontfamily{qag}\selectfont}{0.1cm}{PHẦN \thesubsection: }[]
\newcommand{\indapan}[3]{
    \begin{center}
        \bfseries ĐÁP ÁN MÃ ĐỀ - {#1}
    \end{center}
    \inputansbox{#2}{#3}
}'''

# ==============================================================================
# LỚP GIAO DIỆN CHÍNH
# ==============================================================================



class Ui_MainWindow(object):
    def on_indapan_state_changed(self):
        global indapan
        indapan = 1 if self.checkindapan.isChecked() else 0

    def on_pdf_state_changed(self):
        global taopdf
        taopdf = 1 if self.checktaopdf.isChecked() else 0

    def on_checkbox_state_changed(self):
        global troncauhoi
        troncauhoi = 1 if self.checkbox.isChecked() else 0

    def setupUi(self, MainWindow):
        MainWindow.setObjectName("MainWindow")
        MainWindow.resize(1200, 700)
        self.centralwidget = QtWidgets.QWidget(parent=MainWindow)
        self.tabWidget = QtWidgets.QTabWidget(parent=self.centralwidget)
        self.tabWidget.setGeometry(QtCore.QRect(10, 10, 1180, 680))
        
        # --- TAB 1: THÔNG TIN CHUNG ---
        self.tab = QtWidgets.QWidget()
        self.label = QtWidgets.QLabel(parent=self.tab)
        self.label.setGeometry(QtCore.QRect(210, 20, 281, 31))
        font = QtGui.QFont()
        font.setPointSize(20)
        font.setBold(True)
        self.label.setFont(font)
        self.label.setText("THÔNG TIN CHUNG")

        self.labelHD = QtWidgets.QLabel(parent=self.tab)
        self.labelHD.setGeometry(QtCore.QRect(780, 20, 300, 31))
        self.labelHD.setFont(font)
        self.labelHD.setText("HƯỚNG DẪN SỬ DỤNG")

        self.labelNDHD = QtWidgets.QLabel(parent=self.tab)
        self.labelNDHD.setGeometry(QtCore.QRect(750, 60, 380, 420))
        font_guide = QtGui.QFont()
        font_guide.setPointSize(14)
        self.labelNDHD.setFont(font_guide)
        self.labelNDHD.setText(
            "1. Tab Thông tin chung: \n"
            "   * Nhập tiêu đề\n"
            "   * Trường, GV.\n"
            "2. Tab Tạo đề:\n"
            "   * Chọn dạng toán trong cây thư mục.\n"
            "   * Nhập số lượng đề cần tạo.\n"
            "   * Tùy chọn: Trộn câu hỏi, In đáp án, Tạo PDF.\n"
            "   * Nút Tạo đề: Tạo theo ma trận đã nhập\n"
            "   * Nút Lưu dạng / Mở dạng: Lưu, mở ma trận\n"
            "3. Tab Tiện ích:\n"
            "   * Tạo đề nhanh theo khối lớp.\n"
            "   * Lấy mã TikZ mẫu lưu vào Clipboard.\n"
            "   (Lưu ý: Nếu tiêu đề 1 cột thì lấy\n"
            "           dữ liệu hàng tiêu đề kỳ thi)"
        )
        self.labelNDHD.setStyleSheet("""
            QLabel {
                border: 2px solid #b8860b;
                border-radius: 6px;
                padding: 10px;
                background-color: #fff9e6;
            }
        """)

        font_label = QtGui.QFont()
        font_label.setPointSize(12)
        font_label.setBold(True)

        self.label_2 = QtWidgets.QLabel(parent=self.tab)
        self.label_2.setGeometry(QtCore.QRect(10, 60, 141, 31))
        self.label_2.setFont(font_label)
        self.label_2.setText("Tiêu đề Sở")

        self.lineEdit_3 = QtWidgets.QLineEdit(parent=self.tab)
        self.lineEdit_3.setGeometry(QtCore.QRect(150, 60, 491, 31))
        self.lineEdit_3.setFont(font_guide)

        self.label_3 = QtWidgets.QLabel(parent=self.tab)
        self.label_3.setGeometry(QtCore.QRect(10, 100, 161, 31))
        self.label_3.setFont(font_label)
        self.label_3.setText("Tiêu đề Trường")

        self.lineEdit_2 = QtWidgets.QLineEdit(parent=self.tab)
        self.lineEdit_2.setGeometry(QtCore.QRect(150, 100, 491, 31))
        self.lineEdit_2.setFont(font_guide)

        self.label_4 = QtWidgets.QLabel(parent=self.tab)
        self.label_4.setGeometry(QtCore.QRect(10, 150, 161, 31))
        self.label_4.setFont(font_label)
        self.label_4.setText("Tiêu đề kỳ thi")

        self.lineEdit_4 = QtWidgets.QLineEdit(parent=self.tab)
        self.lineEdit_4.setGeometry(QtCore.QRect(150, 150, 491, 31))
        self.lineEdit_4.setFont(font_guide)

        self.label_5 = QtWidgets.QLabel(parent=self.tab)
        self.label_5.setGeometry(QtCore.QRect(10, 200, 161, 31))
        self.label_5.setFont(font_label)
        self.label_5.setText("Môn thi")

        self.lineEdit_5 = QtWidgets.QLineEdit(parent=self.tab)
        self.lineEdit_5.setGeometry(QtCore.QRect(150, 200, 491, 31))
        self.lineEdit_5.setFont(font_guide)

        self.label_6 = QtWidgets.QLabel(parent=self.tab)
        self.label_6.setGeometry(QtCore.QRect(10, 250, 161, 31))
        self.label_6.setFont(font_label)
        self.label_6.setText("Thời gian")

        self.lineEdit_6 = QtWidgets.QLineEdit(parent=self.tab)
        self.lineEdit_6.setGeometry(QtCore.QRect(150, 250, 491, 31))
        self.lineEdit_6.setFont(font_guide)

        self.label_gv = QtWidgets.QLabel(parent=self.tab)
        self.label_gv.setGeometry(QtCore.QRect(10, 300, 161, 31))
        self.label_gv.setFont(font_label)
        self.label_gv.setText("Giáo viên")

        self.lineEdit_gv = QtWidgets.QLineEdit(parent=self.tab)
        self.lineEdit_gv.setGeometry(QtCore.QRect(150, 300, 491, 31))
        self.lineEdit_gv.setFont(font_guide)

        self.pushButton_xn = QtWidgets.QPushButton(parent=self.tab)
        self.pushButton_xn.setGeometry(QtCore.QRect(320, 360, 160, 41))
        font_btn = QtGui.QFont()
        font_btn.setPointSize(11)
        font_btn.setBold(True)
        self.pushButton_xn.setFont(font_btn)
        self.pushButton_xn.setText("Xác nhận lưu")
        self.pushButton_xn.clicked.connect(self.xacnhan)

        self.tabWidget.addTab(self.tab, "Thông tin chung")

        # --- TAB 2: TẠO ĐỀ ---
        self.tab_2 = QtWidgets.QWidget()
        self.widget = QtWidgets.QWidget(parent=self.tab_2)
        self.widget.setGeometry(QtCore.QRect(0, 0, 540, 620))

        self.comboLabel = QtWidgets.QLabel(parent=self.widget)
        self.comboLabel.setGeometry(QtCore.QRect(10, 13, 80, 41))
        self.comboLabel.setFont(font_label)
        self.comboLabel.setText("Tiêu đề")

        self.combo_box = QtWidgets.QComboBox(parent=self.widget)
        self.combo_box.setGeometry(QtCore.QRect(85, 13, 160, 41))
        self.combo_box.addItems(["Đề kiểm tra 2 cột", "Tiêu đề 1 cột"])

        self.comboLabelmd = QtWidgets.QLabel(parent=self.widget)
        self.comboLabelmd.setGeometry(QtCore.QRect(260, 13, 70, 41))
        self.comboLabelmd.setFont(font_label)
        self.comboLabelmd.setText("Mã đề")

        self.combo_boxmd = QtWidgets.QComboBox(parent=self.widget)
        self.combo_boxmd.setGeometry(QtCore.QRect(330, 13, 80, 41))
        self.combo_boxmd.addItems(["3 số", "4 số"])
        self.combo_boxmd.currentIndexChanged.connect(self.combobox_changedmd)

        self.treeWidget = QtWidgets.QTreeWidget(parent=self.widget)
        self.treeWidget.setGeometry(QtCore.QRect(10, 60, 520, 460))
        self.treeWidget.setHeaderLabels(["Chọn dạng toán"])

        # Đổ dữ liệu cây thư mục
        for item in dsdang:
            tree_item = QtWidgets.QTreeWidgetItem([item])
            self.treeWidget.addTopLevelItem(tree_item)
            tree_item.setCheckState(0, QtCore.Qt.CheckState.Unchecked)
            for subitem in ds2.get(item, []):
                sub_tree_item = QtWidgets.QTreeWidgetItem([subitem])
                sub_tree_item.setCheckState(0, QtCore.Qt.CheckState.Unchecked)
                tree_item.addChild(sub_tree_item)
                
                # Quét lớp 12, 11, 10
                for subsub in dschuong12.get(subitem, []):
                    ss_item = QtWidgets.QTreeWidgetItem([subsub])
                    ss_item.setCheckState(0, QtCore.Qt.CheckState.Unchecked)
                    sub_tree_item.addChild(ss_item)
                    for dang in dsdang12.get(subsub, []):
                        d_item = QtWidgets.QTreeWidgetItem([dang])
                        d_item.setCheckState(0, QtCore.Qt.CheckState.Unchecked)
                        ss_item.addChild(d_item)

                for subsub in dschuong11.get(subitem, []):
                    ss_item = QtWidgets.QTreeWidgetItem([subsub])
                    ss_item.setCheckState(0, QtCore.Qt.CheckState.Unchecked)
                    sub_tree_item.addChild(ss_item)
                    for dang in dsdang11.get(subsub, []):
                        d_item = QtWidgets.QTreeWidgetItem([dang])
                        d_item.setCheckState(0, QtCore.Qt.CheckState.Unchecked)
                        ss_item.addChild(d_item)

                for subsub in dschuong10.get(subitem, []):
                    ss_item = QtWidgets.QTreeWidgetItem([subsub])
                    ss_item.setCheckState(0, QtCore.Qt.CheckState.Unchecked)
                    sub_tree_item.addChild(ss_item)
                    for dang in dsdang10.get(subsub, []):
                        d_item = QtWidgets.QTreeWidgetItem([dang])
                        d_item.setCheckState(0, QtCore.Qt.CheckState.Unchecked)
                        ss_item.addChild(d_item)

        self.treeWidget.itemChanged.connect(self.handle_item_changed)
        self.treeWidget.itemChanged.connect(self.update_table)

        # Widget bên phải: Bảng danh sách chọn và thống kê
        self.widget_2 = QtWidgets.QWidget(parent=self.tab_2)
        self.widget_2.setGeometry(QtCore.QRect(550, 0, 620, 620))

        self.label_8 = QtWidgets.QLabel(parent=self.widget_2)
        self.label_8.setGeometry(QtCore.QRect(10, 12, 100, 35))
        self.label_8.setFont(font_label)
        self.label_8.setText("Trộn câu:")

        self.checkbox = QtWidgets.QCheckBox(parent=self.widget_2)
        self.checkbox.setGeometry(QtCore.QRect(95, 12, 40, 35))
        self.checkbox.stateChanged.connect(self.on_checkbox_state_changed)

        self.label_7 = QtWidgets.QLabel(parent=self.widget_2)
        self.label_7.setGeometry(QtCore.QRect(145, 12, 60, 35))
        self.label_7.setFont(font_label)
        self.label_7.setText("Số đề:")

        self.lineEdit = QtWidgets.QLineEdit(parent=self.widget_2)
        self.lineEdit.setGeometry(QtCore.QRect(205, 12, 50, 35))
        self.lineEdit.setFont(font_label)
        self.lineEdit.setText("1")

        self.checkindapanL = QtWidgets.QLabel(parent=self.widget_2)
        self.checkindapanL.setGeometry(QtCore.QRect(275, 12, 90, 35))
        self.checkindapanL.setFont(font_label)
        self.checkindapanL.setText("In ĐA:")

        self.checkindapan = QtWidgets.QCheckBox(parent=self.widget_2)
        self.checkindapan.setGeometry(QtCore.QRect(335, 12, 40, 35))
        self.checkindapan.stateChanged.connect(self.on_indapan_state_changed)

        self.checkbiendichpdf = QtWidgets.QLabel(parent=self.widget_2)
        self.checkbiendichpdf.setGeometry(QtCore.QRect(385, 12, 90, 35))
        self.checkbiendichpdf.setFont(font_label)
        self.checkbiendichpdf.setText("Tạo PDF:")

        self.checktaopdf = QtWidgets.QCheckBox(parent=self.widget_2)
        self.checktaopdf.setGeometry(QtCore.QRect(465, 12, 40, 35))
        self.checktaopdf.stateChanged.connect(self.on_pdf_state_changed)

        self.tableWidget = QtWidgets.QTableWidget(parent=self.widget_2)
        self.tableWidget.setGeometry(QtCore.QRect(10, 55, 595, 370))
        self.tableWidget.setColumnCount(2)
        self.tableWidget.setHorizontalHeaderLabels(['DẠNG TOÁN', "Số câu"])
        self.tableWidget.setColumnWidth(0, 480)
        self.tableWidget.setColumnWidth(1, 80)

        # Thống kê số lượng
        self.TNLabel = QtWidgets.QLabel(parent=self.widget_2)
        self.TNLabel.setGeometry(QtCore.QRect(60, 435, 90, 35))
        self.TNLabel.setFont(font_label)
        self.TNLabel.setText("TN: 0")
        self.TNLabel.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.TNLabel.setStyleSheet("border: 1px solid black; background-color: #a8f0c6;")

        self.TFLabel = QtWidgets.QLabel(parent=self.widget_2)
        self.TFLabel.setGeometry(QtCore.QRect(210, 435, 90, 35))
        self.TFLabel.setFont(font_label)
        self.TFLabel.setText("TF: 0")
        self.TFLabel.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.TFLabel.setStyleSheet("border: 1px solid black; background-color: #a8dcf0;")

        self.TLLabel = QtWidgets.QLabel(parent=self.widget_2)
        self.TLLabel.setGeometry(QtCore.QRect(360, 435, 90, 35))
        self.TLLabel.setFont(font_label)
        self.TLLabel.setText("TLN: 0")
        self.TLLabel.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.TLLabel.setStyleSheet("border: 1px solid black; background-color: #f2e0f0;")

        self.TScauLabel = QtWidgets.QLabel(parent=self.widget_2)
        self.TScauLabel.setGeometry(QtCore.QRect(60, 480, 490, 40))
        self.TScauLabel.setFont(font_label)
        self.TScauLabel.setText("Tổng số câu: 0")
        self.TScauLabel.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.TScauLabel.setStyleSheet("color: red; border: 2px solid red; background-color: #fff0f0; font-weight: bold;")

        # Các nút điều khiển ở đáy tab 2
        self.pushButton_2 = QtWidgets.QPushButton(parent=self.tab_2)
        self.pushButton_2.setGeometry(QtCore.QRect(15, 540, 120, 42))
        self.pushButton_2.setFont(font_btn)
        self.pushButton_2.setText("TẠO ĐỀ")
        self.pushButton_2.setStyleSheet("background-color: #4CAF50; color: white;")
        self.pushButton_2.clicked.connect(self.taode)

        self.pushButton_5 = QtWidgets.QPushButton(parent=self.tab_2)
        self.pushButton_5.setGeometry(QtCore.QRect(150, 540, 110, 42))
        self.pushButton_5.setFont(font_btn)
        self.pushButton_5.setText("Lưu dạng")
        self.pushButton_5.clicked.connect(self.luudangexcel)

        self.pushButton_6 = QtWidgets.QPushButton(parent=self.tab_2)
        self.pushButton_6.setGeometry(QtCore.QRect(275, 540, 110, 42))
        self.pushButton_6.setFont(font_btn)
        self.pushButton_6.setText("Mở dạng")
        self.pushButton_6.clicked.connect(self.modang)

        self.pushButton_7 = QtWidgets.QPushButton(parent=self.tab_2)
        self.pushButton_7.setGeometry(QtCore.QRect(400, 540, 110, 42))
        self.pushButton_7.setFont(font_btn)
        self.pushButton_7.setText("Xoá hàng")
        self.pushButton_7.clicked.connect(self.delete_row)

        self.tabWidget.addTab(self.tab_2, "Tạo đề")

        # --- TAB 3: TIỆN ÍCH ---
        self.tab_3 = QtWidgets.QWidget()
        self.taodefromtex = QtWidgets.QLabel(parent=self.tab_3)
        self.taodefromtex.setGeometry(QtCore.QRect(30, 20, 375, 30))
        self.taodefromtex.setFont(font)
        self.taodefromtex.setText("TIỆN ÍCH MỞ RỘNG")
        self.taodefromtex.setStyleSheet("color: red;")

        self.taode2025 = QtWidgets.QPushButton(parent=self.tab_3)
        self.taode2025.setGeometry(QtCore.QRect(40, 80, 260, 50))
        self.taode2025.setFont(font_btn)
        self.taode2025.setText("TẠO ĐỀ NHANH THEO LỚP")
        self.taode2025.clicked.connect(self.show_popup)

        self.codetikz = QtWidgets.QPushButton(parent=self.tab_3)
        self.codetikz.setGeometry(QtCore.QRect(40, 150, 260, 50))
        self.codetikz.setFont(font_btn)
        self.codetikz.setText("LẤY CODE TIKZ HÌNH MẪU")
        self.codetikz.clicked.connect(self.show_popup1)

        self.tabWidget.addTab(self.tab_3, "Tiện ích")

        self.immini = QtWidgets.QPushButton(parent=self.tab_3)
        self.immini.setGeometry(QtCore.QRect(40, 220, 260, 50))
        self.immini.setFont(font_btn)
        self.immini.setText("CHUYỂN CENTER --> IMMINI")
        self.immini.clicked.connect(self.show_popup2)

        self.tabWidget.addTab(self.tab_3, "Tiện ích")

        MainWindow.setCentralWidget(self.centralwidget)
        self.statusbar = QtWidgets.QStatusBar(parent=MainWindow)
        MainWindow.setStatusBar(self.statusbar)

        self.retranslateUi(MainWindow)
        self.tabWidget.setCurrentIndex(1)
        QtCore.QMetaObject.connectSlotsByName(MainWindow)

    def combobox_changedmd(self, i):
        global chonmd
        chonmd = 3 if i == 0 else 4
        return chonmd

    def handle_item_changed(self, item, column):
        self.treeWidget.blockSignals(True)
        checkstate = item.checkState(column)
        self.checkAllChildren(item, checkstate)
        self.treeWidget.blockSignals(False)

    def checkAllChildren(self, item, checkstate):
        child_count = item.childCount()
        for i in range(child_count):
            child = item.child(i)
            child.setCheckState(0, checkstate)
            self.checkAllChildren(child, checkstate)

    def get_checked_items(self, root_item):
        checked_items = []
        for i in range(root_item.childCount()):
            child = root_item.child(i)
            if child.text(0) in dsdangtoan and child.checkState(0) == QtCore.Qt.CheckState.Checked:
                checked_items.append(child.text(0))
            if child.childCount() > 0:
                checked_items.extend(self.get_checked_items(child))
        return checked_items

    def delete_row(self):
        selected_rows = self.tableWidget.selectionModel().selectedRows()
        for row in sorted(selected_rows, reverse=True):
            self.tableWidget.removeRow(row.row())
        self.capnhat_thongke()

    def update_table(self):
        self.tableWidget.setRowCount(0)
        checked_items = self.get_checked_items(self.treeWidget.invisibleRootItem())
        for i, item_text in enumerate(checked_items):
            self.tableWidget.insertRow(i)
            self.tableWidget.setItem(i, 0, QtWidgets.QTableWidgetItem(item_text))
            self.tableWidget.setItem(i, 1, QtWidgets.QTableWidgetItem("1"))
        self.capnhat_thongke()

    def capnhat_thongke(self):
        row_count = self.tableWidget.rowCount()
        tn = tf = tl = tv = 0
        for i in range(row_count):
            name = self.tableWidget.item(i, 0).text()
            qty = int(self.tableWidget.item(i, 1).text()) if self.tableWidget.item(i, 1) else 1
            if "_TF" in name:
                tf += qty
            elif "_TL" in name:
                tl += qty
            elif "_TV" in name:
                tv += qty
            else:
                tn += qty

        self.TNLabel.setText(f"TN: {tn}")
        self.TFLabel.setText(f"TF: {tf}")
        self.TLLabel.setText(f"TLN: {tl}")
        tong = tn + tf + tl + tv
        extra = f" (+{tv} tự luận)" if tv > 0 else ""
        self.TScauLabel.setText(f"Tổng số câu: {tong}{extra}")

    def xacnhan(self):
        textso = self.lineEdit_3.text()
        texttr = self.lineEdit_2.text()
        textkt = self.lineEdit_4.text()
        textmon = self.lineEdit_5.text()
        texttg = self.lineEdit_6.text()
        textgv = self.lineEdit_gv.text()
        os.makedirs(os.path.join(thumucgoc, "data", "input"), exist_ok=True)
        file_tt = os.path.join(thumucgoc, "data", "input", "thongtinchung.tex")
        with codecs.open(file_tt, 'w', 'utf-8') as f:
            f.write(f"{textso}@@{texttr}@@{textkt}@@{textmon}@@{texttg}@@{textgv}")
        QMessageBox.information(None, "Thành công", "Đã lưu thông tin cấu hình đề thi!")

    def luudangexcel(self):
        row_count = self.tableWidget.rowCount()
        danhsach = []
        for i in range(row_count):
            tendang = self.tableWidget.item(i, 0).text()
            socau = self.tableWidget.item(i, 1).text() if self.tableWidget.item(i, 1) else "1"
            danhsach.append([tendang, socau])

        df = pd.DataFrame(danhsach, columns=["Dạng Toán", "Số câu"])
        os.makedirs(os.path.join(thumucgoc, "data", "output"), exist_ok=True)
        filename = os.path.join(thumucgoc, "data", "output", f"matran-{get_current_timestamp()}.xlsx")
        df.to_excel(filename, index=False)
        QMessageBox.information(None, "Thông báo", f"Đã lưu ma trận thành công:\n{filename}")

    def modang(self):
        file_path, _ = QFileDialog.getOpenFileName(None, "Mở ma trận Excel", os.path.join(thumucgoc, "data", "output"), "Excel Files (*.xlsx *.xls)")
        if file_path:
            try:
                wb = load_workbook(file_path)
                ws = wb.active
                self.tableWidget.setRowCount(0)
                for r, row in enumerate(ws.iter_rows(min_row=2, max_col=2, values_only=True)):
                    if row[0]:
                        self.tableWidget.insertRow(r)
                        self.tableWidget.setItem(r, 0, QtWidgets.QTableWidgetItem(str(row[0])))
                        self.tableWidget.setItem(r, 1, QtWidgets.QTableWidgetItem(str(row[1] or 1)))
                self.capnhat_thongke()
            except Exception as e:
                QMessageBox.warning(None, "Lỗi", f"Không thể đọc file: {e}")

    def show_popup(self):
        self.popup = PopupWindow()
        self.popup.show()

    def show_popup1(self):
        self.popup1 = Popup_codetikz()
        self.popup1.show()
    def show_popup2(self):
        self.popup2 = Popup_immini()
        self.popup2.show()

    def retranslateUi(self, MainWindow):
        MainWindow.setWindowTitle("Phần mềm Tạo đề Toán THPT - Phan Minh Tâm (THPT Chi Lăng)")
        file_tt = os.path.join(thumucgoc, "data", "input", "thongtinchung.tex")
        if os.path.exists(file_tt):
            try:
                with codecs.open(file_tt, 'r', 'utf-8') as f:
                    thongtin = f.read().split("@@")
                    if len(thongtin) >= 6:
                        self.lineEdit_3.setText(thongtin[0])
                        self.lineEdit_2.setText(thongtin[1])
                        self.lineEdit_4.setText(thongtin[2])
                        self.lineEdit_5.setText(thongtin[3])
                        self.lineEdit_6.setText(thongtin[4])
                        self.lineEdit_gv.setText(thongtin[5])
            except Exception:
                pass


    def taode(self):
        """Tiến trình tạo đề thi chính"""
        row_count = self.tableWidget.rowCount()
        if row_count == 0:
            QMessageBox.warning(None, "Thông báo", "Chưa có dạng toán nào được chọn!")
            return

        try:
            sode = int(self.lineEdit.text().strip())
        except ValueError:
            sode = 1

        dsmade = taomade(sode, chonmd)
        module_dict = import_functions_from_folder(math_folder)

        out_time = get_current_timestamp()
        thumuc = os.path.join(thumucgoc, "data", "output", f"De-{out_time}")
        os.makedirs(os.path.join(thumuc, "ans"), exist_ok=True)
        os.makedirs(os.path.join(thumuc, "data"), exist_ok=True)

        # Tiêu đề đề thi
        is_two_col = (self.combo_box.currentIndex() == 0)
        listinput = ",".join([f"De-{m}" for m in dsmade])

        t_so = self.lineEdit_3.text()
        t_tr = self.lineEdit_2.text()
        t_kt = self.lineEdit_4.text()
        t_mon = self.lineEdit_5.text()
        t_tg = self.lineEdit_6.text()
        t_gv = self.lineEdit_gv.text()

        if is_two_col:
            tieude = rf'''\def\tdso{{{t_so}}}
\def\tdtruong{{{t_tr}}}
\def\tdkithi{{{t_kt}}}
\def\tdlop{{MÔN: {t_mon}}}
\def\tdthoigian{{Thời gian: {t_tg}}}
\def\ttgv{{GV: {t_gv}}}
\begin{{document}}
\foreach \de in {{{listinput}}}{{\input{{data/\de}}}}
'''
        else:
            tieude = rf'''\def\ttgv{{GV: {t_gv}}}
\begin{{document}}
\foreach \de in {{{listinput}}}{{\input{{data/\de}}}}
'''

        # Tạo file main.tex và mainLG.tex
        with codecs.open(os.path.join(thumuc, "main.tex"), 'w', 'utf-8') as f:
            f.write(daumainde + tieude)

        with codecs.open(os.path.join(thumuc, "mainLG.tex"), 'w', 'utf-8') as f:
            f.write(daumainlg + tieude + "\n\\end{document}")

        # Chuẩn bị danh sách dạng và số câu
        dstable = []
        for r in range(row_count):
            func_name = self.tableWidget.item(r, 0).text()[:15]
            qty = int(self.tableWidget.item(r, 1).text()) if self.tableWidget.item(r, 1) else 1
            dstable.append((func_name, qty))

        # Tiến trình sinh từng mã đề
        dsdapanexcel = []
        for made in dsmade:
            noidungde = rf"\setcounter{{page}}{{1}}" + "\n" + r"\setcounter{subsection}{0}" + "\n"
            if is_two_col:
                noidungde += rf"\Tieude{{{made}}}" + "\n"
            else:
                noidungde += rf'''\begin{{center}}
\Large{{\textbf{{{t_kt} - Mã đề: {made}}}}} \\
\textbf{{Họ và tên: ..................................... Lớp: ...........}}
\end{{center}}\par''' + "\n"

            dscauTN, dscauTF, dscauTL, dscauTV = [], [], [], []
            dsdaTN, dsdaTF, dsdaTL = [], [], []

            for func_name, qty in dstable:
                for _ in range(qty):
                    kq = run_function(func_name, module_dict)
                    if kq:
                        if "_TF" in func_name:
                            dscauTF.append(kq)
                        elif "_TL" in func_name:
                            dscauTL.append(kq)
                        elif "_TV" in func_name:
                            dscauTV.append(kq)
                        else:
                            dscauTN.append(kq)

            if troncauhoi:
                random.shuffle(dscauTN)
                random.shuffle(dscauTF)
                random.shuffle(dscauTL)
                random.shuffle(dscauTV)

            # Ghi Phần I: Trắc nghiệm MCQ
            if dscauTN:
                noidungde += f"\n\\textbf{{PHẦN I}}. Câu trắc nghiệm nhiều phương án lựa chọn. (Từ câu 1 đến câu {len(dscauTN)})\n"
                noidungde += rf"\setcounter{{ex}}{{0}}" + "\n"
                noidungde += rf"\Opensolutionfile{{ans}}[ans/ans-DeTN-{made}]" + "\n"
                for ch in dscauTN:
                    noidungde += ch[0] + "\n"
                    dsdaTN.append(ch[1])
                noidungde += r"\Closesolutionfile{ans}" + "\n"

            # Ghi Phần II: Đúng/Sai
            if dscauTF:
                noidungde += f"\n\\textbf{{PHẦN II}}. Câu trắc nghiệm đúng/sai. (Từ câu 1 đến câu {len(dscauTF)})\n"
                noidungde += rf"\setcounter{{ex}}{{0}}" + "\n"
                noidungde += rf"\Opensolutionfile{{ans}}[ans/ans-DeTF-{made}]" + "\n"
                for ch in dscauTF:
                    noidungde += ch[0] + "\n"
                    dsdaTF.append(ch[1])
                noidungde += r"\Closesolutionfile{ans}" + "\n"

            # Ghi Phần III: Trả lời ngắn
            if dscauTL:
                noidungde += f"\n\\textbf{{PHẦN III}}. Câu trả lời ngắn. (Từ câu 1 đến câu {len(dscauTL)})\n"
                noidungde += rf"\setcounter{{ex}}{{0}}" + "\n"
                noidungde += rf"\Opensolutionfile{{ans}}[ans/ans-DeTL-{made}]" + "\n"
                for ch in dscauTL:
                    noidungde += ch[0] + "\n"
                    dsdaTL.append(str(ch[1]))
                noidungde += r"\Closesolutionfile{ans}" + "\n"

            # Ghi Phần IV: Tự luận
            if dscauTV:
                noidungde += f"\n\\textbf{{PHẦN IV}}. Tự luận. (Từ câu 1 đến câu {len(dscauTV)})\n"
                noidungde += rf"\setcounter{{ex}}{{0}}\setcounter{{bt}}{{0}}" + "\n"
                noidungde += rf"\Opensolutionfile{{ans}}[ans/ans-DeTV-{made}]" + "\n"
                for ch in dscauTV:
                    content = ch[0] if isinstance(ch, (list, tuple)) else str(ch)
                    noidungde += content + "\n"
                noidungde += r"\Closesolutionfile{ans}" + "\n"

            noidungde += r"\newpage" + "\n"

            with codecs.open(os.path.join(thumuc, "data", f"de-{made}.tex"), 'w', 'utf-8') as f:
                f.write(noidungde)

            dsdapanexcel.append([made, dsdaTN, dsdaTF, dsdaTL])

        # Đóng file main.tex
        with codecs.open(os.path.join(thumuc, "main.tex"), 'a', 'utf-8') as f:
            if indapan:
                for made in dsmade:
                    f.write(f"\n\\indapan{{{made} (Trắc nghiệm)}}{{10}}{{ans/ans-DeTN-{made}}}")
                    f.write(f"\n\\indapan{{{made} (Đúng - Sai)}}{{4}}{{ans/ans-DeTF-{made}}}")
                    f.write(f"\n\\indapan{{{made} (Trả lời ngắn)}}{{6}}{{ans/ans-DeTL-{made}}}")
            f.write("\n\\end{document}")

        # Biên dịch PDF nếu được bật
        if taopdf:
            try:
                create_pdf(os.path.join(thumuc, "main.tex"))
            except Exception as e:
                print(f"Lỗi biên dịch PDF: {e}")

        # Lưu ma trận Excel đi kèm
        try:
            df_mt = pd.DataFrame(dstable, columns=["Dạng Toán", "Số câu"])
            df_mt.to_excel(os.path.join(thumuc, "matran.xlsx"), index=False)
        except Exception:
            pass

        # QMessageBox.information(None, "Hoàn tất", f"Đã tạo thành công {sode} đề thi tại thư mục:\n{thumuc}")
        # os.startfile(thumuc)
        # ===================================================================
        # XUẤT EXCEL ĐÁP ÁN CHO TNMAKER VÀ TẠO QR CODE
        # ===================================================================
        
        # 1. Tạo file Excel Dap_anTNMaker.xlsx (Mỗi cột một mã đề)
        try:
            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = "Dữ liệu"
            
            dsqr = [] # Lưu dữ liệu để tạo QR
            
            for col, item in enumerate(dsdapanexcel, start=2):
                made, tn, tf, tl = item
                
                # Ghi tiêu đề cột là Mã đề
                ws.cell(row=1, column=col, value=made)
                
                current_row = 2
                # Ghi đáp án Phần I (TN)
                for ans in tn:
                    ws.cell(row=current_row, column=col, value=ans)
                    current_row += 1
                    
                # Ghi đáp án Phần II (TF)
                for ans in tf:
                    ws.cell(row=current_row, column=col, value=ans)
                    current_row += 1
                    
                # Ghi đáp án Phần III (TL)
                for ans in tl:
                    # Chuẩn hóa dấu phẩy cho TNMaker
                    val = str(ans).replace('.', ',')
                    ws.cell(row=current_row, column=col, value=val)
                    current_row += 1
                
                # Cấu trúc chuỗi QR Code cho TNMaker
                tn_str = "".join(tn)
                tf_str = "_".join(tf)
                tl_str = "_".join([str(x).replace('.', ',') for x in tl])
                
                parts = []
                if tn_str: parts.append(tn_str)
                if tf_str: parts.append(tf_str)
                if tl_str: parts.append(tl_str)
                
                ans_string = "#".join(parts)
                dsqr.append(f'"{made}":"{ans_string}"')

            # Đánh số thứ tự câu hỏi ở cột 1
            max_rows = ws.max_row
            for r in range(2, max_rows + 1):
                ws.cell(row=r, column=1, value=r-1)
                
            wb.save(os.path.join(thumuc, "Dap_anTNMaker.xlsx"))
            
            # 2. Tạo QR Code QRcode_TNMaker.png
            if dsqr:
                maqr = "{" + ",".join(dsqr) + ',"success":true,"type":5}'
                qr = qrcode.QRCode(
                    version=1,
                    error_correction=qrcode.constants.ERROR_CORRECT_L,
                    box_size=10,
                    border=4,
                )
                qr.add_data(maqr)
                qr.make(fit=True)
                img = qr.make_image(fill="black", back_color="white")
                img.save(os.path.join(thumuc, "QRcode_TNMaker.png"))
                
        except Exception as e:
            print(f"Lỗi khi xuất dữ liệu TNMaker: {e}")

        # Lưu ma trận Excel cấu hình đề
        try:
            df_mt = pd.DataFrame(dstable, columns=["Dạng Toán", "Số câu"])
            df_mt.to_excel(os.path.join(thumuc, "matran.xlsx"), index=False)
        except Exception:
            pass

        QMessageBox.information(None, "Hoàn tất", f"Đã tạo thành công {sode} đề tại:\n{thumuc}")
        os.startfile(thumuc)

# ==============================================================================
# CỬA SỔ PHỤ: TẠO ĐỀ NHANH THEO KHỐI LỚP
# ==============================================================================

class PopupWindow(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Tạo đề nhanh")
        self.setGeometry(150, 150, 880, 430)
        self.initUI()

    def initUI(self):
        font_title = QtGui.QFont("Arial", 16, QtGui.QFont.Weight.Bold)
        font_label = QtGui.QFont("Arial", 11, QtGui.QFont.Weight.Bold)

        lbl = QLabel("TẠO ĐỀ NHANH THEO KHỐI LỚP VÀ CHƯƠNG", self)
        lbl.setFont(font_title)
        lbl.setStyleSheet("color: #b22222;")
        lbl.move(40, 20)

        # Lớp
        QLabel("Lớp:", self).move(40, 70)
        self.combo_lop = QComboBox(self)
        self.combo_lop.addItems(["12", "11", "10", "THPT"])
        self.combo_lop.setGeometry(150, 65, 100, 32)

        # Lọc chương
        QLabel("Lọc chương:", self).move(40, 115)
        self.line_chuong = QLineEdit(self)
        self.line_chuong.setGeometry(150, 110, 200, 32)
        self.line_chuong.setText("ALL")
        QLabel("(Nhập 'ALL' hoặc 'C1, C2,...')", self).move(360, 115)

        # Cấu hình số câu
        QLabel("Trắc nghiệm (TN):", self).move(40, 160)
        self.line_tn = QLineEdit("12", self)
        self.line_tn.setGeometry(180, 155, 60, 32)

        QLabel("Đúng / Sai (TF):", self).move(40, 205)
        self.line_tf = QLineEdit("4", self)
        self.line_tf.setGeometry(180, 200, 60, 32)

        QLabel("Trả lời ngắn (TL):", self).move(40, 250)
        self.line_tl = QLineEdit("6", self)
        self.line_tl.setGeometry(180, 245, 60, 32)

        QLabel("Tự luận (TV):", self).move(40, 295)
        self.line_tv = QLineEdit("0", self)
        self.line_tv.setGeometry(180, 290, 60, 32)

        QLabel("Số lượng đề:", self).move(40, 340)
        self.line_sode = QLineEdit("2", self)
        self.line_sode.setGeometry(180, 335, 60, 32)

        # Header trang in
        QLabel("Tiêu đề trái:", self).move(450, 160)
        self.line_head_l = QLineEdit("Đề ôn tập Toán THPT", self)
        self.line_head_l.setGeometry(560, 155, 280, 32)

        QLabel("Tiêu đề phải:", self).move(450, 205)
        self.line_head_r = QLineEdit("THPT Chi Lăng - An Giang", self)
        self.line_head_r.setGeometry(560, 200, 280, 32)

        QLabel("Chân trang:", self).move(450, 250)
        self.line_head_f = QLineEdit("Giáo viên: Phan Minh Tâm", self)
        self.line_head_f.setGeometry(560, 245, 280, 32)

        btn_run = QPushButton("BẮT ĐẦU TẠO", self)
        btn_run.setGeometry(560, 320, 180, 45)
        btn_run.setFont(font_label)
        btn_run.setStyleSheet("background-color: #d9534f; color: white;")
        btn_run.clicked.connect(self.thuc_hien_tao_nhanh)

    def thuc_hien_tao_nhanh(self):
        lop = self.combo_lop.currentText()
        chuong_text = self.line_chuong.text().strip().upper()
        try:
            num_tn = int(self.line_tn.text())
            num_tf = int(self.line_tf.text())
            num_tl = int(self.line_tl.text())
            num_tv = int(self.line_tv.text())
            sode = int(self.line_sode.text())
        except ValueError:
            QMessageBox.warning(self, "Lỗi", "Vui lòng nhập đúng định dạng số nguyên cho các ô số lượng!")
            return

        # Phân loại kho dạng theo khối lớp và chương lọc
        pool_tn, pool_tf, pool_tl, pool_tv = [], [], [], []
        filter_all = (chuong_text == "ALL" or not chuong_text)
        filter_list = [c.strip() for c in chuong_text.split(",")]

        for dang in dsdangtoan:
            # Kiểm tra khối lớp
            match_lop = (lop == "THPT") or (f"T{lop}" in dang)
            if not match_lop:
                continue

            # Kiểm tra lọc chương
            match_chuong = filter_all or any(c in dang for c in filter_list)
            if not match_chuong:
                continue

            if "_TF" in dang:
                pool_tf.append(dang[:15])
            elif "_TL" in dang:
                pool_tl.append(dang[:15])
            elif "_TV" in dang:
                pool_tv.append(dang[:15])
            else:
                pool_tn.append(dang[:15])

        module_dict = import_functions_from_folder(math_folder)
        dsmade = taomade(sode, chonmd)
        thumuc = os.path.join(thumucgoc, "data", "output", f"DeNhanh-{get_current_timestamp()}")
        os.makedirs(os.path.join(thumuc, "ans"), exist_ok=True)
        os.makedirs(os.path.join(thumuc, "data"), exist_ok=True)

        listinput = ",".join([f"De-{m}" for m in dsmade])
        with codecs.open(os.path.join(thumuc, "main.tex"), 'w', 'utf-8') as f:
            f.write(daumainde + f"\n\\begin{{document}}\n\\foreach \\de in {{{listinput}}}{{\\input{{data/\\de}}}}\n\\end{{document}}")

        dsdapanexcel = [] # Danh sách lưu đáp án để xuất ra Excel và QR

        for made in dsmade:
            chosen_tn = random.sample(pool_tn, min(num_tn, len(pool_tn))) if pool_tn else []
            chosen_tf = random.sample(pool_tf, min(num_tf, len(pool_tf))) if pool_tf else []
            chosen_tl = random.sample(pool_tl, min(num_tl, len(pool_tl))) if pool_tl else []
            chosen_tv = random.sample(pool_tv, min(num_tv, len(pool_tv))) if pool_tv else []

            noidung = rf"\begin{{center}}\Large{{\textbf{{ĐỀ ÔN TẬP TOÁN {lop} - Mã đề: {made}}}}}\end{{center}}\par" + "\n"

            dsdaTN, dsdaTF, dsdaTL = [], [], []

            if chosen_tn:
                noidung += f"\\textbf{{PHẦN I. Trắc nghiệm nhiều phương án lựa chọn:}}\n\\Opensolutionfile{{ans}}[ans/ans-DeTN-{made}]\n"
                for fn in chosen_tn:
                    cau = run_function(fn, module_dict)
                    if cau: 
                        noidung += cau[0] + "\n"
                        try: dsdaTN.append(str(cau[1]))
                        except: pass
                noidung += "\\Closesolutionfile{ans}\n"

            if chosen_tf:
                noidung += f"\\textbf{{PHẦN II. Trắc nghiệm Đúng / Sai:}}\n\\Opensolutionfile{{ans}}[ans/ans-DeTF-{made}]\n"
                for fn in chosen_tf:
                    cau = run_function(fn, module_dict)
                    if cau: 
                        noidung += cau[0] + "\n"
                        try: dsdaTF.append(str(cau[1]))
                        except: pass
                noidung += "\\Closesolutionfile{ans}\n"

            if chosen_tl:
                noidung += f"\\textbf{{PHẦN III. Trả lời ngắn:}}\n\\Opensolutionfile{{ans}}[ans/ans-DeTL-{made}]\n"
                for fn in chosen_tl:
                    cau = run_function(fn, module_dict)
                    if cau: 
                        noidung += cau[0] + "\n"
                        try: dsdaTL.append(str(cau[1]))
                        except: pass
                noidung += "\\Closesolutionfile{ans}\n"

            if chosen_tv:
                noidung += f"\\textbf{{PHẦN IV. Tự luận:}}\n\\Opensolutionfile{{ans}}[ans/ans-DeTV-{made}]\n"
                for fn in chosen_tv:
                    cau = run_function(fn, module_dict)
                    if cau:
                        c_text = cau[0] if isinstance(cau, (list, tuple)) else str(cau)
                        noidung += c_text + "\n"
                noidung += "\\Closesolutionfile{ans}\n"

            noidung += "\\newpage\n"
            with codecs.open(os.path.join(thumuc, "data", f"de-{made}.tex"), 'w', 'utf-8') as f:
                f.write(noidung)
            
            # Lưu mảng đáp án của mã đề hiện tại
            dsdapanexcel.append([made, dsdaTN, dsdaTF, dsdaTL])

        # ===================================================================
        # XUẤT EXCEL ĐÁP ÁN CHO TNMAKER VÀ TẠO QR CODE
        # ===================================================================
        try:
            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = "Dữ liệu"
            
            dsqr = [] 
            
            for col, item in enumerate(dsdapanexcel, start=2):
                made, tn, tf, tl = item
                
                # Tiêu đề cột
                ws.cell(row=1, column=col, value=made)
                current_row = 2
                
                # Ghi đáp án Phần I
                for ans in tn:
                    ws.cell(row=current_row, column=col, value=ans)
                    current_row += 1
                # Ghi đáp án Phần II
                for ans in tf:
                    ws.cell(row=current_row, column=col, value=ans)
                    current_row += 1
                # Ghi đáp án Phần III (Đổi dấu thập phân cho TL)
                for ans in tl:
                    val = str(ans).replace('.', ',')
                    ws.cell(row=current_row, column=col, value=val)
                    current_row += 1
                
                # Tạo chuỗi QR cho mã đề
                tn_str = "".join(tn)
                tf_str = "_".join(tf)
                tl_str = "_".join([str(x).replace('.', ',') for x in tl])
                
                parts = []
                if tn_str: parts.append(tn_str)
                if tf_str: parts.append(tf_str)
                if tl_str: parts.append(tl_str)
                
                ans_string = "#".join(parts)
                dsqr.append(f'"{made}":"{ans_string}"')

            # Đánh số thứ tự câu ở cột 1
            for r in range(2, ws.max_row + 1):
                ws.cell(row=r, column=1, value=r-1)
                
            wb.save(os.path.join(thumuc, "Dap_anTNMaker.xlsx"))
            
            # Tạo ảnh QR Code
            if dsqr:
                maqr = "{" + ",".join(dsqr) + ',"success":true,"type":5}'
                qr = qrcode.QRCode(
                    version=1,
                    error_correction=qrcode.constants.ERROR_CORRECT_L,
                    box_size=10,
                    border=4,
                )
                qr.add_data(maqr)
                qr.make(fit=True)
                img = qr.make_image(fill="black", back_color="white")
                img.save(os.path.join(thumuc, "QRcode_TNMaker.png"))
                
        except Exception as e:
            print(f"Lỗi khi xuất dữ liệu TNMaker: {e}")

        QMessageBox.information(self, "Hoàn tất", f"Đã tạo nhanh {sode} đề thi, Excel TNMaker và mã QR tại thư mục:\n{thumuc}")
        os.startfile(thumuc)
        
####################### immini
class Popup_immini(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Chuyển môi trường Center sang Immini")
        self.setGeometry(150, 150, 880, 430)
        self.initUI()

    def initUI(self):
        font_title = QtGui.QFont("Arial", 16, QtGui.QFont.Weight.Bold)
        font_label = QtGui.QFont("Arial", 11, QtGui.QFont.Weight.Bold)

        lbl = QLabel("CHUYỂN MÔI TRƯỜNG", self)
        lbl.setFont(font_title)
        lbl.setStyleSheet("color: #b22222;")
        lbl.move(40, 20)

        
        # Cấu hình số câu
        QLabel("Dán nội dung vào đây", self).move(40, 160)
        self.line_tn = QLineEdit("", self)
        self.line_tn.setGeometry(180, 55, 460, 232)

        

        btn_run = QPushButton("BẮT ĐẦU TẠO", self)
        btn_run.setGeometry(560, 320, 180, 45)
        btn_run.setFont(font_label)
        btn_run.setStyleSheet("background-color: #d9534f; color: white;")
        btn_run.clicked.connect(self.convert_latex_to_immini)
        
    def convert_latex_to_immini(self):
        text= self.line_tn.text()
        # print(text)
        
        # print(text)
        # Regex tìm toàn bộ khối \begin{ex} ... \end{ex} có chứa \begin{tikzpicture}
        pattern = re.compile(
            r"(\\begin\{ex\})\s*(.*?)\s*"  # Group 1, 2: \begin{ex} và phần text trước hình
            r"(?:\\begin\{center\}\s*)?(\\begin\{tikzpicture\}.*?\\end\{tikzpicture\})(?:\s*\\end\{center\})?\s*" # Group 3: Khối tikz
            r"(.*?\\end\{ex\})", # Group 4: Phần còn lại (choice, loigiai, \end{ex})
            re.DOTALL
        )
        
        def replacer(match):
            begin_ex = match.group(1)
            text_before = match.group(2).strip()
            tikz_code = match.group(3).strip()
            tail = match.group(4).strip()
            
            # 1. Chuẩn hóa câu dẫn: chuyển "như hình vẽ dưới đây", "như sau"... thành "như hình bên"
            text_before = re.sub(r'như hình vẽ dưới đây(\s*\.?)', 'như hình bên.', text_before, flags=re.IGNORECASE)
            text_before = re.sub(r'như hình dưới đây(\s*\.?)', 'như hình bên.', text_before, flags=re.IGNORECASE)
            text_before = re.sub(r'như hình vẽ(\s*\.?)', 'như hình bên.', text_before, flags=re.IGNORECASE)
            text_before = re.sub(r'như hình vẽ sau(\s*\.?)', 'như hình bên.', text_before, flags=re.IGNORECASE)
            text_before = re.sub(r'như sau(\s*\.)', 'như hình bên.', text_before, flags=re.IGNORECASE)
            
            # 2. Tinh chỉnh nhẹ bảng biến thiên (tkzTabInit) cho cân đối trong immini
            tikz_code = re.sub(r'\\tkzTabInit\[.*?\]', r'\\tkzTabInit[nocadre=false,lgt=1.2,espcl=1.5]', tikz_code)
            
            # Cấu trúc lại theo \immini
            formatted_latex = f"{begin_ex}\n\\immini{{\n{text_before}\n}}{{\n{tikz_code}\n}}\n{tail}"
            return formatted_latex
            
        # Áp dụng regex thay thế trên toàn bộ văn bản
        converted_text = pattern.sub(replacer, text)
        pyperclip.copy(converted_text)
        return converted_text


# ==============================================================================
# CỬA SỔ PHỤ: LẤY MÃ TIKZ HÌNH MẪU
# ==============================================================================

class Popup_codetikz(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Lấy mã TikZ hình mẫu vào Clipboard")
        self.setGeometry(200, 200, 750, 300)
        
        # Bắt buộc dùng Layout chính để gắn MenuBar vững chắc
        layout = QVBoxLayout(self)
        layout.setContentsMargins(0, 0, 0, 0)
        
        self.menu_bar = QMenuBar(self)
        layout.addWidget(self.menu_bar)
        
        # Nội dung hướng dẫn & hiển thị trạng thái
        self.lbl_status = QLabel("Hãy chọn một mẫu hình từ Menu ở trên để sao chép mã TikZ.", self)
        self.lbl_status.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.lbl_status.setStyleSheet("""
            QLabel {
                font-size: 15px; 
                font-weight: bold; 
                color: #0055aa; 
                padding: 30px;
                background-color: #f0f7ff;
                border: 1px dashed #0088cc;
                border-radius: 8px;
                margin: 20px;
            }
        """)
        layout.addWidget(self.lbl_status)
        
        self._create_menu()

    def copy_text(self, name, text):
        """Sao chép an toàn vào Clipboard hệ thống"""
        clipboard = QApplication.instance().clipboard()
        if clipboard:
            clipboard.setText(text, QClipboard.Mode.Clipboard)
            # Cập nhật thông báo ngay trên giao diện (tránh popup đơ cửa sổ)
            self.lbl_status.setText(f"✓ ĐÃ SAO CHÉP MÃ:\n【{name}】\nVào Clipboard thành công! (Thầy chỉ cần ấn Ctrl + V để dán)")
            self.lbl_status.setStyleSheet("""
                QLabel {
                    font-size: 15px; 
                    font-weight: bold; 
                    color: #007700; 
                    padding: 30px;
                    background-color: #e6ffe6;
                    border: 2px solid #00aa00;
                    border-radius: 8px;
                    margin: 20px;
                }
            """)

    def _create_menu(self):
        # 1. Menu Bảng biến thiên
        m_bbt = self.menu_bar.addMenu("Bảng biến thiên")
        m_bbt.addAction("Hàm bậc hai (a > 0)", lambda: self.copy_text("BBT Bậc hai (a > 0)", code_Bac21()))
        m_bbt.addAction("Hàm bậc hai (a < 0)", lambda: self.copy_text("BBT Bậc hai (a < 0)", code_Bac22()))
        m_bbt.addAction("Hàm bậc ba (a > 0)", lambda: self.copy_text("BBT Bậc ba (a > 0)", code_Bac31()))
        m_bbt.addAction("Hàm bậc ba (a < 0)", lambda: self.copy_text("BBT Bậc ba (a < 0)", code_Bac32()))
        m_bbt.addAction("Phân thức b1/b1 (+)", lambda: self.copy_text("BBT Phân thức (+)", code_nhatbien1()))
        m_bbt.addAction("Phân thức b1/b1 (-)", lambda: self.copy_text("BBT Phân thức (-)", code_nhatbien2()))

        # 2. Menu Đồ thị hàm số
        m_dt = self.menu_bar.addMenu("Đồ thị hàm số")
        m_dt.addAction("Đồ thị bậc hai (a > 0)", lambda: self.copy_text("Đồ thị Bậc hai", code_dothib21()))
        m_dt.addAction("Đồ thị bậc hai (a < 0)", lambda: self.copy_text("Đồ thị Bậc hai", code_dothib22()))
        m_dt.addAction("Đồ thị bậc ba (a > 0)", lambda: self.copy_text("Đồ thị Bậc ba", code_dothib31()))
        m_dt.addAction("Đồ thị bậc ba (a < 0)", lambda: self.copy_text("Đồ thị Bậc ba", code_dothib32()))
        m_dt.addAction("Đồ thị trùng phương (a > 0)", lambda: self.copy_text("Đồ thị trùng phương (a>0)", code_dothib41()))
        m_dt.addAction("Đồ thị trùng phương (a < 0)", lambda: self.copy_text("Đồ thị trùng phương (a<0)", code_dothib42()))
        
        m_dt.addAction("Đồ thị phân thức b1/b1 (+)", lambda: self.copy_text("Đồ thị Phân thức b1/b1", code_dothinb1()))
        m_dt.addAction("Đồ thị phân thức b1/b1 (-)", lambda: self.copy_text("Đồ thị Phân thức b1/b1", code_dothinb2()))

        # 3. Menu Hình không gian
        m_hh = self.menu_bar.addMenu("Hình không gian")
        m_hh.addAction("Chóp tam giác đứng", lambda: self.copy_text("Chóp S.ABC đứng", code_hc1()))
        m_hh.addAction("Chóp tứ giác đều", lambda: self.copy_text("Chóp S.ABCD đều", code_hc4()))
        m_hh.addAction("Lăng trụ tam giác", lambda: self.copy_text("Lăng trụ tam giác", code_hlt1()))
        m_hh.addAction("Hình lập phương", lambda: self.copy_text("Hình lập phương", code_hlt3()))

        # 4. Menu Tròn xoay
        m_tx = self.menu_bar.addMenu("Tròn xoay")
        m_tx.addAction("Hình nón", lambda: self.copy_text("Hình nón", code_non()))
        m_tx.addAction("Hình trụ", lambda: self.copy_text("Hình trụ", code_tru()))
        m_tx.addAction("Mặt cầu", lambda: self.copy_text("Mặt cầu", code_cau()))

# ==============================================================================
# CÁC HÀM TRẢ VỀ MÃ TIKZ MẪU
# ==============================================================================
# import pyperclip
# import re



# if __name__ == "__main__":
#     try:
#         # Lấy nội dung từ clipboard
#         raw_latex = pyperclip.paste()
        
#         if not raw_latex.strip():
#             print("Clipboard đang trống!")
#         else:
#             # Xử lý chuyển đổi
#             new_latex = convert_latex_to_immini(raw_latex)
            
#             # Ghi đè lại vào clipboard
#             pyperclip.copy(new_latex)
#             print("Đã chuyển đổi thành công sang \\immini và lưu lại vào Clipboard!")
            
#     except ImportError:
#         print("Lỗi: Cần cài đặt thư viện pyperclip (Chạy lệnh: pip install pyperclip)")
#     except Exception as e:
#         print(f"Có lỗi xảy ra: {e}")
def code_Bac21():
    return r'''\begin{tikzpicture}
    \tkzTabInit[nocadre=false,lgt=1.5,espcl=2.5,deltacl=0.6]
    {$x$/1, $y$/2}
    {$-\infty$,$-\dfrac{b}{2a}$,$+\infty$} 
    \tkzTabVar{+/$+\infty$,-/$-\dfrac{\Delta}{4a}$,+/$+\infty$} 
\end{tikzpicture}'''

def code_Bac22():
    return r'''\begin{tikzpicture}
    \tkzTabInit[nocadre=false,lgt=1.5,espcl=2.5,deltacl=0.6]
    {$x$/1, $y$/2}
    {$-\infty$,$-\dfrac{b}{2a}$,$+\infty$} 
    \tkzTabVar{-/$-\infty$,+/$-\dfrac{\Delta}{4a}$,-/$-\infty$} 
\end{tikzpicture}'''

def code_Bac31():
    return r'''\begin{tikzpicture}
    \tkzTabInit[nocadre=false,lgt=1.5,espcl=2.5,deltacl=0.6]
    {$x$/1, $y'$/1, $y$/2}
    {$-\infty$,$x_1$,$x_2$,$+\infty$} 
    \tkzTabLine{,+,$0$,-,$0$,+,} 
    \tkzTabVar{-/$-\infty$,+/$y_1$,-/$y_2$,+/$+\infty$} 
\end{tikzpicture}'''

def code_Bac32():
    return r'''\begin{tikzpicture}
    \tkzTabInit[nocadre=false,lgt=1.5,espcl=2.5,deltacl=0.6]
    {$x$/1, $y'$/1, $y$/2}
    {$-\infty$,$x_1$,$x_2$,$+\infty$} 
    \tkzTabLine{,-,$0$,+,$0$,-,} 
    \tkzTabVar{+/$+\infty$,-/$y_1$,+/$y_2$,-/$-\infty$} 
\end{tikzpicture}'''

def code_nhatbien1():
    return r'''\begin{tikzpicture}
    \tikzset{double style/.append style={double distance=1.5pt}} 
    \tkzTabInit[nocadre=false,lgt=1.2,espcl=2.5,deltacl=0.6]
    {$x$/1,$y'$/1,$y$/2}
    {$-\infty$,$\hspace*{-0.35cm}-\tfrac{1}{2}$,$+\infty$}
    \tkzTabLine{,+,d,+,}  
    \tkzTabVar{-/$\tfrac{1}{2}$,+D-/$+\infty$/$-\infty$,+/$\tfrac{1}{2}$}  
\end{tikzpicture}'''

def code_nhatbien2():
    return r'''\begin{tikzpicture}
    \tikzset{double style/.append style={double distance=2.5pt}}
    \tkzTabInit[nocadre=false,lgt=1.2,espcl=2.5,deltacl=0.6]
    {$x$/1,$y'$/1,$y$/2}
    {$-\infty$,$-2$,$+\infty$}  
    \tkzTabLine{,-,d,-,}  
    \tkzTabVar{+/$2$,-D+/$-\infty$/$+\infty$,-/$2$}  
\end{tikzpicture}'''

def code_dothib21():
    return r'''\begin{tikzpicture}[scale=0.8, font=\footnotesize, line join=round, line cap=round, >=stealth]
    \draw[->] (-3,0)--(3,0) node[below left] {$x$};
    \draw[->] (0,-1.5)--(0,4) node[below left] {$y$};
    \draw (0,0) node [below left] {$O$};
    \clip (-2.9,-1.4) rectangle (2.9,3.9);
    \draw[red,thick,samples=200,domain=-2.5:2.5,smooth] plot (\x,{2*(\x)^2-4*(\x)+3});
\end{tikzpicture}'''
def code_dothib22():
    tex=r'''\begin{tikzpicture}[scale=1, font=\footnotesize, line join=round, line cap=round, >=stealth]
    \def \xmin{-4}
    \def \xmax{2}
    \def \ymin{-2.5}
    \def \ymax{3.5}
    \draw[step=1.0cm,color=gray] (\xmin,\ymin) grid (\xmax,\ymax);
    \def \hamso{-1*(\x)^2-2*(\x)+2}
    \draw[->,color=blue] (\xmin,0)--(\xmax,0) node[below left] {$x$};
    \draw[->,color=blue] (0,\ymin)--(0,\ymax) node[below left] {$y$};
    \draw (0,0) node [below left] {$O$};
    \begin{scope}
        \clip (\xmin+0.01,\ymin+0.01) rectangle (\xmax-0.01,\ymax-0.01);
        \draw[red,thick,samples=350,domain=\xmin+0.01:\xmax-0.01,smooth,variable=\x] plot (\x,{\hamso});
    \end{scope}
\end{tikzpicture}'''
    return tex
def code_dothib31():
    return r'''\begin{tikzpicture}[scale=0.7, font=\footnotesize, line join=round, line cap=round, >=stealth]
    \draw[->] (-3,0)--(3,0) node[below left] {$x$};
    \draw[->] (0,-2)--(0,4) node[below left] {$y$};
    \draw (0,0) node [below left] {$O$};
    \clip (-2.9,-1.9) rectangle (2.9,3.9);
    \draw[blue,thick,samples=200,domain=-2.5:2.5,smooth] plot (\x,{(\x)^3-3*(\x)+1});
\end{tikzpicture}'''
def code_dothib32():
    tex=r'''\begin{tikzpicture}[line join=round, line cap=round,>=stealth,thick, scale=0.7]
    \tikzset{label style/.style={font=\footnotesize}}
    \draw[->] (-3.1,0)--(3.1,0) node[below left] {$x$};
    \draw[->] (0,-3.6)--(0,2.1) node[below left] {$y$};
    \draw (0,0) node [above left] {$O$};
    \foreach \x in {-1,1}
    \draw[thin] (\x,1pt)--(\x,-1pt) node [below] {$\x$};
    \foreach \y in {-3,-1}
    \draw[thin] (1pt,\y)--(-1pt,\y) node [right] {$\y$};
    \foreach \y in {1}
    \draw[thin] (1pt,\y)--(-1pt,\y) node [left] {$\y$};
    \draw[dashed] (-1,0) -- (-1,-3) -- (0,-3);
    \draw[dashed] (1,0) -- (1,1) -- (0,1);
    \begin{scope}
    \clip (-3,-3.5) rectangle (3,2);
    \draw[samples=200,domain=-2.5:2.5,smooth,variable=\x] plot (\x,{-1*((\x)^3)+0*((\x)^2)+3*(\x)+-1});
    \end{scope}
\end{tikzpicture}'''
    return tex
def code_dothib41():
    tex=r'''\begin{tikzpicture}[scale=.8, font=\footnotesize, line join=round, line cap=round, >=stealth] 
    \draw[->] (-2,0)--(2,0) node[below]{$x$};
    \draw[->] (0,-1.2)--(0,3) node[left]{$y$};
    \draw[dashed] (-1,0)--(-1,-1)--(1,-1)--(1,0);
    \draw[domain=-1.7:1.7] plot(\x,{(\x)^4-2*(\x)^2});
    \path
    (0,0) node[above right]{$O$}
    (1,0) node[above ]{$1$}
    (-1,0) node[above ]{$-1$}
    (0,-1) node [below right]{$-1$};
\end{tikzpicture}'''
    return tex
def code_dothib42():
    tex=r'''\begin{tikzpicture}[scale=0.8,>=stealth, font=\footnotesize, line join=round, line cap=round]
    \def\xmin{-2} \def\xmax{2.5}
    \def\ymin{-0.8} \def\ymax{5} 
    %\draw[color=gray!50,dashed] (\xmin,\ymin) grid (\xmax,\ymax); 
    \draw[->] (\xmin,0)--(\xmax,0) node [below]{$x$};
    \draw[->] (0,\ymin)--(0,\ymax) node [left]{$y$};
    \node at (0,0) [below left]{$O$};
    \clip (\xmin+0.1,\ymin+0.1) rectangle (\xmax-0.5,\ymax-0.1);
    \draw[smooth,samples=75] plot(\x,{-(\x)^4+2*(\x)^2+3});
    \draw[dashed](-1,0)--(-1,4)--(1,4)--(1,0);
\end{tikzpicture}'''
    return tex
def code_dothinb1():
    return r'''\begin{tikzpicture}[scale=0.6,>=stealth, font=\footnotesize, line join=round, line cap=round]
    \draw[->] (-5,0)--(3,0) node [below]{$x$};
    \draw[->] (0,-3)--(0,6) node [left]{$y$};
    \node at (0,0) [above left]{$O$};
    \clip (-4.9,-2.9) rectangle (2.9,5.9);
    \draw[dashed] (-1,-3)--(-1,6) (-5,2)--(3,2);
    \draw[thick,red,smooth,samples=200,domain=-5:-1.1] plot(\x,{(2*(\x)-1)/((\x)+1)});
    \draw[thick,red,smooth,samples=200,domain=-0.9:3] plot(\x,{(2*(\x)-1)/((\x)+1)});
\end{tikzpicture}'''
def code_dothinb2():
    tex=r'''\begin{tikzpicture}[scale=0.7, font=\footnotesize, line join=round, line cap=round, >=stealth]
    \def\xmin{-2}\def\xmax{4}\def\ymin{-4}\def\ymax{2.5}
    \draw[->] (\xmin-0.2,0)--(\xmax+0.2,0) node[below] {\footnotesize $x$};
    \draw[->] (0,\ymin-0.2)--(0,\ymax+0.2) node[right] {\footnotesize $y$};
    \draw (0,0) node [below left] {\footnotesize $O$};
    \foreach \x in {-1,1,2,3}\draw (\x,0.1)--(\x,-0.1) node [above  left] {\footnotesize $\x$};
    \foreach \y in {-3,-2,-1,1,2}\draw (0.1,\y)--(-0.1,\y) node [below  left] {\footnotesize $\y$};
    \clip (\xmin,\ymin) rectangle (\xmax,\ymax);
    \draw[dashed] (\xmin,-1.0)--(\xmax,-1.0);
    \draw[dashed] (1.0,\ymin)--(1.0,\ymax);
    \draw[smooth,samples=200,domain=\xmin:0.9] plot (\x,{(-1*(\x)+2)/(1*(\x)+-1)});
    \draw[smooth,samples=200,domain=1.1:\xmax] plot (\x,{(-1*(\x)+2)/(1*(\x)+-1)});
\end{tikzpicture}'''
    return tex
def code_hc1():
    return r'''\begin{tikzpicture}[line join=round,line cap=round,font=\footnotesize,scale=1]
    \coordinate[label=left:$A$] (A) at (0,0);
    \coordinate[label=below left:$B$] (B) at (1,-1);
    \coordinate[label=right:$C$] (C) at (4,0);
    \coordinate[label=above left:$S$] (S) at ($(A)+(90:3)$);
    \draw (A)--(B)--(C)--(S)--cycle (S)--(B);
    \draw[dashed] (A)--(C);
    \foreach \diem in {A,B,C,S} \fill (\diem) circle(1.2pt);
\end{tikzpicture}'''

def code_hc4():
    return r'''\begin{tikzpicture}[scale=0.9,line join=round,line cap=round,font=\footnotesize]
    \coordinate[label=left:$A$] (A) at (0,0);
    \coordinate[label=below left:$B$] (B) at (-1.5,-1.2);
    \coordinate[label=below right:$C$] (C) at (2.5,-1.2);
    \coordinate[label=right:$D$] (D) at ($(A)+(C)-(B)$);
    \coordinate (O) at ($(A)!0.5!(C)$);
    \coordinate[label=above:$S$] (S) at ($(O)+(0,3.2)$);
    \draw (S)--(B)--(C)--(D)--(S)--(C);
    \draw[dashed] (B)--(A)--(D) (S)--(A)--(C) (B)--(D) (S)--(O);
    \foreach \p in {A,B,C,D,O,S} \fill (\p) circle(1.2pt);
\end{tikzpicture}'''

def code_hlt1():
    return r'''\begin{tikzpicture}[scale=0.8, font=\footnotesize, line join=round, line cap=round, >=stealth]
    \coordinate[label=left:$A$] (A) at (0,0);
    \coordinate[label=below:$B$] (B) at (1.5,-1);
    \coordinate[label=right:$C$] (C) at (4,0);
    \def\h{3}
    \coordinate[label=left:$A'$] (A') at ($(A)+(0,\h)$);
    \coordinate[label=above:$B'$] (B') at ($(B)+(0,\h)$);
    \coordinate[label=right:$C'$] (C') at ($(C)+(0,\h)$);
    \draw (A)--(B)--(C)--(C')--(B')--(A')--cycle (B)--(B') (A')--(C');
    \draw[dashed] (A)--(C);
    \foreach \p in {A,B,C,A',B',C'} \fill (\p) circle(1.2pt);
\end{tikzpicture}'''

def code_hlt3():
    return r'''\begin{tikzpicture}[line join = round, line cap = round,>=stealth,font=\footnotesize,scale=0.8]
    \coordinate[label=above left:$A$] (A) at (0,0);
    \coordinate[label=below right:$B$] (B) at (3,0);
    \coordinate[label=right:$C$] (C) at (4.2,1.2);
    \coordinate[label=above left:$D$] (D) at ($(A)+(C)-(B)$);
    \def\h{3}
    \coordinate[label=above left:$A'$] (A') at ($(A)+(0,\h)$);
    \coordinate[label=below right:$B'$] (B') at ($(B)+(0,\h)$);
    \coordinate[label=right:$C'$] (C') at ($(C)+(0,\h)$);
    \coordinate[label=above left:$D'$] (D') at ($(D)+(0,\h)$);
    \draw (A)--(B)--(C)--(C')--(D')--(A')--(B')--(C') (B)--(B') (A')--(A);
    \draw[dashed] (A)--(D)--(C) (D)--(D');
    \foreach \p in {A,B,C,D,A',B',C',D'} \fill (\p) circle(1.2pt);
\end{tikzpicture}'''

def code_non():
    return r'''\begin{tikzpicture}[scale=0.9]
    \draw[dashed] (2,0) arc [start angle=0, end angle=180, x radius=2, y radius=0.6];
    \draw (-2,0) arc [start angle=180, end angle=360, x radius=2, y radius=0.6];
    \draw (-2,0)--(0,3.5)--(2,0);
    \draw[dashed] (0,3.5)--(0,0)--(2,0);
    \fill (0,0) circle(1.2pt) node[below]{$O$};
    \fill (0,3.5) circle(1.2pt) node[above]{$S$};
\end{tikzpicture}'''

def code_tru():
    return r'''\begin{tikzpicture}[scale=0.9]
    \draw[dashed] (2,0) arc (0:180:2cm and 0.6cm);
    \draw (2,0) arc (360:180:2cm and 0.6cm);
    \draw (0,3) ellipse (2cm and 0.6cm);
    \draw (-2,0)--(-2,3) (2,0)--(2,3);
    \draw[dashed] (0,3)--(0,0);
    \fill (0,0) circle(1.2pt) node[below]{$O'$};
    \fill (0,3) circle(1.2pt) node[above]{$O$};
\end{tikzpicture}'''

def code_cau():
    return r'''\begin{tikzpicture}[scale=0.9]
    \draw (0,0) circle (2.2);
    \draw[dashed] (2.2,0) arc (0:180:2.2cm and 0.6cm);
    \draw (-2.2,0) arc (180:360:2.2cm and 0.6cm);
    \fill (0,0) circle(1.2pt) node[below left]{$O$};
    \draw[dashed] (0,0)--(2.2,0) node[midway,above]{$R$};
\end{tikzpicture}'''

# ==============================================================================
# ĐIỂM VÀO CHÍNH (MAIN ENTRY POINT)
# ==============================================================================

if __name__ == "__main__":
    app = QtWidgets.QApplication(sys.argv)
    MainWindow = QtWidgets.QMainWindow()
    ui = Ui_MainWindow()
    ui.setupUi(MainWindow)
    MainWindow.show()
    sys.exit(app.exec())