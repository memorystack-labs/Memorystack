/**
 * Test script to verify MemoryStack SDK integration
 * Run with: npx tsx test-memory.ts
 */

import { MemoryStackClient } from '@memorystack/sdk';
import { readFileSync } from 'fs';

// Manually load .env.local
function loadEnv() {
  try {
    const envContent = readFileSync('.env.local', 'utf-8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=');
        if (key && value) {
          process.env[key] = value;
        }
      }
    }
  } catch (e) {
    console.error('Could not load .env.local');
  }
}

loadEnv();

const apiKey = process.env.MEMORYSTACK_API_KEY;

if (!apiKey) {
  console.error('❌ MEMORYSTACK_API_KEY not found in .env.local');
  process.exit(1);
}

console.log('🔑 API Key:', apiKey.substring(0, 20) + '...');

async function testMemorySDK() {
  const client = new MemoryStackClient({
    apiKey,
    enableLogging: true,
  });

  const testCustomerId = 'test_customer_' + Date.now();
  
  console.log('\n📝 Test 1: Store a memory');
  console.log('   Customer ID:', testCustomerId);
  
  try {
    const result = await client.add(
      'Test call summary: Customer called about billing issue. Resolved by applying 10% discount.',
      {
        userId: testCustomerId,
        metadata: {
          source: 'voice_support_test',
          call_id: 'test_call_123',
          timestamp: new Date().toISOString(),
        },
      }
    );
    
    console.log('✅ Memory stored successfully!');
    console.log('   Result:', JSON.stringify(result, null, 2));
    
    // Test 2: Search for the memory
    console.log('\n🔍 Test 2: Search for the memory');
    
    const searchResults = await client.search('billing issue discount', {
      userId: testCustomerId,
      limit: 5,
    });
    
    console.log('✅ Search completed!');
    console.log('   Found:', searchResults.count, 'memories');
    console.log('   Results:', JSON.stringify(searchResults.results?.slice(0, 2), null, 2));
    
    console.log('\n🎉 All tests passed! SDK is working correctly.');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error);
    if (error instanceof Error) {
      console.error('   Message:', error.message);
      console.error('   Stack:', error.stack);
    }
    process.exit(1);
  }
}

testMemorySDK();
