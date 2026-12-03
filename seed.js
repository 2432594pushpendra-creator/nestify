/**
 * Nestify - MongoDB Seeding Script
 * Populates MongoDB with 32+ realistic rental properties and demo accounts
 *
 * Usage:
 *   node seed.js
 *   or npm run seed
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Property } from './models/Property.js';
import { User } from './models/User.js';
import { sampleProperties } from './data/sampleProperties.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nestify';

async function seedDatabase() {
  console.log('----------------------------------------------------');
  console.log('🚀 [Nestify Seed Engine] Starting Database Seeding...');
  console.log(`🔌 Connecting to MongoDB at: ${MONGODB_URI}`);

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✅ Connected to MongoDB successfully.');

    // Clear old data
    console.log('🧹 Purging old properties and demo users...');
    await Property.deleteMany({});
    await User.deleteMany({});

    // Seed Properties
    console.log(`📦 Inserting ${sampleProperties.length} verified sample properties...`);
    const cleanProperties = sampleProperties.map(prop => {
      // Create clone without static mock id so Mongo generates native _id or uses slug
      const { id, ...rest } = prop;
      return {
        ...rest,
        slug: rest.slug || `prop-${Math.random().toString(36).substring(2, 9)}`,
      };
    });

    const insertedProperties = await Property.insertMany(cleanProperties);
    console.log(`🎉 Successfully seeded ${insertedProperties.length} properties across India!`);

    // Seed Demo Users
    console.log('👤 Seeding default demo accounts for testing...');
    const salt = await bcrypt.genSalt(10);
    const demoPasswordHash = await bcrypt.hash('password123', salt);

    const demoUsers = [
      {
        name: 'Aarav Sharma',
        email: 'tenant@nestify.com',
        password: demoPasswordHash,
        role: 'tenant',
        phone: '+91 98765 12345',
        city: 'Kanpur',
      },
      {
        name: 'Vikram Malhotra',
        email: 'owner@nestify.com',
        password: demoPasswordHash,
        role: 'owner',
        phone: '+91 98111 22334',
        city: 'Delhi',
      },
    ];

    // Direct insert to bypass double-hashing in pre-save hook
    await User.collection.insertMany(demoUsers);
    console.log('🔑 Seeded 2 demo accounts:');
    console.log('   - Tenant: tenant@nestify.com | Password: password123');
    console.log('   - Owner:  owner@nestify.com  | Password: password123');

    console.log('----------------------------------------------------');
    console.log('✨ Database seeding complete! Ready for college viva presentation.');
    console.log('----------------------------------------------------');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error('💡 Ensure local MongoDB service is running (e.g. `brew services start mongodb-community` or `sudo systemctl start mongod`).');
    process.exit(1);
  }
}

seedDatabase();
