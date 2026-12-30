<script>
  import MessageItem from './MessageBox/MessageItem.svelte';
  import CloseBtn from './Dialog/CloseBtn.svelte';
  import { createEventDispatcher, onMount } from 'svelte';
  import { createMutation } from '@tanstack/svelte-query';
  import { refreshToken } from '$lib/refreshToken';

  import { userStore } from '../store/userStore';

  // 最多显示的消息条数
  const MAX_MSG_SHOW_COUNT = 20;

  let show = false;

  $: showStyle = show ? '' : 'translate-y-[-100%]';

  // 选择的消息类型
  let msgType = 'unread';

  $: selectedTypeStyle = (type) => {
    if (type == msgType) {
      return 'bg-teal-100 dark:bg-teal-600';
    } else {
      return 'bg-sky-100 dark:bg-sky-800';
    }
  }

  const changeMsgType = (type) => {
    if (type != msgType) {
      msgType = type;
      getUserMessage();
    }
  }

  export const openDialog = () => {
    userMessages = [];
    show = true;
    getUserMessage();
  }

  const closeDialog = () => {
    show = false;
  }

  // 用户的消息
  let userMessages = [];

  const getUserMessageMutation = createMutation({
    mutationFn: async () => {
      let headers = {};

			// 有userStore.token字段则附上
			if ($userStore.token != null) {
				headers = {
					Authorization: `Bearer ${$userStore.token}`
				};
			}

			// 必要时刷新Token
			refreshToken($userStore.token);
      const params = new URLSearchParams({
        from: 0,
        msgType: msgType,
        cookie: $userStore.usingCookie.content,
      }).toString();
			const res = await fetch(`/user/getMessagesDetail?${params}`, {
				method: 'GET',
				headers
			}).then((r) => r.json());

			return res;
    }
  })

  const getUserMessage = async () => {
    const res = await $getUserMessageMutation.mutateAsync();
    if (res.type != 'ok') return;

    userMessages = res.messages;
  }

</script>

<div class="fixed inset-0 z-20 flex justify-center items-center 
  {showStyle} transition duration-200
  bg-slate-800/20 dark:bg-slate-50/20"
  >
  <div class="rounded-md relative bg-slate-200 dark:bg-sky-800 py-4 px-2 md:px-8 dark:text-white
    ">
    <CloseBtn place="onBorder" on:click={closeDialog} />
    <div class="flex mb-2">
      <button class="rounded-md {selectedTypeStyle('unread')} px-2 py-1" 
        on:click={() => changeMsgType('unread')}>未读</button>
      <button class="rounded-md {selectedTypeStyle('read')} px-2 py-1"
        on:click={() => changeMsgType('read')}>已读</button>
    </div>
    {#if userMessages.length == MAX_MSG_SHOW_COUNT }
      <div class="rounded-md bg-slate-100 dark:bg-sky-900 px-4 py-1 mb-1">
        <span>最多显示 {MAX_MSG_SHOW_COUNT} 条未读消息</span>
      </div>
    {/if}
    <div class="rounded-md p-2 min-h-[5em] w-[90vw] md:w-[45em] bg-slate-100 dark:bg-sky-900">

    {#if $getUserMessageMutation.isPending}
      <span>获取中...</span>
    {:else if userMessages.length == 0}
      <span>没有未读消息</span>
    {:else}
      <ul class="flex flex-col gap-2">
      {#each userMessages as m}
        <MessageItem message={m} on:closeMsgBox={() => closeDialog()}/>
      {/each}
      </ul>
    {/if}

    </div>
  </div>
</div>
