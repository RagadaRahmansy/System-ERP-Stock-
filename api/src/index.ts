import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import yaml from 'yaml';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

// Security Middleware
app.use(helmet());
app.use(cors({
    origin: 'http://localhost:5173', // Restrict to frontend origin
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

import { rateLimit } from 'express-rate-limit';

// Anti Brute-Force Rate Limiter for Login
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 login requests per `window` (here, per 15 minutes)
    message: { error: 'Terlalu banyak percobaan login (Brute-force terdeteksi). Silakan coba lagi setelah 15 menit.' },
    standardHeaders: true, 
    legacyHeaders: false,
});

// Auth Endpoint with Brute-Force Protection
app.post('/api/auth/login', loginLimiter, async (req: Request, res: Response): Promise<void> => {
    const { username, password } = req.body;
    
    try {
        const user = await prisma.user.findUnique({
            where: { username }
        });

        if (!user || user.password !== password) {
            res.status(401).json({ error: 'Invalid username or password' });
            return;
        }

        // In a real app, you would sign a JWT here. 
        // For portfolio/prototype, returning the user object is enough.
        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                fullName: user.fullName
            }
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Update User Profile Endpoint
app.put('/api/auth/profile', async (req: Request, res: Response): Promise<void> => {
    const { username, fullName, newPassword } = req.body;
    
    try {
        const updateData: any = {};
        if (fullName) updateData.fullName = fullName;
        if (newPassword) updateData.password = newPassword;

        const updatedUser = await prisma.user.update({
            where: { username },
            data: updateData
        });

        res.json({
            message: 'Profile updated successfully',
            user: {
                id: updatedUser.id,
                username: updatedUser.username,
                role: updatedUser.role,
                fullName: updatedUser.fullName
            }
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Load Swagger
const file  = fs.readFileSync(path.join(__dirname, 'swagger.yaml'), 'utf8');
const swaggerDocument = yaml.parse(file);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes
app.get('/api/inventory', async (req: Request, res: Response) => {
    try {
        const batches = await prisma.batch.findMany({
            where: {
                currentQty: { gt: 0 }
            },
            include: {
                item: true
            },
            orderBy: {
                expDate: 'asc' // FEFO implementation
            }
        });

        const result = batches.map((b: any) => ({
            batchNumber: b.batchNumber,
            name: b.item.name,
            category: b.item.category,
            currentQty: b.currentQty,
            uom: b.item.uom,
            price: b.item.price, // Include real price
            expDate: b.expDate,
            qcStatus: b.qcStatus,
            safetyStockAlert: b.currentQty <= b.item.safetyStock
        }));

        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.post('/api/inventory/receive', async (req: Request, res: Response): Promise<void> => {
    const { itemCode, batchNumber, mfgDate, expDate, qty, operatorId } = req.body;

    try {
        // Validate if item exists
        const item = await prisma.item.findUnique({ where: { itemCode } });
        if (!item) {
            res.status(400).json({ error: 'Item not found' });
            return;
        }

        // Use Prisma transaction to ensure data integrity
        await prisma.$transaction(async (tx: any) => {
            // 1. Create Batch (Initially Quarantined for QC)
            await tx.batch.create({
                data: {
                    batchNumber,
                    itemCode,
                    mfgDate: new Date(mfgDate),
                    expDate: new Date(expDate),
                    qcStatus: 'Quarantined',
                    currentQty: qty
                }
            });

            // 2. Record Transaction History
            await tx.transaction.create({
                data: {
                    batchNumber,
                    type: 'IN',
                    qty: qty,
                    operatorId
                }
            });
        });

        res.status(201).json({ message: 'Batch successfully received and quarantined for QC.' });
    } catch (error: any) {
        if (error.code === 'P2002') {
            res.status(400).json({ error: 'Batch number already exists.' });
            return;
        }
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/inventory/issue', async (req: Request, res: Response): Promise<void> => {
    const { batchNumber, qty, operatorId } = req.body;

    try {
        const batch = await prisma.batch.findUnique({ where: { batchNumber } });
        if (!batch) {
            res.status(404).json({ error: 'Batch not found.' });
            return;
        }

        // Business Rule: Cannot issue unapproved stock
        if (batch.qcStatus !== 'Approved') {
            res.status(400).json({ error: `Cannot issue stock. QC Status is ${batch.qcStatus}.` });
            return;
        }

        if (batch.currentQty < qty) {
            res.status(400).json({ error: 'Insufficient quantity in batch.' });
            return;
        }

        await prisma.$transaction(async (tx: any) => {
            await tx.batch.update({
                where: { batchNumber },
                data: { currentQty: batch.currentQty - qty }
            });

            await tx.transaction.create({
                data: {
                    batchNumber,
                    type: 'OUT',
                    qty: qty,
                    operatorId
                }
            });
        });

        res.json({ message: 'Stock issued to production successfully.' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/qc/approve', async (req: Request, res: Response): Promise<void> => {
    const { batchNumber, status } = req.body; // status: 'Approved' | 'Rejected'

    try {
        const batch = await prisma.batch.findUnique({ where: { batchNumber } });
        if (!batch) {
            res.status(404).json({ error: 'Batch not found.' });
            return;
        }

        await prisma.batch.update({
            where: { batchNumber },
            data: { qcStatus: status }
        });

        res.json({ message: `Batch ${batchNumber} marked as ${status}.` });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// GET all Master Items
app.get('/api/inventory/items', async (req: Request, res: Response) => {
    try {
        const items = await prisma.item.findMany({
            orderBy: { name: 'asc' }
        });
        res.json(items);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// POST new Master Item (Jenis Produk)
app.post('/api/inventory/item', async (req: Request, res: Response): Promise<void> => {
    const { itemCode, name, category, uom, safetyStock, price } = req.body;

    try {
        const newItem = await prisma.item.create({
            data: {
                itemCode,
                name,
                category,
                uom,
                safetyStock: Number(safetyStock) || 0,
                price: Number(price) || 0
            }
        });
        res.status(201).json({ message: 'Product created successfully', data: newItem });
    } catch (error: any) {
        if (error.code === 'P2002') {
            res.status(400).json({ error: 'Item Code already exists.' });
            return;
        }
        res.status(500).json({ error: error.message });
    }
});

// PUT update Master Item
app.put('/api/inventory/item/:itemCode', async (req: Request, res: Response): Promise<void> => {
    const { itemCode } = req.params;
    const { name, category, uom, safetyStock, price } = req.body;

    try {
        const updatedItem = await prisma.item.update({
            where: { itemCode },
            data: {
                name,
                category,
                uom,
                safetyStock: Number(safetyStock) || 0,
                price: Number(price) || 0
            }
        });
        res.json({ message: 'Product updated successfully', data: updatedItem });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// GET Transaction History (For Reports)
app.get('/api/inventory/transactions', async (req: Request, res: Response) => {
    try {
        const transactions = await prisma.transaction.findMany({
            orderBy: { trxDate: 'desc' },
            take: 100, // Limit to 100 recent transactions
            include: {
                batch: {
                    include: { item: true }
                }
            }
        });
        
        const result = transactions.map(t => ({
            id: t.trxId,
            date: t.trxDate,
            type: t.type,
            qty: t.qty,
            operator: t.operatorId,
            batchNumber: t.batchNumber,
            itemName: t.batch?.item?.name || 'Unknown'
        }));
        
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Root Redirect
app.get('/', (req, res) => {
    res.redirect('/api-docs');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log(`Swagger Docs available at http://localhost:${PORT}/api-docs`);
});
