import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'inventory.db')

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create ITEM table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS ITEM (
        item_code TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        safety_stock INTEGER NOT NULL,
        uom TEXT NOT NULL
    )
    ''')
    
    # Create BATCH table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS BATCH (
        batch_number TEXT PRIMARY KEY,
        item_code TEXT NOT NULL,
        mfg_date DATE NOT NULL,
        exp_date DATE NOT NULL,
        qc_status TEXT NOT NULL,
        current_qty REAL NOT NULL,
        FOREIGN KEY (item_code) REFERENCES ITEM (item_code)
    )
    ''')
    
    # Create TRANSACTION table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS TRANSACTION_HISTORY (
        trx_id INTEGER PRIMARY KEY AUTOINCREMENT,
        batch_number TEXT NOT NULL,
        type TEXT NOT NULL,
        qty REAL NOT NULL,
        trx_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        operator_id TEXT NOT NULL,
        FOREIGN KEY (batch_number) REFERENCES BATCH (batch_number)
    )
    ''')
    
    # Seed dummy master data if empty
    cursor.execute("SELECT COUNT(*) FROM ITEM")
    if cursor.fetchone()[0] == 0:
        items = [
            ('R-001', 'Acrylic Resin 50%', 'Resin', 500, 'L'),
            ('P-001', 'Titanium Dioxide (White)', 'Pigment', 200, 'Kg'),
            ('S-001', 'Xylene Solvent', 'Solvent', 1000, 'L')
        ]
        cursor.executemany("INSERT INTO ITEM (item_code, name, category, safety_stock, uom) VALUES (?, ?, ?, ?, ?)", items)
        
        batches = [
            ('B-R001-01', 'R-001', '2026-08-01', '2027-08-01', 'Approved', 450),
            ('B-P001-01', 'P-001', '2026-07-15', '2028-07-15', 'Approved', 150),
            ('B-S001-01', 'S-001', '2026-08-20', '2027-02-20', 'Approved', 800)
        ]
        cursor.executemany("INSERT INTO BATCH (batch_number, item_code, mfg_date, exp_date, qc_status, current_qty) VALUES (?, ?, ?, ?, ?, ?)", batches)
        
    conn.commit()
    conn.close()

if __name__ == '__main__':
    init_db()
    print("Database initialized successfully.")
