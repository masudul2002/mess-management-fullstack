const { connectToDatabase } = require('./_lib/mongo');
module.exports = async (req, res) => {
  const { db } = await connectToDatabase();
  const users = db.collection('users');
  if(req.method === 'GET'){ const docs = await users.find({}).toArray(); return res.status(200).json(docs); }
  if(req.method === 'POST'){ const body = req.body; const doc = { name: body.name, email: body.email, role: body.role||'border', created: new Date() }; const r = await users.insertOne(doc); return res.status(201).json(r.ops ? r.ops[0] : { _id: r.insertedId, ...doc }); }
  if(req.method === 'DELETE'){ const id = req.url.split('/').pop(); const { ObjectId } = require('mongodb'); await users.deleteOne({ _id: ObjectId(id) }); return res.status(200).json({ deleted:true }); }
  res.status(405).json({ error: 'Method not allowed' });
};