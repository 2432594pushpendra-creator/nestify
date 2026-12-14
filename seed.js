import 'dotenv/config';
import mongoose from 'mongoose';
import { Property } from './models/Property.js';
import { sampleProperties } from './data/sampleProperties.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nestify';

async function seedDatabase() {
  console.log('----------------------------------------------------');
  console.log('[Nestify] Starting property seeding...');
  console.log(`Connecting to MongoDB at: ${MONGODB_URI}`);

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('Connected to MongoDB.');

    console.log('Removing existing properties...');
    await Property.deleteMany({});

    const cleanProperties = sampleProperties.map(prop => {
      const { id, ...rest } = prop;
      return {
        ...rest,
        slug: rest.slug || `prop-${Math.random().toString(36).substring(2, 9)}`,
      };
    });

    const insertedProperties = await Property.insertMany(cleanProperties);
    console.log(`Seeded ${insertedProperties.length} sample properties.`);
    console.log('Property seeding complete. Existing user accounts were preserved.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Property seeding failed:', error.message);
    console.error('Ensure MongoDB is running and MONGODB_URI is correct.');
    process.exit(1);
  }
}

seedDatabase();
