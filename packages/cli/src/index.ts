import { runInit } from './commands/init';
import { runAdd } from './commands/add';
import { runList } from './commands/list';
import { FrameworkType } from './utils/framework';

function showHelp() {
  console.log(`
\x1b[1m\x1b[34m@elhalc8n/ui CLI\x1b[0m — Modern Glassmorphism Component Suite for Next.js, Laravel, and React

\x1b[1mUSAGE:\x1b[0m
  $ npx @elhalc8n/ui <command> [options]
  $ npx elhalc8n-ui <command> [options]

\x1b[1mCOMMANDS:\x1b[0m
  \x1b[32minit\x1b[0m                   Initialize @elhalc8n/ui in your project (creates components.json & theme)
  \x1b[32madd\x1b[0m <components...>    Add component(s) to your project with automatic imports & dependencies
  \x1b[32mlist\x1b[0m                   List all available glassmorphism components
  \x1b[32mhelp\x1b[0m                   Display this help message

\x1b[1mOPTIONS FOR INIT:\x1b[0m
  --framework, -f        Specify framework: next, laravel, or react-vite
  --yes, -y              Skip confirmation prompts

\x1b[1mOPTIONS FOR ADD:\x1b[0m
  --overwrite, -o        Overwrite existing files without prompting
  --yes, -y              Skip confirmation prompts

\x1b[1mEXAMPLES:\x1b[0m
  $ npx @elhalc8n/ui init
  $ npx @elhalc8n/ui init --framework laravel
  $ npx @elhalc8n/ui add glass-button glass-card
  $ npx @elhalc8n/ui add dashboard-layout
  $ npx @elhalc8n/ui list
`);
}

export function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === 'help' || command === '--help' || command === '-h') {
    showHelp();
    process.exit(0);
  }

  if (command === '--version' || command === '-v') {
    console.log('@elhalc8n/ui CLI v0.1.0');
    process.exit(0);
  }

  if (command === 'init') {
    let framework: FrameworkType | undefined = undefined;
    const fwIdx = args.findIndex((a) => a === '--framework' || a === '-f');
    if (fwIdx !== -1 && args[fwIdx + 1]) {
      framework = args[fwIdx + 1] as FrameworkType;
    }
    const yes = args.includes('--yes') || args.includes('-y');
    const skipInstall = args.includes('--skip-install') || args.includes('--no-install');
    runInit({ framework, yes, skipInstall });
    return;
  }

  if (command === 'add') {
    const rawNames = args.slice(1).filter((a) => !a.startsWith('-'));
    const overwrite = args.includes('--overwrite') || args.includes('-o');
    const yes = args.includes('--yes') || args.includes('-y');
    const skipInstall = args.includes('--skip-install') || args.includes('--no-install');
    runAdd(rawNames, { overwrite, yes, skipInstall });
    return;
  }

  if (command === 'list') {
    runList();
    return;
  }

  console.error(`❌ Unknown command: "${command}"`);
  showHelp();
  process.exit(1);
}

main();
