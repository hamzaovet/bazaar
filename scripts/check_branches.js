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
  const res = await client.query('SELECT id, name, code, address, phone, "isActive" FROM "Branch"');
  console.log("Branches in DB:");
  console.table(res.rows);
  await client.end();
}

run().catch(console.error);
