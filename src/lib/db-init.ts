// Database initialization and connectivity test for the full application
import dbConnect from '@/lib/mongodb';
import { Item } from '@/models/Item';
import { AuditLog } from '@/models/AuditLog';

export async function initializeDatabase() {
  try {
    console.log('🔄 Initializing database connection...');
    
    // Connect to database
    await dbConnect();
    console.log('✅ Database connected successfully');

    // Test Item model operations
    console.log('🔍 Testing Item model...');
    const itemCount = await Item.countDocuments();
    console.log(`📦 Found ${itemCount} items in database`);

    // Test AuditLog model operations
    console.log('🔍 Testing AuditLog model...');
    const auditCount = await AuditLog.countDocuments();
    console.log(`📋 Found ${auditCount} audit logs in database`);

    // Get sample data
    const sampleItems = await Item.find().limit(5).lean();
    console.log('📄 Sample items:', sampleItems.map(item => ({ 
      id: item._id, 
      name: item.name, 
      category: item.category,
      quantity: item.quantity 
    })));

    // Test database indexes
    console.log('🔍 Checking database indexes...');
    const itemIndexes = await Item.collection.getIndexes();
    console.log('📊 Item model indexes:', Object.keys(itemIndexes));

    const auditIndexes = await AuditLog.collection.getIndexes();
    console.log('📊 AuditLog model indexes:', Object.keys(auditIndexes));

    return {
      success: true,
      stats: {
        itemCount,
        auditCount,
        sampleItems: sampleItems.length,
        indexes: {
          items: Object.keys(itemIndexes).length,
          audits: Object.keys(auditIndexes).length
        }
      }
    };

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// API health check function
export async function healthCheck() {
  try {
    await dbConnect();
    
    // Test basic operations
    const [itemCount, auditCount] = await Promise.all([
      Item.countDocuments(),
      AuditLog.countDocuments()
    ]);

    return {
      status: 'healthy',
      database: 'connected',
      models: {
        items: itemCount,
        audits: auditCount
      },
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    };
  }
}