require('dotenv').config();
const { MongoClient } = require('mongodb');

async function checkDatabaseStatus() {
  console.log('🔍 Recovery Office Database Status Check');
  console.log('======================================');
  
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI environment variable not found');
    return;
  }
  
  console.log(`🔌 Attempting to connect to: ${uri.split('@')[1].split('/')[0]}`);
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('✅ Successfully connected to MongoDB Atlas');
    
    const dbName = process.env.DATABASE_NAME || 'recovery-office';
    const db = client.db(dbName);
    console.log(`📊 Using database: ${dbName}`);
    
    // Check all collections
    const collections = await db.listCollections().toArray();
    console.log(`\n📋 Database Collections (${collections.length}):`);
    
    for (const collection of collections) {
      const collName = collection.name;
      const count = await db.collection(collName).countDocuments();
      console.log(`  📁 ${collName}: ${count} documents`);
      
      // Show sample documents for key collections
      if (['services', 'clients', 'bookings'].includes(collName) && count > 0) {
        const sample = await db.collection(collName).findOne();
        console.log(`     Sample ID: ${sample._id}`);
        if (sample.name) console.log(`     Sample Name: ${sample.name}`);
      }
    }
    
    // Test with a ping command
    await db.command({ ping: 1 });
    console.log('\n✅ Ping command successful - database is responsive');
    
    console.log('\n✅ Database status check complete');
    
  } catch (error) {
    console.error('❌ Status check failed:', error.message);
    console.error('Full error:', error);
  } finally {
    await client.close();
  }
}

checkDatabaseStatus();
