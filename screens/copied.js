// Putting the results somewhere that you can paste them from.
import { $ } from './ui.js';

export const pasted = '<div id="copied"></div>';
export async function copy(text) {
  const box = $('#copied');
  try {
    await navigator.clipboard.writeText(text);
    box.innerHTML = '<p class="lab">Copied.</p>';
  } catch {
    box.innerHTML = '<p class="dim">Hold your finger on this, and copy it.</p><textarea readonly></textarea>';
    $('#copied textarea').value = text;
  }
  box.scrollIntoView({ block: 'end' });
}
