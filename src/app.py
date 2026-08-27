from flask import Flask, render_template, request, redirect, url_for, flash
import sqlite3
import os
from database import init_db, DB_PATH

app = Flask(__name__)
app.secret_key = 'super_secret_key'

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

@app.route('/')
def dashboard():
    conn = get_db_connection()
    # Get all batches with their item details
    query = '''
        SELECT b.batch_number, i.name, i.category, b.current_qty, i.uom, b.exp_date, b.qc_status, i.safety_stock 
        FROM BATCH b
        JOIN ITEM i ON b.item_code = i.item_code
        WHERE b.current_qty > 0
        ORDER BY b.exp_date ASC
    '''
    batches = conn.execute(query).fetchall()
    conn.close()
    return render_template('index.html', batches=batches)

@app.route('/receive', methods=('GET', 'POST'))
def receive():
    conn = get_db_connection()
    if request.method == 'POST':
        item_code = request.form['item_code']
        batch_number = request.form['batch_number']
        mfg_date = request.form['mfg_date']
        exp_date = request.form['exp_date']
        qty = float(request.form['qty'])
        operator_id = 'OP-001'
        
        try:
            # Insert Batch
            conn.execute('''
                INSERT INTO BATCH (batch_number, item_code, mfg_date, exp_date, qc_status, current_qty)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (batch_number, item_code, mfg_date, exp_date, 'Quarantined', qty)) # Initial status is quarantined for QC
            
            # Record Transaction
            conn.execute('''
                INSERT INTO TRANSACTION_HISTORY (batch_number, type, qty, operator_id)
                VALUES (?, ?, ?, ?)
            ''', (batch_number, 'IN', qty, operator_id))
            
            conn.commit()
            flash(f'Batch {batch_number} berhasil diterima! Menunggu QC (Quarantined).', 'success')
            return redirect(url_for('dashboard'))
        except sqlite3.IntegrityError:
            flash(f'Error: Batch {batch_number} sudah ada!', 'danger')
        finally:
            conn.close()
            
    items = conn.execute('SELECT * FROM ITEM').fetchall()
    conn.close()
    return render_template('receive.html', items=items)

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)
