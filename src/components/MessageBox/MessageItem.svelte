<script>
  import { createEventDispatcher } from 'svelte';
	const dispatch = createEventDispatcher();

  export let message = [];

  const updateMessageReadStatus = (id) => {
    dispatch('closeMsgBox');
    console.log(id)
  }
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
