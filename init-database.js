require('dotenv').config();
const mongoose = require('mongoose');
const { MongoClient } = require('mongodb');

/**
 * Complete Database Initialization Script for Recovery Office
 * This script sets up all collections and indexes needed for the application
 */
async function initializeDatabase() {
  console.log('🚀 Recovery Office Database Initialization');
  console.log('=========================================');
  
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI environment variable not found');
    return;
  }
  
  console.log(`🔌 Connecting to MongoDB Atlas: ${uri.split('@')[1].split('/')[0]}`);
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('✅ Successfully connected to MongoDB Atlas');
    
    const dbName = process.env.DATABASE_NAME || 'recovery-office';
    const db = client.db(dbName);
    console.log(`📊 Using database: ${dbName}`);
    
    // Create collections
    console.log('\n📋 Creating collections...');
    
    // Array of collections to create with validation schemas
    const collections = [
      {
        name: 'services',
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['name', 'description', 'duration', 'category'],
            properties: {
              name: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              description: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              duration: {
                bsonType: 'int',
                minimum: 15,
                maximum: 480,
                description: 'must be an integer between 15 and 480 and is required'
              },
              price: {
                bsonType: 'number',
                minimum: 0,
                description: 'must be a number >= 0'
              },
              category: {
                enum: ['recovery', 'consultation', 'investigation', 'legal', 'compliance'],
                description: 'must be one of the enum values'
              },
              slug: {
                bsonType: 'string',
                description: 'must be a string for URL slug'
              },
              isActive: {
                bsonType: 'bool',
                description: 'indicates if service is active'
              }
            }
          }
        }
      },
      {
        name: 'users',
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['email', 'password', 'firstName', 'lastName', 'role'],
            properties: {
              email: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              password: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              firstName: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              lastName: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              role: {
                enum: ['admin', 'staff'],
                description: 'must be either admin or staff'
              }
            }
          }
        }
      },
      {
        name: 'clients',
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['firstName', 'lastName', 'email', 'phone', 'gdprConsent'],
            properties: {
              firstName: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              lastName: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              email: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              phone: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              gdprConsent: {
                bsonType: 'bool',
                description: 'GDPR consent flag is required'
              }
            }
          }
        }
      },
      {
        name: 'bookings',
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['clientId', 'serviceId', 'date', 'timeSlot', 'status'],
            properties: {
              clientId: {
                bsonType: 'objectId',
                description: 'must be an ObjectId and is required'
              },
              serviceId: {
                bsonType: 'objectId',
                description: 'must be an ObjectId and is required'
              },
              date: {
                bsonType: 'date',
                description: 'must be a date and is required'
              },
              timeSlot: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              status: {
                enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'],
                description: 'must be one of the enum values'
              }
            }
          }
        }
      },
      {
        name: 'slots',
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['serviceId', 'date', 'timeSlot'],
            properties: {
              serviceId: {
                bsonType: 'objectId',
                description: 'must be an ObjectId and is required'
              },
              date: {
                bsonType: 'date',
                description: 'must be a date and is required'
              },
              timeSlot: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              isAvailable: {
                bsonType: 'bool',
                description: 'indicates if slot is available'
              }
            }
          }
        }
      },
      {
        name: 'refreshtokens',
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['token', 'userId', 'expires'],
            properties: {
              token: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              userId: {
                bsonType: 'objectId',
                description: 'must be an ObjectId and is required'
              },
              expires: {
                bsonType: 'date',
                description: 'must be a date and is required'
              }
            }
          }
        }
      },
      {
        name: 'waitlists',
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['clientId', 'serviceId', 'preferredDates'],
            properties: {
              clientId: {
                bsonType: 'objectId',
                description: 'must be an ObjectId and is required'
              },
              serviceId: {
                bsonType: 'objectId',
                description: 'must be an ObjectId and is required'
              },
              preferredDates: {
                bsonType: 'array',
                description: 'must be an array and is required'
              }
            }
          }
        }
      },
      {
        name: 'googleadsleads',
        validator: {
          $jsonSchema: {
            bsonType: 'object',
            required: ['email', 'name', 'source'],
            properties: {
              email: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              name: {
                bsonType: 'string',
                description: 'must be a string and is required'
              },
              source: {
                bsonType: 'string',
                description: 'must be a string and is required'
              }
            }
          }
        }
      },
      {
        name: 'timeslots'
      }
    ];
    
    // Create collections and check for existing ones
    const existingCollections = (await db.listCollections().toArray()).map(c => c.name);
    
    for (const collection of collections) {
      try {
        if (existingCollections.includes(collection.name)) {
          console.log(`  📁 Collection already exists: ${collection.name}`);
        } else {
          if (collection.validator) {
            await db.createCollection(collection.name, {
              validator: collection.validator
            });
          } else {
            await db.createCollection(collection.name);
          }
          console.log(`  ✅ Created collection: ${collection.name}`);
        }
      } catch (error) {
        console.error(`  ❌ Error creating collection ${collection.name}:`, error.message);
      }
    }
    
    // Create indexes for all collections
    console.log('\n📊 Creating indexes...');
    
    // Services indexes
    try {
      await db.collection('services').createIndex({ slug: 1 }, { unique: true, name: 'slug_unique' });
      await db.collection('services').createIndex({ category: 1, isActive: 1 }, { name: 'category_active' });
      await db.collection('services').createIndex({ price: 1 }, { name: 'price' });
      console.log('  ✅ Service indexes created');
    } catch (error) {
      console.error('  ❌ Error creating service indexes:', error.message);
    }
    
    // User indexes
    try {
      await db.collection('users').createIndex({ email: 1 }, { unique: true, name: 'email_unique' });
      await db.collection('users').createIndex({ role: 1 }, { name: 'role' });
      console.log('  ✅ User indexes created');
    } catch (error) {
      console.error('  ❌ Error creating user indexes:', error.message);
    }
    
    // Client indexes
    try {
      await db.collection('clients').createIndex({ email: 1 }, { unique: true, name: 'email_unique' });
      await db.collection('clients').createIndex({ firstName: 1, lastName: 1 }, { name: 'name' });
      await db.collection('clients').createIndex({ phone: 1 }, { name: 'phone' });
      await db.collection('clients').createIndex({ marketingConsent: 1 }, { name: 'marketing_consent' });
      await db.collection('clients').createIndex({ lastActivity: 1, isAnonymized: 1 }, { name: 'data_retention' });
      console.log('  ✅ Client indexes created');
    } catch (error) {
      console.error('  ❌ Error creating client indexes:', error.message);
    }
    
    // Booking indexes
    try {
      await db.collection('bookings').createIndex({ clientId: 1, date: 1 }, { name: 'client_date' });
      await db.collection('bookings').createIndex({ serviceId: 1, date: 1, status: 1 }, { name: 'service_date_status' });
      await db.collection('bookings').createIndex({ status: 1, date: 1 }, { name: 'status_date' });
      await db.collection('bookings').createIndex({ reference: 1 }, { unique: true, name: 'reference_unique' });
      await db.collection('bookings').createIndex({ date: 1, timeSlot: 1, status: 1 }, { name: 'availability_check' });
      await db.collection('bookings').createIndex({ isRecurring: 1, recurrencePattern: 1 }, { name: 'recurring_pattern' });
      await db.collection('bookings').createIndex({ parentBookingId: 1 }, { name: 'parent_booking' });
      console.log('  ✅ Booking indexes created');
    } catch (error) {
      console.error('  ❌ Error creating booking indexes:', error.message);
    }
    
    // Slot indexes
    try {
      await db.collection('slots').createIndex({ date: 1, isAvailable: 1 }, { name: 'date_availability' });
      await db.collection('slots').createIndex({ serviceId: 1, date: 1 }, { name: 'service_date' });
      await db.collection('slots').createIndex({ bookingId: 1 }, { sparse: true, name: 'booking_id' });
      console.log('  ✅ Slot indexes created');
    } catch (error) {
      console.error('  ❌ Error creating slot indexes:', error.message);
    }
    
    // Refresh token indexes
    try {
      await db.collection('refreshtokens').createIndex({ token: 1 }, { unique: true, name: 'token_unique' });
      await db.collection('refreshtokens').createIndex({ userId: 1 }, { name: 'user_id' });
      await db.collection('refreshtokens').createIndex({ expires: 1 }, { expireAfterSeconds: 0, name: 'token_expiry' });
      console.log('  ✅ RefreshToken indexes created');
    } catch (error) {
      console.error('  ❌ Error creating refresh token indexes:', error.message);
    }
    
    // Waitlist indexes
    try {
      await db.collection('waitlists').createIndex({ clientId: 1 }, { name: 'client_id' });
      await db.collection('waitlists').createIndex({ serviceId: 1 }, { name: 'service_id' });
      await db.collection('waitlists').createIndex({ status: 1 }, { name: 'status' });
      console.log('  ✅ Waitlist indexes created');
    } catch (error) {
      console.error('  ❌ Error creating waitlist indexes:', error.message);
    }
    
    // Google Ads Lead indexes
    try {
      await db.collection('googleadsleads').createIndex({ email: 1 }, { name: 'email' });
      await db.collection('googleadsleads').createIndex({ source: 1, createdAt: -1 }, { name: 'source_date' });
      console.log('  ✅ Google Ads Lead indexes created');
    } catch (error) {
      console.error('  ❌ Error creating google ads lead indexes:', error.message);
    }
    
    // Seed an admin user if no users exist
    try {
      const userCount = await db.collection('users').countDocuments();
      
      if (userCount === 0) {
        const bcrypt = require('bcryptjs');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);
        
        await db.collection('users').insertOne({
          firstName: 'Admin',
          lastName: 'User',
          email: 'admin@recovery-office.com',
          password: hashedPassword,
          role: 'admin',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        console.log('\n👤 Created default admin user:');
        console.log('  Email: admin@recovery-office.com');
        console.log('  Password: admin123');
        console.log('  ⚠️ IMPORTANT: Change this password immediately after first login!');
      } else {
        console.log('\n👤 Users already exist, skipping default admin creation');
      }
    } catch (error) {
      console.error('  ❌ Error creating admin user:', error.message);
    }
    
    // Initialize services from setup-recovery-office-db.js
    console.log('\n🧩 Running services setup...');
    const { smartDatabaseSetup } = require('./setup-recovery-office-db');
    await smartDatabaseSetup();
    
    console.log('\n🎉 Database initialization completed successfully!');
    console.log('🚀 You can now start the Recovery Office backend application.');
    
  } catch (error) {
    console.error('\n❌ Database initialization failed:', error.message);
    console.error('Full error:', error);
  } finally {
    await client.close();
  }
}

// Execute the initialization
initializeDatabase().catch(console.error); 