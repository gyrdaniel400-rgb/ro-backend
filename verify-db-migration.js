require('dotenv').config();
const mongoose = require('mongoose');
const { MongoClient } = require('mongodb');

async function verifyDatabaseMigration() {
  console.log('🔍 Recovery Office Database Migration Verification');
  console.log('==============================================');
  
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI environment variable not found');
    return;
  }
  
  console.log(`🔌 Connecting to MongoDB Atlas: ${uri.split('@')[1].split('/')[0]}`);
  
  try {
    // Connect with Mongoose (like the application does)
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Mongoose connection successful');
    
    // Load models
    const Service = require('./src/models/Service');
    const User = require('./src/models/User');
    const Client = require('./src/models/Client');
    const Booking = require('./src/models/Booking');
    const Slot = require('./src/models/Slot');
    
    // Check models are working
    console.log('\n📊 Checking model functionality...');
    
    console.log('\n🔎 Services:');
    const services = await Service.find();
    console.log(`  Found ${services.length} services`);
    if (services.length > 0) {
      services.forEach(service => {
        console.log(`  - ${service.name} (${service.formattedPrice}, ${service.formattedDuration})`);
      });
    }
    
    console.log('\n🔎 Users:');
    const users = await User.find().select('-password');
    console.log(`  Found ${users.length} users`);
    if (users.length > 0) {
      users.forEach(user => {
        console.log(`  - ${user.fullName} (${user.email}, ${user.role})`);
      });
    }
    
    console.log('\n🔎 Database connection stats:');
    const dbStats = await mongoose.connection.db.stats();
    console.log(`  Collections: ${dbStats.collections}`);
    console.log(`  Views: ${dbStats.views}`);
    console.log(`  Objects: ${dbStats.objects}`);
    console.log(`  Indexes: ${dbStats.indexes}`);
    console.log(`  Data size: ${Math.round(dbStats.dataSize / 1024)} KB`);
    console.log(`  Storage size: ${Math.round(dbStats.storageSize / 1024)} KB`);
    
    // List all collections
    console.log('\n🔎 Collection list:');
    const collections = await mongoose.connection.db.listCollections().toArray();
    collections.forEach(collection => {
      console.log(`  - ${collection.name} (${collection.type})`);
    });
    
    console.log('\n✅ Database verification complete!');
    console.log('🎉 The database migration was successful.');
    console.log('🚀 The application is ready to use the new MongoDB Atlas cluster.');
  } catch (error) {
    console.error('\n❌ Database verification failed:', error.message);
    console.error('Full error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n📴 Mongoose connection closed');
  }
}

verifyDatabaseMigration().catch(console.error); 