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

export const fluent = defineTheme({
  id: 'fluent',
  name: 'Fluent 2',
  defaultAccent: '#0F6CBD',
  icons,
  components: { ...actions, ...selection, ...textInput, ...pickers, ...overlays, ...feedback, ...navigation, ...dataDisplay, ...layout },
});
