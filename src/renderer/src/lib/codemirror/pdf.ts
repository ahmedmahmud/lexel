import { syntaxTree } from '@codemirror/language';
import { EditorState, RangeSet, StateField, type Range } from '@codemirror/state';
import { EditorView, type DecorationSet, Decoration, WidgetType } from '@codemirror/view';

import * as pdfjs from 'pdfjs-dist'
import * as pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs'

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker

interface PdfWidgetParams {
	url: string;
}

const hide = Decoration.replace({});

class PdfWidget extends WidgetType {
	readonly url;

	constructor({ url }: PdfWidgetParams) {
		super();
		this.url = url;
	}

	eq(other: PdfWidget): boolean {
		return this.url == other.url;
	}

	toDOM(_view: EditorView): HTMLElement {
		console.log(this.url, 'url')
		console.log('oiwjefoweojif')

		const container = document.createElement('div');
		const canvas = document.createElement('canvas');
		const textLayer = document.createElement('div');
		container.appendChild(canvas);
		container.appendChild(textLayer);
		textLayer.classList.add('textLayer');

		var pdfData = atob(
			'JVBERi0xLjcKCjEgMCBvYmogICUgZW50cnkgcG9pbnQKPDwKICAvVHlwZSAvQ2F0YWxvZwog' +
			'IC9QYWdlcyAyIDAgUgo+PgplbmRvYmoKCjIgMCBvYmoKPDwKICAvVHlwZSAvUGFnZXMKICAv' +
			'TWVkaWFCb3ggWyAwIDAgMjAwIDIwMCBdCiAgL0NvdW50IDEKICAvS2lkcyBbIDMgMCBSIF0K' +
			'Pj4KZW5kb2JqCgozIDAgb2JqCjw8CiAgL1R5cGUgL1BhZ2UKICAvUGFyZW50IDIgMCBSCiAg' +
			'L1Jlc291cmNlcyA8PAogICAgL0ZvbnQgPDwKICAgICAgL0YxIDQgMCBSIAogICAgPj4KICA+' +
			'PgogIC9Db250ZW50cyA1IDAgUgo+PgplbmRvYmoKCjQgMCBvYmoKPDwKICAvVHlwZSAvRm9u' +
			'dAogIC9TdWJ0eXBlIC9UeXBlMQogIC9CYXNlRm9udCAvVGltZXMtUm9tYW4KPj4KZW5kb2Jq' +
			'Cgo1IDAgb2JqICAlIHBhZ2UgY29udGVudAo8PAogIC9MZW5ndGggNDQKPj4Kc3RyZWFtCkJU' +
			'CjcwIDUwIFRECi9GMSAxMiBUZgooSGVsbG8sIHdvcmxkISkgVGoKRVQKZW5kc3RyZWFtCmVu' +
			'ZG9iagoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDEwIDAwMDAwIG4g' +
			'CjAwMDAwMDAwNzkgMDAwMDAgbiAKMDAwMDAwMDE3MyAwMDAwMCBuIAowMDAwMDAwMzAxIDAw' +
			'MDAwIG4gCjAwMDAwMDAzODAgMDAwMDAgbiAKdHJhaWxlcgo8PAogIC9TaXplIDYKICAvUm9v' +
			'dCAxIDAgUgo+PgpzdGFydHhyZWYKNDkyCiUlRU9G');

		pdfjs.getDocument('https://raw.githubusercontent.com/vinodnimbalkar/svelte-pdf/369db2f9edbf5ab8c87184193e1404340729bb3a/public/sample.pdf').promise.then((pdf) => {
			console.log('oiwjefoweojif', pdf);

			const pageNumber = 1;
			const width = 1000;
			
			pdf.getPage(pageNumber).then(function(page) {
				console.log('Page loaded');
				
				let viewport = page.getViewport({
					scale: 1,
				});
				let scale = width / viewport.width;
        viewport = page.getViewport({
            scale: scale
        });

				// Prepare canvas using PDF page dimensions
				const context = canvas.getContext('2d');
				canvas.width = width;
				canvas.height = viewport.height;

				// Render PDF page into canvas context
				const renderContext = {
					canvasContext: context,
					viewport: viewport
				};
				page.render(renderContext).promise.then(function () {
					console.log('Page rendered');
					return page.getTextContent();
				}).then(function (textContent) {
					textLayer.style.left = canvas.offsetLeft + 'px';
					textLayer.style.top = canvas.offsetTop + 'px';
					textLayer.style.setProperty('--scale-factor', viewport.scale.toString());
					textLayer.innerHTML = '';
					pdfjs.renderTextLayer({
						textContentSource: textContent,
						container: textLayer,
						viewport: viewport,
						textDivs: []
					});
				});
			});
		})
		return container;
	}

	/* ignore events that happen in the widget */
	ignoreEvent() {
		return true;
	}
}

const imageDecoration = (params: PdfWidgetParams, block: boolean) =>
	Decoration.widget({
		widget: new PdfWidget(params),
		side: 1,
		block
	});

function pdfMatch(state: EditorState): RangeSet<Decoration> {
	const doc = state.doc;
	let widgets: Range<Decoration>[] = [];

	const regex = /!\[.*?\]\((?<url>.*?)\)/;
	syntaxTree(state).iterate({
		enter: (node) => {
			const { from, to, type } = node;
			if (type.name === 'Image') {
				const result = regex.exec(doc.sliceString(from, to));
				if (result && result.groups && result.groups.url) {
					// after stripping line text check if its is the only text in the line
					const block_image = imageDecoration({ url: result.groups.url }, true);
					const inline_image = imageDecoration({ url: result.groups.url }, false);

					const lineText = state.doc.lineAt(from).text;
					const cursor_line = state.doc.lineAt(state.selection.main.head).number;
					const cursor_pos = state.selection.main.head;

					const alone = lineText.trim() === doc.sliceString(from, to).trim();
					widgets.push(block_image.range(doc.lineAt(to).to));

					// if (alone) {
					// 	if (cursor_line != state.doc.lineAt(from).number) {
					// 		// widgets.push(hide.range(from, doc.lineAt(to).to));
					// 		widgets.push(inline_image.range(doc.lineAt(to).to));
					// 	} else {
					// 		widgets.push(block_image.range(doc.lineAt(to).to));
					// 	}
					// } else {
					// 	if (cursor_pos < node.from || cursor_pos > node.to) {
					// 		// widgets.push(hide.range(from, to));
					// 		widgets.push(inline_image.range(to));
					// 	} else {
					// 		widgets.push(inline_image.range(to));
					// 	}
					// }
				}
			}
		}
	});

	return RangeSet.of(widgets);
}

export const pdfStateField = StateField.define<DecorationSet>({
	create(state) {
		return pdfMatch(state);
	},
	update(pdfs, tr) {
		if (tr.docChanged || tr.newSelection) return pdfMatch(tr.state);
		return pdfs.map(tr.changes);
	},
	provide: (f) => EditorView.decorations.from(f)
});
