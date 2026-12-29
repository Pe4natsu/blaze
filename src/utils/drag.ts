const BLANK_IMAGE = new Image()
BLANK_IMAGE.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

/** Hides the browser's static drag image: DragPreview draws a live one instead. */
export function prepareDrag(event: DragEvent, text: string) {
  // Firefox only starts a drag when it carries data.
  event.dataTransfer?.setData('text/plain', text)
  event.dataTransfer?.setDragImage(BLANK_IMAGE, 0, 0)
}
