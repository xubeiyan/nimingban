<script>
  import { createEventDispatcher } from 'svelte';
	const dispatch = createEventDispatcher();
  import { userStore } from '../../store/userStore';
  import { createMutation } from '@tanstack/svelte-query';
  import { refreshToken } from '$lib/refreshToken';

  export let message = [];

  const updateMessageReadStatus = async (id) => {
    dispatch('closeMsgBox');

    const res = await $markMsgReadMutation.mutateAsync(id);
    
    if (res.type != 'ok') return;
    // 调用 getMessages 更新未读计数
    getUserMessage();
  }

  const getMessagesMutation = createMutation({
    mutationFn: async () => {
      let headers = {};

      // 有userStore.token字段则附上
      if ($userStore.token != null) {
        headers = {
          Authorization: `Bearer ${$userStore.token}`
        };
      }

      const res = await fetch(`/user/getMessages`, {
        method: 'GET',
        headers
      });

      return await res.json();
    }
  });

	const getUserMessage = async () => {
		const res = await $getMessagesMutation.mutateAsync();

		if (res.type != 'ok') {
			return;
		}

		// 更新userStore
		const cookies = Object.assign($userStore.cookies, res.cookies);
		userStore.update((curr) => ({
			...curr,
			cookies,
			usingCookie: { content: cookies[0].content, unreadMsgCount: cookies[0].unread_msg_count }
		}));

		window.localStorage.setItem('user', JSON.stringify($userStore));
	};

  const markMsgReadMutation = createMutation({
    mutationFn: async (id) => {
      let headers = {};

			// 有userStore.token字段则附上
			if ($userStore.token != null) {
				headers = {
					Authorization: `Bearer ${$userStore.token}`
				};
			}
      // 必要时刷新Token
      refreshToken($userStore.token);

      const res = await fetch('/user/markMessageRead', {
				method: 'POST',
				body: JSON.stringify({
          msgId: id
        }),
				headers
			}).then(r => r.json());

      return res;
    }
  });
</script>

<li class="bg-slate-200 dark:bg-slate-800 rounded-md px-4 py-2">
持有饼干<span class="bg-slate-300 dark:bg-sky-900 rounded-md px-2 py-0.5"
  >{message.replyer_cookie}</span
  >的用户在<span class="bg-slate-300 dark:bg-sky-900 rounded-md px-2 py-0.5"
  >{message.post_id}</span>串中回复了你
  <div class="flex justify-end gap-2 mt-2">
    <a href="/post/{message.post_id}#id-{message.reply_comment_id}">
      <button class="bg-teal-100 hover:bg-teal-50 
        dark:bg-teal-800 dark:hover:bg-teal-700 rounded-md px-2 py-1" 
        on:click={() => updateMessageReadStatus(message.id)}
      >跳转到帖子</button>
    </a>
  </div>
</li>
