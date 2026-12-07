<script lang="ts">
	import { EditorState } from '@codemirror/state';
	import { EditorView, keymap, lineNumbers } from '@codemirror/view';
	import { defaultKeymap, indentWithTab } from '@codemirror/commands';
	import { markdown } from '@codemirror/lang-markdown';
	import { syntaxHighlighting, syntaxTree } from '@codemirror/language';
	import { headingPlugin, inlinePlugin, listPlugin } from '../lib/codemirror/live';
	import { baseStyling, markdownHighlighting, transparentTheme } from '../lib/codemirror/styling';
	import { oneDark } from '@codemirror/theme-one-dark';
	// import { imageStateField } from '../lib/codemirror/image';
	import { pdfStateField } from '../lib/codemirror/pdf';

	export let text: string;
	// $md = text;

	let editor: HTMLElement;
	let startState = EditorState.create({
		doc: text,
		extensions: [
			// Keymap
			keymap.of(defaultKeymap),
			keymap.of([indentWithTab]),

			// Language plugins
			markdown(),
			headingPlugin,
			inlinePlugin,
			listPlugin,
			pdfStateField,

			// Styling
			oneDark,
			transparentTheme,
			baseStyling,
			syntaxHighlighting(markdownHighlighting),
			EditorView.lineWrapping,
			lineNumbers(),
			// highlightActiveLine(),

			// App
			EditorView.updateListener.of((update) => (text = update.state.doc.toString())),
			EditorView.updateListener.of((update) => {
				if (update.docChanged) {
					console.debug('[Tree]: ', syntaxTree(update.state));
				}
			}),
			EditorView.domEventHandlers({
				paste(event, view) {
					console.debug('[Paste]: ', event.clipboardData?.files);

					const items = event.clipboardData?.items;
					if (items) {
						for (const item of items) {
							if (item.type.indexOf('image') !== -1) {
								const blob = item.getAsFile();
								if (blob) {
									// Write a binary file to the `assets` path
									// Use a Promise to wait for the fileExists function to resolve
								}
							} else if (item.type.indexOf('text') !== -1) {
								// Do nothing
							}
						}
					}
				}
			})
		]
	});

	$: view = new EditorView({
		state: startState,
		parent: editor
	});
</script>

<div class="h-full">
	<div bind:this={editor} style="display: contents" />
</div>
