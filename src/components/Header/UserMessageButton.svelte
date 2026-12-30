<script>
	import MessageIcon from '$svgIcon/message.svelte';
	import { userStore } from '../../store/userStore';

  import { onMount } from 'svelte';
  import { createMutation } from '@tanstack/svelte-query';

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

	onMount(() => {
		getUserMessage();
	});
</script>

<button
	class="flex gap-1 items-center
  bg-teal-200 hover:bg-teal-300 dark:bg-teal-700 hover:dark:bg-teal-600
  rounded-md px-2 h-[2em]"
  on:click
>
	<MessageIcon />
	{$userStore.usingCookie.unreadMsgCount > 0 ? $userStore.usingCookie.unreadMsgCount : ''}
</button>
