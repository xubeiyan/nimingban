<script>
	import { onMount } from 'svelte';

	export let label = '正文';
	export let replyContent = null;
	export let value = '';
	export let expand = false;
	let inputStyle = `outline-none 
        border border-slate-300 
        focus-within:border-slate-600 focus-within:dark:border-slate-400 
        dark:border-slate-600 focus-within:dark:bg-slate-600 
        dark:bg-slate-700 rounded-md max-w-full`;

	$: expandStyle = expand ? 'w-[50%]' : 'grow';
</script>

<label class="flex flex-col gap-1 mt-3 {expandStyle}">
	<span>{label}</span>
	{#if replyContent != null}
		<p class="border border-slate-400 rounded-md px-2 py-1">{replyContent}</p>
	{/if}
	<div class="grow-wrap grid" data-replicated-value={value}>
		<textarea
			name="content"
			class={inputStyle}
			bind:value
			on:input
			onInput="this.parentNode.dataset.replicatedValue = this.value"
		></textarea>
	</div>
</label>

<style>
	.grow-wrap {
		--x-padding: 0.5rem;
		--y-padding: 0.25rem;
	}

	.grow-wrap::after {
		content: attr(data-replicated-value) ' ';
		white-space: pre-wrap;
		color: green;
		visibility: hidden;
		word-break: break-all;
		padding: 0 var(--x-padding);
	}

	.grow-wrap > textarea {
		resize: none;
		overflow-x: auto;
		overflow-y: hidden;
		padding: var(--y-padding) var(--x-padding);
	}

	.grow-wrap::after,
	.grow-wrap > textarea {
		/* Identical styling required!! */
		font: inherit;

		/* Place on top of each other */
		grid-area: 1 / 1 / 2 / 2;
	}
</style>
