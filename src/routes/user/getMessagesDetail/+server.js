import { JWTAuth, getJWTSecretDB } from '$lib/auth';
import { json } from '@sveltejs/kit';

export const GET = async ({ locals, url, request }) => {
	const { dbconn } = locals;
	const { secret: jwt } = await getJWTSecretDB(dbconn);
	const authRes = JWTAuth(request, jwt);

	// 认证错误则返回
	if (authRes.type != 'ok') {
		return json(authRes);
	}

	// 从 JWT 中获取用户名
	const userName = authRes.username;

  let from = url.searchParams.get('from') ?? 'no_from';
	if (from == 'no_from') {
		from = 0;
	}
  
  let msgType = url.searchParams.get('msgType') ?? 'unread';

  let cookie = url.searchParams.get('cookie') ?? 'no_cookie';
  if (cookie == 'no_cookie') {
    return json({
      type: "error",
      errorCode: "NO_COOKIE",
      extra: "n u c"
    });
  }

  // 查询是否是当前用户的 cookie
  const query = {
    text: `SELECT 1
      FROM cookies AS c
      INNER JOIN "user" AS u
      ON u.id = c.belong_user_id
      WHERE u.username = $1 AND c.content = $2`,
    values: [userName, cookie]
  }

  const result = await dbconn.query(query);
  if (result.rowCount != 1) {
    return json({
      type: "error",
      errorCode: "NOT_COOKIE_OF_USER",
    });
  }

  const msgQuery = {
    text: `SELECT id, extra 
      FROM messages
      WHERE to_cookies = $1 AND msg_status = $2
      ORDER BY created_at DESC
      LIMIT 20`,
    values: [cookie, msgType]
  }

  const msgResult = await dbconn.query(msgQuery);

  const messages = msgResult.rows.map(row => ({
    id: row.id,
    post_id: row.extra.post_id,
    replyer_cookie: row.extra.replyer_cookies,
    reply_comment_id: row.extra.reply_comment_id,
  }));

  return json({
    type: 'ok',
    messages,
  })
}
