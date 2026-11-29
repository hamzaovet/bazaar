const { Client } = require('pg');

const client = new Client({
  host: '3.74.186.95',
  port: 5432,
  user: 'neondb_owner',
  password: 'npg_qM3DvELFcx2s',
  database: 'neondb',
  ssl: {
    rejectUnauthorized: false,
    servername: 'ep-spring-sun-bad8irla.c-8.eu-central-1.aws.neon.tech',
  },
  connectionTimeoutMillis: 20000,
});

async function run() {
  await client.connect();
  console.log("Connected to Neon DB. Seeding Price Radar Alerts...");

  const alerts = [
    {
      id: 'alert_radar_8803',
      type: 'DISCREPANCY',
      title: '🚨 رادار فحص الأسعار: الصنف JKT-8803 نزل بـ 3 أسعار في نفس الفاتورة!',
      message: 'تم رصد الصنف JKT-8803 في فاتورة رقم 0103 مسجل بسعر 2,450 ج في سطر 1، ثم 2,600 ج في سطر 4 وسطر 8. نتج عن ذلك زيادة غير مبررة بقيمة 2,400 ج.م على 16 قطعة يجب استردادها أو خصمها من حساب المورد!',
      data: JSON.stringify({ code: 'JKT-8803', invoice: '0103', excessAmount: 2400, diffPerPiece: 150 })
    },
    {
      id: 'alert_radar_26991',
      type: 'DISCREPANCY',
      title: '🚨 رادار فحص الأسعار: زيادة 100 ج في سعر الجاكت JKT-26991 في التكرار',
      message: 'تم توريد الصنف JKT-26991 في فاتورة 0410 بسعر 6,200 ج (4 قطع)، ثم تم رفعه في فاتورة 0170 إلى 6,300 ج (2 قطعة) بزيادة 100 ج/قطعة بدون إخطار بمبرر الزيادة.',
      data: JSON.stringify({ code: 'JKT-26991', oldPrice: 6200, newPrice: 6300, diff: 100 })
    },
    {
      id: 'alert_radar_8807',
      type: 'DISCREPANCY',
      title: '🚨 رادار فحص الأسعار: تذبذب سعر الصنف JKT-8807 بين الفواتير',
      message: 'الصنف JKT-8807 نزل في فاتورة 0410 بـ 5,400 ج، ثم في فاتورة 0103 بـ 5,300 ج، ثم عاد في فاتورة 0131 إلى 5,400 ج.',
      data: JSON.stringify({ code: 'JKT-8807', prices: [5400, 5300, 5400] })
    },
    {
      id: 'alert_radar_6916',
      type: 'DISCREPANCY',
      title: '🚨 رادار فحص الأسعار: فرق 100 ج في الصنف JKT-6916 مع الفاتورة 1259',
      message: 'الصنف JKT-6916 تم محاسبته في فاتورة 0103 بسعر 4,400 ج، بينما في الفاتورة المعتمدة 1259 نزل بسعر 4,300 ج بفارق 100 ج للقطعة.',
      data: JSON.stringify({ code: 'JKT-6916', invoiceA: 4400, invoiceB: 4300, diff: 100 })
    }
  ];

  for (const a of alerts) {
    await client.query(`
      INSERT INTO "OwnerAlert" (id, type, title, message, data, "isRead", "createdAt")
      VALUES ($1, $2, $3, $4, $5, false, NOW())
      ON CONFLICT (id) DO UPDATE
      SET title = EXCLUDED.title, message = EXCLUDED.message, data = EXCLUDED.data
    `, [a.id, a.type, a.title, a.message, a.data]);
    console.log(`✓ Inserted/Updated alert: ${a.id}`);
  }

  console.log("All alerts seeded successfully!");
  await client.end();
}

run().catch((err) => {
  console.error(err);
  client.end();
});
