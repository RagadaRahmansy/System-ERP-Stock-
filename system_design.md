# System Design & Diagrams

Dokumen ini berisi perancangan sistem secara visual untuk **Raw Material & Batch Inventory System**.

## 1. Entity Relationship Diagram (ERD)
Diagram ini menjelaskan struktur data untuk mengelola inventaris, bahan baku, batch, dan lokasi gudang.

```mermaid
erDiagram
    ITEM {
        string item_code PK
        string name
        string category "Resin, Pigment, Solvent, dll"
        int safety_stock
        string uom "Unit of Measurement (L, Kg)"
    }
    
    BATCH {
        string batch_number PK
        string item_code FK
        date mfg_date
        date exp_date
        string qc_status "Approved, Quarantined, Rejected"
        float current_qty
    }
    
    BIN_LOCATION {
        string bin_code PK
        string warehouse_name
        string aisle
        string rack
    }
    
    TRANSACTION {
        string trx_id PK
        string batch_number FK
        string type "IN, OUT, ADJUST"
        float qty
        date trx_date
        string operator_id
    }

    ITEM ||--o{ BATCH : "has"
    BATCH }|--|| BIN_LOCATION : "stored in"
    BATCH ||--o{ TRANSACTION : "recorded in"
```

## 2. Process Flow (Activity Diagram) - Penerimaan Barang
Menggambarkan alur kerja saat barang tiba dari pemasok hingga masuk ke gudang.

```mermaid
stateDiagram-v2
    [*] --> BarangTiba
    BarangTiba --> PengecekanDokumen: Receiver
    PengecekanDokumen --> InspeksiFisik
    InspeksiFisik --> Ditolak: Tidak Sesuai PO
    InspeksiFisik --> Diterima: Sesuai PO
    
    Diterima --> CetakLabelBatch
    CetakLabelBatch --> PutawayKeRak
    PutawayKeRak --> UpdateSistemInventory
    UpdateSistemInventory --> [*]
    
    Ditolak --> ReturnToSupplier
    ReturnToSupplier --> [*]
```

## 3. Use Case Diagram (UML)
Menggambarkan interaksi antara aktor (pengguna) dengan sistem inventaris.

```mermaid
usecaseDiagram
    actor "Warehouse Operator" as WO
    actor "QC Inspector" as QC
    actor "Production Staff" as PS
    
    package "PaintERP System" {
        usecase "Terima Bahan Baku" as UC1
        usecase "Buat Master Produk" as UC2
        usecase "Inspeksi Kualitas (QC)" as UC3
        usecase "Keluarkan Bahan Baku (Issue)" as UC4
        usecase "Lihat Laporan Mutasi" as UC5
    }
    
    WO --> UC1
    WO --> UC2
    QC --> UC3
    PS --> UC4
    WO --> UC5
    PS --> UC5
```
*(Catatan: Mermaid saat ini belum mendukung Use Case diagram secara native, representasi di atas adalah konseptual)*

Mari kita gunakan representasi graf untuk Use Case agar dirender dengan baik oleh Mermaid:

```mermaid
flowchart LR
    WO([Warehouse Operator])
    QC([QC Inspector])
    PS([Production Staff])
    
    subgraph PaintERP[PaintERP System]
        UC1(Terima Bahan Baku)
        UC2(Buat Master Produk)
        UC3(Inspeksi Kualitas)
        UC4(Issue to Production)
        UC5(Lihat Laporan Mutasi)
    end
    
    WO --> UC1
    WO --> UC2
    WO --> UC5
    QC --> UC3
    PS --> UC4
    PS --> UC5
```


## 4. Sequence Diagram (UML) - Pengeluaran Bahan Baku (Issue to Production)
Diagram ini menjelaskan interaksi sistem secara sekuensial (berurutan) ketika staf produksi meminta bahan baku, mencakup validasi FEFO (First Expired First Out) dan validasi QC (Quality Control).

```mermaid
sequenceDiagram
    actor Prod as Production Staff
    participant Web as Frontend (React)
    participant API as Backend (Express)
    participant DB as Database (SQLite/Prisma)

    Prod->>Web: Memilih Batch & Input Jumlah (Qty)
    Web->>API: POST /api/inventory/issue {batchNumber, qty}
    
    activate API
    API->>DB: SELECT * FROM Batch WHERE batchNumber = ?
    activate DB
    DB-->>API: Data Batch (qcStatus, currentQty)
    deactivate DB
    
    alt Jika qcStatus == 'Quarantined' atau 'Rejected'
        API-->>Web: 400 Error (Gagal: Belum Lolos QC)
        Web-->>Prod: Tampilkan Notifikasi Error Merah
    else Jika currentQty < requested qty
        API-->>Web: 400 Error (Stok Tidak Mencukupi)
        Web-->>Prod: Tampilkan Notifikasi Error
    else Validasi Berhasil
        API->>DB: UPDATE Batch SET currentQty = currentQty - qty
        API->>DB: INSERT INTO Transaction (type='OUT', qty, ...)
        DB-->>API: Commit Berhasil
        API-->>Web: 200 OK (Berhasil dikeluarkan)
        Web-->>Prod: Tampilkan Sukses (Layar Dashboard/Reports)
    end
    deactivate API
```
