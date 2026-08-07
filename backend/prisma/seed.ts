import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.challanItem.deleteMany();
  await prisma.challan.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.followUpNote.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // Create users (one per role)
  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@erp.com',
      password: passwordHash,
      role: 'ADMIN',
    },
  });

  const sales = await prisma.user.create({
    data: {
      name: 'Sales User',
      email: 'sales@erp.com',
      password: passwordHash,
      role: 'SALES',
    },
  });

  const warehouse = await prisma.user.create({
    data: {
      name: 'Warehouse User',
      email: 'warehouse@erp.com',
      password: passwordHash,
      role: 'WAREHOUSE',
    },
  });

  const accounts = await prisma.user.create({
    data: {
      name: 'Accounts User',
      email: 'accounts@erp.com',
      password: passwordHash,
      role: 'ACCOUNTS',
    },
  });

  console.log('✅ Users created');

  // Create customers
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        name: 'Rajesh Kumar',
        mobile: '9876543210',
        email: 'rajesh@wholesale.com',
        businessName: 'Kumar Wholesale',
        gstNumber: '29ABCDE1234F1Z5',
        customerType: 'WHOLESALE',
        address: '123 Market Street, Mumbai',
        status: 'ACTIVE',
        followUpDate: new Date('2026-08-15'),
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Priya Sharma',
        mobile: '9876543211',
        email: 'priya@retailshop.com',
        businessName: 'Priya Retail Store',
        customerType: 'RETAIL',
        address: '456 Station Road, Delhi',
        status: 'ACTIVE',
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Amit Patel',
        mobile: '9876543212',
        email: 'amit@distributor.com',
        businessName: 'Patel Distribution Co.',
        gstNumber: '24XYZAB5678C2D1',
        customerType: 'DISTRIBUTOR',
        address: '789 Industrial Area, Ahmedabad',
        status: 'ACTIVE',
        followUpDate: new Date('2026-08-20'),
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Sunita Verma',
        mobile: '9876543213',
        email: 'sunita@business.com',
        businessName: 'Verma Enterprises',
        customerType: 'WHOLESALE',
        address: '321 Commercial Complex, Bangalore',
        status: 'LEAD',
        followUpDate: new Date('2026-08-10'),
      },
    }),
    prisma.customer.create({
      data: {
        name: 'Vikram Singh',
        mobile: '9876543214',
        customerType: 'RETAIL',
        address: '654 Main Road, Jaipur',
        status: 'INACTIVE',
      },
    }),
  ]);

  console.log('✅ Customers created');

  // Add follow-up notes
  await prisma.followUpNote.createMany({
    data: [
      { customerId: customers[0].id, createdById: sales.id, note: 'Discussed bulk pricing for next quarter. Interested in 500 unit order.' },
      { customerId: customers[0].id, createdById: sales.id, note: 'Follow-up call scheduled for next week. Needs updated catalog.' },
      { customerId: customers[2].id, createdById: sales.id, note: 'Wants exclusive distribution rights for western region.' },
      { customerId: customers[3].id, createdById: admin.id, note: 'Initial meeting done. Sent product samples.' },
    ],
  });

  console.log('✅ Follow-up notes created');

  // Create products
  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Industrial Bolt M10',
        sku: 'IBT-M10-001',
        category: 'Fasteners',
        unitPrice: 25.50,
        currentStock: 500,
        minStockAlert: 100,
        location: 'Warehouse A - Rack 1',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Hex Nut M10',
        sku: 'HNT-M10-001',
        category: 'Fasteners',
        unitPrice: 12.00,
        currentStock: 800,
        minStockAlert: 200,
        location: 'Warehouse A - Rack 1',
      },
    }),
    prisma.product.create({
      data: {
        name: 'PVC Pipe 2 inch',
        sku: 'PVC-2IN-001',
        category: 'Plumbing',
        unitPrice: 150.00,
        currentStock: 200,
        minStockAlert: 50,
        location: 'Warehouse B - Section 3',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Copper Wire 2.5mm',
        sku: 'CW-25MM-001',
        category: 'Electrical',
        unitPrice: 85.00,
        currentStock: 50,
        minStockAlert: 100,
        location: 'Warehouse A - Rack 5',
      },
    }),
    prisma.product.create({
      data: {
        name: 'LED Bulb 12W',
        sku: 'LED-12W-001',
        category: 'Electrical',
        unitPrice: 120.00,
        currentStock: 300,
        minStockAlert: 50,
        location: 'Warehouse B - Section 1',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Cement Bag 50kg',
        sku: 'CMT-50KG-001',
        category: 'Building Materials',
        unitPrice: 350.00,
        currentStock: 75,
        minStockAlert: 30,
        location: 'Warehouse C - Bay 1',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Steel Rod 12mm',
        sku: 'STL-12MM-001',
        category: 'Building Materials',
        unitPrice: 650.00,
        currentStock: 5,
        minStockAlert: 20,
        location: 'Warehouse C - Bay 2',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Paint Emulsion 20L',
        sku: 'PNT-EML-20L',
        category: 'Paints',
        unitPrice: 2200.00,
        currentStock: 40,
        minStockAlert: 15,
        location: 'Warehouse B - Section 5',
      },
    }),
  ]);

  console.log('✅ Products created');

  // Create stock movements
  await prisma.stockMovement.createMany({
    data: [
      { productId: products[0].id, quantityChanged: 500, movementType: 'IN', reason: 'Initial stock', createdById: warehouse.id },
      { productId: products[1].id, quantityChanged: 800, movementType: 'IN', reason: 'Initial stock', createdById: warehouse.id },
      { productId: products[2].id, quantityChanged: 200, movementType: 'IN', reason: 'Initial stock', createdById: warehouse.id },
      { productId: products[3].id, quantityChanged: 150, movementType: 'IN', reason: 'Purchase order PO-001', createdById: warehouse.id },
      { productId: products[3].id, quantityChanged: 100, movementType: 'OUT', reason: 'Sales order SO-001', createdById: warehouse.id },
    ],
  });

  console.log('✅ Stock movements created');

  // Create a sample challan
  await prisma.challan.create({
    data: {
      challanNumber: 'CH-20260807-0001',
      customerId: customers[0].id,
      totalQuantity: 60,
      status: 'DRAFT',
      createdById: sales.id,
      items: {
        create: [
          {
            productId: products[0].id,
            quantity: 50,
            snapshotName: products[0].name,
            snapshotSku: products[0].sku,
            snapshotPrice: products[0].unitPrice,
          },
          {
            productId: products[1].id,
            quantity: 10,
            snapshotName: products[1].name,
            snapshotSku: products[1].sku,
            snapshotPrice: products[1].unitPrice,
          },
        ],
      },
    },
  });

  console.log('✅ Sample challan created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Test Credentials:');
  console.log('  Admin:     admin@erp.com / password123');
  console.log('  Sales:     sales@erp.com / password123');
  console.log('  Warehouse: warehouse@erp.com / password123');
  console.log('  Accounts:  accounts@erp.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
