import { trText } from '../i18n/i18n.js';

interface PendingFile {
  blob: Blob;
  name: string;
}

let sheet: HTMLDialogElement | null = null;
let rows: HTMLElement | null = null;
let heading: HTMLElement | null = null;
let downloadAllButton: HTMLButtonElement | null = null;
let entries: { file: PendingFile; input: HTMLInputElement }[] = [];

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function splitFilename(filename: string): [string, string] {
  const dot = filename.lastIndexOf('.');
  return dot > 0
    ? [filename.slice(0, dot), filename.slice(dot)]
    : [filename, ''];
}

export function buildFilename(typed: string, original: string): string {
  const [base, extension] = splitFilename(original);
  const clean = Array.from(typed)
    .filter((char) => char.charCodeAt(0) >= 32 && !'\\/:*?"<>|'.includes(char))
    .join('')
    .trim()
    .replace(/^\.+/, '');
  return (clean || base) + extension;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function button(label: string, primary: boolean): HTMLButtonElement {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = primary ? 'save-btn save-btn-primary' : 'save-btn';
  el.textContent = label;
  return el;
}

function canShare(file: File): boolean {
  try {
    return !!navigator.share && !!navigator.canShare?.({ files: [file] });
  } catch {
    return false;
  }
}

function buildSheet(): HTMLDialogElement {
  const dialog = document.createElement('dialog');
  dialog.className = 'save-sheet';
  dialog.setAttribute('aria-labelledby', 'save-sheet-title');

  heading = document.createElement('h2');
  heading.id = 'save-sheet-title';
  heading.className = 'save-sheet-title';

  rows = document.createElement('div');
  rows.className = 'save-sheet-rows';

  const footer = document.createElement('div');
  footer.className = 'save-sheet-actions';
  const close = button(trText('Close'), false);
  close.addEventListener('click', () => dialog.close());
  downloadAllButton = button(trText('Download all'), true);
  downloadAllButton.addEventListener('click', () => {
    for (const { file, input } of entries) {
      triggerDownload(file.blob, buildFilename(input.value, file.name));
    }
    dialog.close();
  });
  footer.append(close, downloadAllButton);

  dialog.append(heading, rows, footer);
  dialog.addEventListener('close', () => {
    entries = [];
    rows?.replaceChildren();
  });
  document.body.appendChild(dialog);
  return dialog;
}

function addRow(file: PendingFile): HTMLInputElement {
  const [base, extension] = splitFilename(file.name);

  const row = document.createElement('div');
  row.className = 'save-sheet-row';

  const field = document.createElement('label');
  field.className = 'save-sheet-field';
  const input = document.createElement('input');
  input.type = 'text';
  input.value = base;
  input.autocomplete = 'off';
  input.setAttribute('aria-label', trText('Filename'));
  const suffix = document.createElement('span');
  suffix.textContent = extension;
  field.append(input, suffix);

  const size = document.createElement('p');
  size.className = 'save-sheet-size';
  size.textContent = formatSize(file.blob.size);

  const actions = document.createElement('div');
  actions.className = 'save-sheet-actions';

  const currentName = () => buildFilename(input.value, file.name);
  const finish = () => {
    if (entries.length === 1) sheet?.close();
  };
  const save = () => {
    triggerDownload(file.blob, currentName());
    finish();
  };

  const asFile = () =>
    new File([file.blob], currentName(), { type: file.blob.type });
  if (canShare(asFile())) {
    const share = button(trText('Share'), false);
    share.addEventListener('click', async () => {
      try {
        await navigator.share({ files: [asFile()] });
        finish();
      } catch (error) {
        // The user closing the share menu is not a failure.
        if ((error as DOMException)?.name !== 'AbortError') save();
      }
    });
    actions.append(share);
  }

  const download = button(trText('Download'), true);
  download.addEventListener('click', save);
  actions.append(download);

  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    save();
  });

  row.append(field, size, actions);
  rows?.append(row);
  entries.push({ file, input });
  return input;
}

/**
 * Lets the user rename a finished file and then download or share it.
 * Files that arrive while the sheet is open are added to the same list.
 */
export function offerSave(blob: Blob, filename: string): void {
  if (
    typeof HTMLDialogElement === 'undefined' ||
    !('showModal' in HTMLDialogElement.prototype)
  ) {
    triggerDownload(blob, filename);
    return;
  }

  sheet ??= buildSheet();
  addRow({ blob, name: filename });
  const several = entries.length > 1;
  if (heading) {
    heading.textContent = several
      ? trText('Your files are ready')
      : trText('Your file is ready');
  }
  if (downloadAllButton) downloadAllButton.hidden = !several;
  if (!sheet.open) {
    sheet.showModal();
    // Focusing the text field would open the phone keyboard over the buttons.
    rows?.querySelector<HTMLButtonElement>('.save-btn-primary')?.focus();
  }
}
