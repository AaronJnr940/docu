import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('save sheet', () => {
  const saved: string[] = [];
  const proto = HTMLDialogElement.prototype as unknown as Record<
    string,
    unknown
  >;

  beforeEach(() => {
    vi.resetModules();
    saved.length = 0;
    document.body.replaceChildren();
    URL.createObjectURL = vi.fn(() => 'blob:test');
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      saved.push(this.download);
    });
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    proto.close = function (this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete proto.showModal;
    delete proto.close;
    Reflect.deleteProperty(navigator, 'share');
    Reflect.deleteProperty(navigator, 'canShare');
  });

  const load = () => import('../js/utils/save-sheet');
  const byText = (text: string) =>
    [...document.querySelectorAll('button')].find(
      (el) => el.textContent === text
    ) as HTMLButtonElement;

  it('cleans typed names and keeps the extension', async () => {
    const { buildFilename } = await load();
    expect(buildFilename('my/re:port', 'out.pdf')).toBe('myreport.pdf');
    expect(buildFilename('  ', 'out.pdf')).toBe('out.pdf');
    expect(buildFilename('x', 'archive.zip')).toBe('x.zip');
  });

  it('saves one file under the new name and closes', async () => {
    const { offerSave } = await load();
    offerSave(new Blob(['a']), 'merged.pdf');
    expect(saved).toEqual([]);
    document.querySelector('input')!.value = 'invoice';
    byText('Download').click();
    expect(saved).toEqual(['invoice.pdf']);
    expect(document.querySelector('dialog')!.open).toBe(false);
  });

  it('collects several files and downloads them all', async () => {
    const { offerSave } = await load();
    offerSave(new Blob(['a']), 'a.pdf');
    offerSave(new Blob(['b']), 'b.pdf');
    byText('Download all').click();
    expect(saved).toEqual(['a.pdf', 'b.pdf']);
    offerSave(new Blob(['c']), 'c.pdf');
    expect(document.querySelectorAll('input')).toHaveLength(1);
  });

  it('shares the renamed file only where the browser supports it', async () => {
    const share = vi.fn(async () => {});
    Object.assign(navigator, { share, canShare: () => true });
    const { offerSave } = await load();
    offerSave(new Blob(['a'], { type: 'application/pdf' }), 'a.pdf');
    document.querySelector('input')!.value = 'b';
    byText('Share').click();
    await Promise.resolve();
    const [{ files }] = share.mock.calls[0] as unknown as [{ files: File[] }];
    expect(files[0].name).toBe('b.pdf');
    expect(saved).toEqual([]);
  });
});
