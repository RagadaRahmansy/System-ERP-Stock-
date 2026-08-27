import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding 1000 data points for ERP Portfolio...');

  // 0. Create Auth Users
  await prisma.user.deleteMany();
  await prisma.user.createMany({
    data: [
      { username: 'manager', password: 'yesDontknow5491', role: 'Manager', fullName: 'Budi Santoso (Plant Manager)' },
      { username: 'qc', password: 'yesDontknow5491', role: 'QC', fullName: 'Siti Aminah (QC Inspector)' },
      { username: 'operator', password: 'yesDontknow5491', role: 'Operator', fullName: 'Agus Subandi (Warehouse Op)' }
    ]
  });
  console.log('Inserted default users (manager, qc, operator)');

  // 1. Create Base Items
  const items = [
    { code: 'R-001', name: 'Acrylic Resin 50%', category: 'Resin', uom: 'Kg', safetyStock: 500, price: 45000 },
    { code: 'P-001', name: 'Titanium Dioxide', category: 'Pigment', uom: 'Kg', safetyStock: 200, price: 75000 },
    { code: 'S-001', name: 'Xylene Solvent', category: 'Solvent', uom: 'L', safetyStock: 1000, price: 15000 },
    { code: 'A-001', name: 'Anti-settling Agent', category: 'Additive', uom: 'Kg', safetyStock: 50, price: 120000 },
  ];

  for (const item of items) {
    await prisma.item.upsert({
      where: { itemCode: item.code },
      update: { price: item.price },
      create: {
        itemCode: item.code,
        name: item.name,
        category: item.category,
        uom: item.uom,
        safetyStock: item.safetyStock,
        price: item.price
      }
    });
  }

  // 2. Clear existing batches to avoid duplicates
  await prisma.transaction.deleteMany();
  await prisma.batch.deleteMany();

  // 3. Generate 1000 batches
  const batches = [];
  const qcStatuses = ['Approved', 'Quarantined', 'Rejected'];
  
  const today = new Date();
  
  for (let i = 1; i <= 1000; i++) {
    const item = items[Math.floor(Math.random() * items.length)];
    const status = qcStatuses[Math.floor(Math.random() * qcStatuses.length)];
    
    const mfgDate = new Date(today);
    mfgDate.setDate(today.getDate() - Math.floor(Math.random() * 60)); // Up to 60 days ago
    
    const expDate = new Date(today);
    const isNearExpiry = Math.random() < 0.02; // 2% chance to be near expiry
    
    if (isNearExpiry) {
      // Near expiry or just expired (-10 to +30 days)
      expDate.setDate(today.getDate() + Math.floor(Math.random() * 40) - 10);
    } else {
      // Safe, expires far away (3 months to 3 years)
      expDate.setDate(today.getDate() + 90 + Math.floor(Math.random() * 1000));
    }

    batches.push({
      batchNumber: `B-${item.code.split('-')[1]}-${10000 + i}`,
      itemCode: item.code,
      mfgDate: mfgDate,
      expDate: expDate,
      currentQty: Math.floor(Math.random() * 500) + 50,
      qcStatus: status
    });
  }

  console.log('Inserting batches...');
  await prisma.batch.createMany({
    data: batches
  });
  
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
