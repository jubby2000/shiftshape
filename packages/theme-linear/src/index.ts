import { defineTheme } from '@shiftshape/core';
import { icons } from './icons';
import { Root } from './lib/root';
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

export const linear = defineTheme({
  id: 'linear',
  name: 'Linear',
  defaultAccent: '#5E6AD2',
  icons,
  Root,
  components: { ...actions, ...selection, ...textInput, ...pickers, ...overlays, ...feedback, ...navigation, ...dataDisplay, ...layout, ...appShell },
});
