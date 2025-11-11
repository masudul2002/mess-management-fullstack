const { connectToDatabase } = require('./_lib/mongo');
module.exports = async (req,res)=>{
  const { db } = await connectToDatabase();
  const coll = db.collection('settings');
  if(req.method === 'GET'){ const doc = await coll.findOne({}); return res.status(200).json(doc||{mealRate:322.13}); }
  if(req.method === 'PUT'){ const body=req.body; await coll.replaceOne({}, { mealRate: Number(body.mealRate)||322.13 }, { upsert:true }); const doc = await coll.findOne({}); return res.status(200).json(doc); }
  res.status(405).json({ error:'Method not allowed' });
};