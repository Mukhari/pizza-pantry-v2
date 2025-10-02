// Full application database connectivity test
const http = require('http');

async function testApiEndpoints() {
  console.log('🔍 Testing full application database connectivity...\n');

  const baseUrl = 'http://localhost:3002';
  const endpoints = [
    { path: '/api/health', method: 'GET', description: 'Database health check' },
    { path: '/api/items', method: 'GET', description: 'Get all inventory items' },
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`📡 Testing ${endpoint.description}...`);
      console.log(`   ${endpoint.method} ${baseUrl}${endpoint.path}`);
      
      const response = await fetch(`${baseUrl}${endpoint.path}`);
      const data = await response.json();
      
      if (response.ok) {
        console.log(`✅ ${endpoint.description} - SUCCESS`);
        if (endpoint.path === '/api/health') {
          console.log(`   Status: ${data.status}`);
          console.log(`   Database: ${data.database}`);
          if (data.models) {
            console.log(`   Items: ${data.models.items}, Audits: ${data.models.audits}`);
          }
        } else if (endpoint.path === '/api/items') {
          console.log(`   Found ${data.items ? data.items.length : 0} items`);
          console.log(`   Total records: ${data.pagination ? data.pagination.total : 'unknown'}`);
        }
      } else {
        console.log(`❌ ${endpoint.description} - FAILED`);
        console.log(`   Status: ${response.status}`);
        console.log(`   Error: ${data.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.log(`❌ ${endpoint.description} - CONNECTION FAILED`);
      console.log(`   Error: ${error.message}`);
    }
    console.log('');
  }

  // Test database operations by creating a test item
  console.log('🔧 Testing database write operations...');
  try {
    const testItem = {
      name: 'Test Item - DB Connectivity',
      category: 'Test',
      unit: 'pieces',
      quantity: 10,
      reorderThreshold: 5,
      costPrice: 1.50
    };

    const response = await fetch(`${baseUrl}/api/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testItem)
    });

    if (response.ok) {
      const createdItem = await response.json();
      console.log('✅ Database write operation - SUCCESS');
      console.log(`   Created item: ${createdItem.name} (ID: ${createdItem._id})`);
      
      // Clean up - delete the test item
      const deleteResponse = await fetch(`${baseUrl}/api/items/${createdItem._id}`, {
        method: 'DELETE'
      });
      
      if (deleteResponse.ok) {
        console.log('✅ Database delete operation - SUCCESS');
        console.log('   Test item cleaned up');
      }
    } else {
      const error = await response.json();
      console.log('❌ Database write operation - FAILED');
      console.log(`   Error: ${error.error || 'Unknown error'}`);
    }
  } catch (error) {
    console.log('❌ Database write operation - CONNECTION FAILED');
    console.log(`   Error: ${error.message}`);
  }

  console.log('\n🎉 Full application database connectivity test completed!');
}

// Wait a moment for server to be ready, then run tests
setTimeout(testApiEndpoints, 2000);