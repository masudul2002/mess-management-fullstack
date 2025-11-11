const { connectToDatabase } = require('./_lib/mongo');
module.exports = async (req,res)=>{
  const { db } = await connectToDatabase();
  const deposits = db.collection('deposits');
  if(req.method === 'GET'){ const docs = await deposits.find({}).toArray(); return res.status(200).json(docs); }
  if(req.method === 'POST'){ const b=req.body; const doc={ userId: b.userId, amount: Number(b.amount)||0, note: b.note||'', created:new Date() }; const r=await deposits.insertOne(doc); return res.status(201).json({ _id: r.insertedId, ...doc }); }
  res.status(405).json({ error: 'Method not allowed' });
};