import mongoose from 'mongoose';

let isMongoConnected = false;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nestify';
  
  try {
    // Attempt connection with 3-second timeout so app starts instantly if Mongo is absent
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    
    isMongoConnected = true;
    console.log(`[Nestify] ✅ MongoDB Connected Successfully: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (error) {
    isMongoConnected = false;
    console.warn(`[Nestify] ⚠️  MongoDB connection note: ${error.message}`);
    console.log('[Nestify] 🚀 Running seamlessly in FALLBACK DEMO MODE with 32+ verified in-memory sample properties.');
    console.log('[Nestify] 💡 To connect real MongoDB: Provide MONGODB_URI in .env or run local mongod, then npm run seed');
    return false;
  }
};

export const getMongoStatus = () => ({
  connected: isMongoConnected,
  status: isMongoConnected ? 'Live MongoDB Connected' : 'Demo Fallback Mode (In-Memory Data)'
});
