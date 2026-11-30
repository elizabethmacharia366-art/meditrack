const { randomUUID } = require('crypto');
const bcrypt = require('bcryptjs');
const connectDB = require('../lib/db');
const map = (row) => row && new User({ _id: row.id, name: row.name, email: row.email, password: row.password, provider: row.provider, role: row.role, status: row.status, emailVerified: row.email_verified, department: row.department, ward: row.ward, approvedAt: row.approved_at, createdAt: row.created_at, updatedAt: row.updated_at });
class User {
  constructor(data={}) { Object.assign(this, { provider:'email', role:'patient', status:'pending', emailVerified:false }, data); this._id=String(data._id || randomUUID()); this.__originalPassword=data.password; }
  async save() { const db=await connectDB(); if(this.password && this.password!==this.__originalPassword && !this.password.startsWith('$2')) this.password=await bcrypt.hash(this.password,10); const row=await db.query(`INSERT INTO users (id,name,email,password,provider,role,status,email_verified,department,ward,approved_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name,email=EXCLUDED.email,password=EXCLUDED.password,provider=EXCLUDED.provider,role=EXCLUDED.role,status=EXCLUDED.status,email_verified=EXCLUDED.email_verified,department=EXCLUDED.department,ward=EXCLUDED.ward,approved_at=EXCLUDED.approved_at,updated_at=NOW() RETURNING *`,[this._id,this.name,this.email.toLowerCase(),this.password||null,this.provider,this.role,this.status,this.emailVerified,this.department||null,this.ward||null,this.approvedAt||null]); Object.assign(this,map(row.rows[0])); this.__originalPassword=this.password; return this; }
  comparePassword(candidate){ return this.password?bcrypt.compare(candidate,this.password):Promise.resolve(false); }
  toSafeJSON(){ const { _id:id,name,email,role,provider,status,emailVerified,department,ward,createdAt,updatedAt }=this; return {id,name,email,role,provider,status,emailVerified,department,ward,createdAt,updatedAt}; }
  static async findOne(filter){ const db=await connectDB(); const keys=Object.keys(filter); const values=keys.map(k=>filter[k]); const where=keys.map((k,i)=>`${k==='email'?'email':k==='provider'?'provider':k==='role'?'role':'id'} = $${i+1}`).join(' AND '); return map((await db.query(`SELECT * FROM users WHERE ${where} LIMIT 1`,values)).rows[0]); }
  static async findById(id){ const db=await connectDB(); return map((await db.query('SELECT * FROM users WHERE id=$1',[id])).rows[0]); }
}
module.exports=User;
