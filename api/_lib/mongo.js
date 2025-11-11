const { MongoClient } = require('mongodb');
let cachedClient = null;
let cachedDb = null;
async function connectToDatabase(){
  if(cachedClient && cachedDb) return { client: cachedClient, db: cachedDb };
  const uri = process.env.MONGODB_URI;
  if(!uri) throw new Error('MONGODB_URI not set');
  const client = await MongoClient.connect(uri, { useNewUrlParser:true, useUnifiedTopology:true });
  const db = client.db(); cachedClient = client; cachedDb = db; return { client, db };
}
module.exports = { connectToDatabase };