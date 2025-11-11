const { connectToDatabase } = require('./_lib/mongo');
const { ObjectId } = require('mongodb');
module.exports = async (req,res)=>{
  const { db } = await connectToDatabase();
  const meals = db.collection('meals');
  if(req.method === 'GET'){ const docs = await meals.find({}).toArray(); return res.status(200).json(docs); }
  if(req.method === 'POST'){ const b = req.body; // expect {date,userId,meals:{b,l,d}}
    let day = await meals.findOne({ date: b.date });
    if(!day){ const doc = { date: b.date, meals: { [b.userId]: b.meals }, created: new Date() }; const r=await meals.insertOne(doc); return res.status(201).json({ _id: r.insertedId, ...doc }); }
    day.meals[b.userId] = b.meals;
    await meals.updateOne({ _id: day._id }, { $set: { meals: day.meals } });
    return res.status(200).json(day);
  }
  res.status(405).json({ error: 'Method not allowed' });
};