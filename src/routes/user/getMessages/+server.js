import { JWTAuth, getJWTSecretDB } from '$lib/auth';
import { json } from '@sveltejs/kit';

export const GET = async ({ locals, request }) => {
  const { dbconn } = locals;
	const { secret: jwt } = await getJWTSecretDB(dbconn);
	const authRes = JWTAuth(request, jwt);

	// 认证错误则返回
	if (authRes.type != 'ok') {
		return json(authRes);
	}
  
  // 从 JWT 中获取用户名
  const userName = authRes.username;

  // 查询用户的所有饼干
  const getCookieQuery = {
    text: `SELECT to_char(expire_timestamp, 'YYYY-MM-DD HH:MI:SS') AS expire_time,
      content, status 
      FROM cookies
      WHERE belong_user_id = (
        SELECT id FROM "user" WHERE username = $1
      ) 
      LIMIT 1`,
    values: [userName],
  }

  const cookiesResult = await dbconn.query(getCookieQuery);

  const cookies = cookiesResult.rows.map(row => ({
    content: row.content,
    expire_time: row.expire_time,
    status: row.status,
    unread_msg_count: 0,
  }));


  // 查询对应的消息
  const query = {
    text: `SELECT to_cookies, COUNT(*) AS msg_count
      FROM messages
      WHERE msg_status = 'unread' AND to_user_id = (
        SELECT id FROM "user" WHERE username = $1
      )
      GROUP BY to_cookies`,
    values: [userName],
  };

  const result = await dbconn.query(query);

  // 填充到对应的字段中
  result.rows.forEach(row => {
    const filtered = cookies.filter((c) => c.content == row.to_cookies );
    if (filtered.length != 1) return;
    filtered[0].unread_msg_count = row.msg_count;
  });

  return json({
    type: 'ok',
    cookies,
  });
}
