import { defineTheme } from '@shapeshift/core';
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

export const polaris = defineTheme({
  id: 'polaris',
  name: 'Polaris',
  defaultAccent: '#303030',
  icons,
  components: { ...actions, ...selection, ...textInput, ...pickers, ...overlays, ...feedback, ...navigation, ...dataDisplay, ...layout, ...appShell },
});
