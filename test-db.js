// Database connection test script
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

async function testDatabaseConnection() {
  console.log('🔍 Testing database connection...');
  console.log('MongoDB URI:', MONGODB_URI ? 'Found' : 'Missing');
  
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI not found in environment variables');
    return;
  }

  try {
    console.log('📡 Attempting to connect to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Database connection successful!');
    
    // Test database operations
    console.log('🔍 Testing database operations...');
    const db = mongoose.connection.db;
    
    // List collections
    const collections = await db.listCollections().toArray();
    console.log('📋 Available collections:', collections.map(c => c.name));
    
    // Test basic query
    const stats = await db.stats();
    console.log('📊 Database stats:', {
      name: stats.db,
      collections: stats.collections,
      dataSize: stats.dataSize,
      indexSize: stats.indexSize
    });
    
    console.log('✅ Database test completed successfully!');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('💡 Suggestion: Make sure MongoDB is running locally or check your connection string');
    }
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Database connection closed');
  }
}

testDatabaseConnection();