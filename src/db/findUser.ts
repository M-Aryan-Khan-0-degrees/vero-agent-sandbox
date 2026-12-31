interface Db { query(sql: string): Promise<unknown>; }
interface Req { query: { name: string } }

export async function findUser(db: Db, req: Req) {
  const sql = "SELECT * FROM users WHERE name = '" + req.query.name + "'";
  return db.query(sql);
}
