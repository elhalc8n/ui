import { REGISTRY } from '../registry/components';

export function runList() {
  console.log('\n📦 @elhalc8n/ui Available Glassmorphism Components:\n');

  const categories: Record<string, string[]> = {
    'Primitives (Layer 2 & 3)': [],
    'Navigation (Layer 1 & 3)': [],
    'Data Display (Layer 2)': [],
    'Layouts (Layer 0, 1, 2)': [],
  };

  for (const [name, item] of Object.entries(REGISTRY)) {
    if (name === 'cn' || name === 'glass-theme') continue;

    if (item.category === 'primitives') {
      categories['Primitives (Layer 2 & 3)'].push(name);
    } else if (item.category === 'navigation') {
      categories['Navigation (Layer 1 & 3)'].push(name);
    } else if (item.category === 'data-display') {
      categories['Data Display (Layer 2)'].push(name);
    } else if (item.category === 'layouts') {
      categories['Layouts (Layer 0, 1, 2)'].push(name);
    }
  }

  for (const [cat, items] of Object.entries(categories)) {
    console.log(`  \x1b[1m\x1b[36m${cat}\x1b[0m`);
    for (const item of items) {
      console.log(`    • ${item}`);
    }
    console.log('');
  }

  console.log('To add any component to your project, run:');
  console.log('  npx @elhalc8n/ui add <component-name>\n');
}

