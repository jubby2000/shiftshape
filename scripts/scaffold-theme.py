"""Scaffold an empty theme package: python3 scripts/scaffold-theme.py <id> "<Name>" <accent> <font-pkg>..."""
import json, os, sys

groups = {
    'actions': ['Button', 'IconButton', 'ToggleButton', 'Fab', 'SegmentedControl'],
    'selection': ['Switch', 'Checkbox', 'CheckboxGroup', 'RadioGroup', 'Slider'],
    'text-input': ['TextField', 'SearchField', 'NumberField', 'OtpField', 'TagField'],
    'pickers': ['Select', 'ComboBox', 'DatePicker', 'DateRangePicker', 'Calendar', 'TimeField', 'ColorPicker'],
    'overlays': ['Dialog', 'Sheet', 'Popover', 'Tooltip', 'Menu', 'ContextMenu', 'CommandPalette'],
    'feedback': ['ToastRegion', 'Alert', 'ProgressBar', 'ProgressCircle', 'Meter', 'Skeleton', 'EmptyState'],
    'navigation': ['Tabs', 'TabBar', 'Sidebar', 'NavBar', 'Breadcrumbs', 'Pagination', 'Toolbar', 'Steps', 'Link'],
    'data-display': ['Table', 'List', 'Tree', 'Card', 'Accordion', 'Avatar', 'AvatarGroup', 'Badge', 'TagGroup', 'Separator'],
    'layout': ['Surface', 'Text', 'Heading'],
}


def camel(g):
    a = g.split('-')
    return a[0] + ''.join(x.title() for x in a[1:])


tid, name, accent, *fonts = sys.argv[1:]
root = f'packages/theme-{tid}'
os.makedirs(f'{root}/src/groups', exist_ok=True)
os.makedirs(f'{root}/src/styles', exist_ok=True)
os.makedirs(f'{root}/src/lib', exist_ok=True)
pkg = {
    'name': f'@shapeshift/theme-{tid}', 'version': '0.0.0', 'type': 'module',
    'main': 'src/index.ts', 'types': 'src/index.ts',
    'exports': {'.': './src/index.ts', './styles.css': './src/styles.css'},
    'sideEffects': ['*.css'],
    'peerDependencies': {'react': '>=19', 'react-dom': '>=19'},
    'dependencies': {'@shapeshift/core': '*', 'react-aria-components': '^1.23.0', 'react-aria': '*', **{f: '*' for f in fonts}},
}
json.dump(pkg, open(f'{root}/package.json', 'w'), indent=2)
for g, comps in groups.items():
    open(f'{root}/src/groups/{g}.tsx', 'w').write(
        f"'use client';\nimport type {{ ThemeComponents }} from '@shapeshift/core';\n\n"
        f"// {name}: {', '.join(comps)}. Styles in ../styles/{g}.css.\n"
        f"export const {camel(g)}: Partial<ThemeComponents> = {{}};\n")
    open(f'{root}/src/styles/{g}.css', 'w').write(f"/* {name}: {', '.join(comps)} */\n")
open(f'{root}/src/styles/tokens.css', 'w').write(
    f"/* {name}: design tokens, fonts, base. Scope everything under [data-ss-theme='{tid}']. */\n")
imports = '\n'.join(f"@import '{f}';" for f in fonts)
imports += "\n@import '@shapeshift/core/layout.css';\n@import './styles/tokens.css';\n"
imports += '\n'.join(f"@import './styles/{g}.css';" for g in groups) + '\n'
open(f'{root}/src/styles.css', 'w').write(imports)
open(f'{root}/src/icons.tsx', 'w').write(
    f"'use client';\nimport type {{ Theme }} from '@shapeshift/core';\n\n// {name} icon set.\nexport const icons: Theme['icons'] = {{}};\n")
gi = '\n'.join(f"import {{ {camel(g)} }} from './groups/{g}';" for g in groups)
spread = ', '.join(f'...{camel(g)}' for g in groups)
open(f'{root}/src/index.ts', 'w').write(
    f"import {{ defineTheme }} from '@shapeshift/core';\nimport {{ icons }} from './icons';\n{gi}\n\n"
    f"export const {tid} = defineTheme({{\n  id: '{tid}',\n  name: '{name}',\n  defaultAccent: '{accent}',\n  icons,\n"
    f"  components: {{ {spread} }},\n}});\n")
print('scaffolded', root)
