# Business Requirements Document (BRD)
**Project Name:** Raw Material & Batch Inventory System  
**Version:** 1.0  
**Date:** [Tanggal]

## 1. Executive Summary
Sistem manajemen inventaris saat ini masih dilakukan menggunakan spreadsheet, yang sering mengakibatkan kesalahan pencatatan batch bahan baku dan keterlambatan dalam mengetahui stok minimum. Proyek ini bertujuan untuk membangun sistem informasi terintegrasi untuk melacak bahan baku dari penerimaan barang (Goods Receipt) hingga penggunaan di area produksi.

## 2. Business Objectives
- Menurunkan angka bahan baku kedaluwarsa sebesar 30% dalam 6 bulan pertama dengan menerapkan sistem peringatan (alert) FEFO.
- Meningkatkan akurasi data stok secara real-time untuk mencegah berhentinya produksi karena kekurangan bahan (stockout).
- Memastikan keterlacakan (traceability) setiap batch produk akhir ke batch bahan baku untuk keperluan audit.

## 3. Scope
**In-Scope:**
- Modul Penerimaan Barang (PO Receipt, Batch Numbering).
- Modul Penyimpanan (Warehouse Bin/Rack location).
- Modul Pengeluaran (Issue to Production).
- Notifikasi dan Pelaporan Stok Minimum & Kedaluwarsa.

**Out-of-Scope:**
- Modul Pembelian (Purchasing/Procurement) dan Akuntansi (Finance).

## 4. Functional Requirements
| ID    | Requirement | Priority |
|-------|-------------|----------|
| FR-01 | Sistem harus memungkinkan user menginput nomor batch, tanggal produksi, dan tanggal kedaluwarsa saat penerimaan barang. | High |
| FR-02 | Sistem harus mengunci pengeluaran bahan baku jika status batch sedang dalam "Hold" (karantina QC). | High |
| FR-03 | Sistem harus secara otomatis menyarankan batch mana yang harus diambil dari gudang berdasarkan prinsip First Expired First Out (FEFO). | High |
| FR-04 | Sistem harus mengirim email/notifikasi ke Warehouse Manager ketika sebuah item mencapai Reorder Point (Safety Stock). | Medium |

## 5. Non-Functional Requirements
- **NFR-01 (Performance):** Waktu muat (load time) dashboard inventaris tidak boleh lebih dari 3 detik.
- **NFR-02 (Availability):** Sistem harus tersedia 99.9% mengingat pabrik beroperasi 24 jam.
- **NFR-03 (Security):** Akses pengeluaran (Issue) bahan baku memerlukan autentikasi role "Warehouse Operator".
