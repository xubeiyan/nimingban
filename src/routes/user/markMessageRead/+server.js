import { JWTAuth, getJWTSecretDB } from '$lib/auth';
import { generateRandomSaltString, hashStringWithSalt } from '$lib/utils.js';
import { json } from '@sveltejs/kit';

export const POST = async ({ request, locals }) => {
	const { dbconn } = locals;
	const { secret: jwt } = await getJWTSecretDB(dbconn);
	const authRes = JWTAuth(request, jwt);

	// 认证错误则返回
	if (authRes.type != 'ok') {
		return json(authRes);
	}

  const userName = authRes.username;

  const { msgId } = await request.json();

  const query = {
    text: `SELECT 1
      FROM messages AS m
      INNER JOIN "user" AS u
      ON u.id = m.to_user_id AND u.username = $1 
      WHERE m.id = $2`,
    values: [userName, msgId]
  }

  const result = await dbconn.query(query);
  console.log(result)
  if (result.rowCount != 1) {
    return json({
      type: "error",
      errorCode: "MSG_ID_BELONG_USER_MISMATH",
    });
  }

  const updateQuery = {
    text: `UPDATE messages
      SET msg_status = 'read'
      WHERE id = $1`,
    values: [msgId],
  }

  await dbconn.query(updateQuery);

  return json({
    type: 'ok',
  });
}

