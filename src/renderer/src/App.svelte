<script lang="ts">
	import Sidebar from './components/sidebar.svelte';
	import Dndtooltip from './components/dndtooltip.svelte';
	import Toaster from './components/toaster.svelte';
	import EditorPane from './components/editor-pane.svelte';
</script>

<div class="flex">
	<Sidebar />
	<EditorPane />
</div>
<Dndtooltip />
<Toaster />
