interface Db { query(sql: string): Promise<unknown>; }
interface Req { query: { id: string } }

export async function findOrder(db: Db, req: Req) {
  const sql = "SELECT * FROM orders WHERE id = '" + req.query.id + "'";
  return db.query(sql);
}
