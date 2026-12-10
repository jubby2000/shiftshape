import { defineTheme } from '@shiftshape/core';
import { icons } from './icons';
import { actions } from './groups/actions';
import { selection } from './groups/selection';
import { textInput } from './groups/text-input';
import { pickers } from './groups/pickers';
import { overlays } from './groups/overlays';
import { feedback } from './groups/feedback';
import { navigation } from './groups/navigation';
import { dataDisplay } from './groups/data-display';
import { layout } from './groups/layout';
import { appShell } from './groups/app-shell';
import { GlassRoot } from './lib/root';

export const glass = defineTheme({
  id: 'glass',
  name: 'Apple',
  // systemBlue (light). Dark mode lifts it toward #0A84FF in tokens.css.
  defaultAccent: '#007AFF',
  Root: GlassRoot,
  icons,
  components: { ...actions, ...selection, ...textInput, ...pickers, ...overlays, ...feedback, ...navigation, ...dataDisplay, ...layout, ...appShell },
});
