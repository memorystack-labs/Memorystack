/**
 * Test Redis connection and basic operations
 */

import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: 'https://primary-walrus-13061.upstash.io',
  token: 'ATMFAAIncDIwODI5NGIxMzVkNzY0NzNiYjY4YzNiNGM5MDJiNmM4Y3AyMTMwNjE',
});

async function testRedis() {
  console.log('🔄 Testing Redis connection...\n');

  try {
    // Test basic set/get
    await redis.set('test:connection', 'success');
    const result = await redis.get('test:connection');
    console.log('✅ Basic set/get:', result);

    // Test storing a call
    const testCall = {
      id: 'test-call-123',
      customerId: '+15551234567',
      customerPhone: '+15551234567',
      direction: 'inbound',
      status: 'in-progress',
      startTime: new Date().toISOString(),
      transcript: [
        { role: 'user', text: 'Hi, I need help with my order', timestamp: new Date().toISOString() },
        { role: 'assistant', text: 'Of course! I\'d be happy to help. Can you provide your order number?', timestamp: new Date().toISOString() },
      ],
    };

    await redis.set('call:active:test-call-123', JSON.stringify(testCall), { ex: 60 });
    await redis.sadd('calls:active:ids', 'test-call-123');
    console.log('✅ Stored test call');

    // Retrieve the call
    const storedCall = await redis.get('call:active:test-call-123');
    console.log('✅ Retrieved call:', storedCall ? 'success' : 'failed');

    // Get active call IDs
    const activeIds = await redis.smembers('calls:active:ids');
    console.log('✅ Active call IDs:', activeIds);

    // Clean up
    await redis.del('test:connection');
    await redis.del('call:active:test-call-123');
    await redis.srem('calls:active:ids', 'test-call-123');
    console.log('✅ Cleaned up test data');

    console.log('\n🎉 Redis is working correctly!');
  } catch (error) {
    console.error('❌ Redis error:', error);
  }
}

testRedis();
