// backend/config/database.js
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Connect with optimized pool settings for traditional server (OLTP workload)
        // See MongoDB Connection Optimizer skill for rationale
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            maxPoolSize: 20,                    // Moderate pool for typical web server
            minPoolSize: 5,                     // Pre-warmed connections for traffic spikes
            maxIdleTimeMS: 600000,              // 10 minutes - stable server benefits from persistent connections
            connectTimeoutMS: 10000,            // 10 seconds - fail fast on connection issues
            socketTimeoutMS: 45000,             // 45 seconds - prevent hanging queries
            serverSelectionTimeoutMS: 5000,     // 5 seconds - quick failover for replica set changes
            retryWrites: true,                  // Enable retryable writes
            w: 'majority'                       // Write concern - acknowledge on majority
        });

        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error(`Error connecting to MongoDB: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
