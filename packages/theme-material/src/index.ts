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

export const material = defineTheme({
  id: 'material',
  name: 'Material 3 Expressive',
  defaultAccent: '#6750A4',
  icons,
  components: { ...actions, ...selection, ...textInput, ...pickers, ...overlays, ...feedback, ...navigation, ...dataDisplay },
});
