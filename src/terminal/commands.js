import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { EXPERIENCE } from '../data/experience';
import { SKILLS, LANGUAGES } from '../data/skills';
import { PILLARS, PILLAR_BY_ID } from '../data/pillars';

/*
 * Every terminal command lives here as a plain function, separate from the UI.
 *
 * A command receives (args, ctx) and returns { lines, clear? }.
 *   - lines: output to print. Each line is { kind, parts } where parts are plain
 *     strings or { text, href } links. Nothing is ever rendered as raw HTML.
 *   - ctx:   side effects the UI provides (openUrl, scrollTo, setFilter), so the
 *     commands stay testable without a browser.
 */

// ---------- output helpers ----------
const line = (kind, ...parts) => ({ kind, parts });
const text = (...parts) => line('text', ...parts);
const muted = (...parts) => line('muted', ...parts);
const accent = (...parts) => line('accent', ...parts);
const heading = (...parts) => line('heading', ...parts);
const error = (...parts) => line('error', ...parts);
const blank = () => line('text', '');
const link = (label, href) => ({ text: label, href });
const out = (...lines) => ({ lines });

const pad = (value, width) => String(value).padEnd(width, ' ');

// Files shown by `ls`; `cat` understands each of them.
const FILES = ['projects/', 'experience.log', 'skills.txt', 'contact.txt', 'resume.pdf'];
const PILLAR_IDS = PILLARS.map((p) => p.id);
const SLUGS = PROJECTS.map((p) => p.slug);
const PROJECT_BY_SLUG = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]));

// Order used by `open` to pick a project's best link.
const OPEN_PRIORITY = ['live', 'demo', 'src', 'writeup'];

function suggestSlug(input) {
  const needle = input.toLowerCase();
  return SLUGS.find((s) => s.startsWith(needle)) ?? SLUGS.find((s) => s.includes(needle));
}

function projectNotFound(name) {
  const guess = suggestSlug(name);
  return out(
    error(`${name}: no such project.`),
    guess ? muted(`Did you mean '${guess}'? Run 'ls projects' to see all.`) : muted("Run 'ls projects' to see all."),
  );
}

// ---------- reusable views ----------
function projectList(pillar) {
  const list = pillar ? PROJECTS.filter((p) => p.pillars.includes(pillar)) : PROJECTS;
  const width = Math.max(...list.map((p) => p.slug.length)) + 2;
  return out(
    muted(`total ${list.length}${pillar ? `  (filter: ${pillar})` : ''}`),
    ...list.map((p) => text(pad(p.slug, width), p.title)),
    blank(),
    muted("Run 'cat <project>' for details or 'open <project>' to visit it."),
  );
}

function experienceView() {
  return out(
    ...EXPERIENCE.flatMap((e) => [
      accent(`* ${e.period}${e.current ? '  (HEAD -> current)' : ''}`),
      heading(`  ${e.role} @ ${e.org}`),
      text(`  ${e.summary}`),
      blank(),
    ]),
  );
}

function skillsView() {
  return out(
    ...SKILLS.flatMap((group) => [
      accent(`[${PILLAR_BY_ID[group.pillar].label}] ${group.category}`),
      text(`  ${group.items.join(' · ')}`),
    ]),
    accent('[LANGUAGES]'),
    text(`  ${LANGUAGES.join(' · ')}`),
  );
}

function contactView() {
  return out(
    text('email     ', link(PROFILE.email, `mailto:${PROFILE.email}`)),
    ...PROFILE.socials.map((s) => text(pad(s.label.toLowerCase(), 10), link(s.handle, s.url))),
  );
}

function projectDetail(project) {
  const pillars = project.pillars.map((id) => PILLAR_BY_ID[id].label).join(', ') || 'general';
  const proofLines = project.proof.length
    ? project.proof.map((p) => (p.url ? text(`  [${p.type}]  `, link(p.url, p.url)) : text(`  [${p.type}]`)))
    : [muted('  coming soon')];

  return out(
    heading(project.title),
    muted(`${project.type}  ·  ${pillars}${project.status === 'in-progress' ? '  ·  in progress' : ''}`),
    blank(),
    text(project.summary),
    blank(),
    accent('stack'),
    text(`  ${project.stack.join(' · ')}`),
    accent('proof'),
    ...proofLines,
  );
}

// ---------- commands ----------
const COMMANDS = {
  help: {
    description: 'List available commands',
    run: () => {
      const visible = Object.entries(COMMANDS).filter(([, c]) => !c.hidden);
      const width = Math.max(...visible.map(([name, c]) => (c.usage ?? name).length)) + 2;
      return out(
        muted('Available commands:'),
        ...visible.map(([name, c]) => text(pad(c.usage ?? name, width), c.description)),
        blank(),
        muted('Tip: Tab completes names, ↑/↓ browse history, Ctrl+L clears.'),
      );
    },
  },

  whoami: {
    description: 'Who I am',
    run: () =>
      out(
        heading(`${PROFILE.name} — ${PROFILE.title}`),
        text(PROFILE.tagline),
        blank(),
        text('focus     ', PROFILE.focus.join(' · ')),
        text('education ', PROFILE.education),
        text('location  ', PROFILE.location),
      ),
  },

  ls: {
    usage: 'ls [projects] [--pillar]',
    description: 'List files, or projects (filter: --cloud --security --embedded --ml)',
    run: (args) => {
      if (args.length === 0) return out(text(FILES.join('   ')));

      const [target, flag, ...extra] = args;
      if (target.replace(/\/$/, '') !== 'projects') {
        return out(error(`ls: cannot access '${target}': No such file or directory`));
      }
      if (extra.length) return out(error('ls: too many arguments'));
      if (!flag) return projectList();

      const pillar = flag.replace(/^--/, '');
      if (!flag.startsWith('--') || !PILLAR_IDS.includes(pillar)) {
        return out(error(`ls: unknown filter '${flag}'. Use one of: ${PILLAR_IDS.map((p) => `--${p}`).join(' ')}`));
      }
      return projectList(pillar);
    },
  },

  cat: {
    usage: 'cat <project|file>',
    description: 'Show details of a project or file',
    run: (args) => {
      if (args.length === 0) return out(error('usage: cat <project|file>'), muted("Run 'ls' or 'ls projects' to see what exists."));
      const name = args[0].replace(/^projects\//, '');

      switch (name) {
        case 'experience.log':
          return experienceView();
        case 'skills.txt':
          return skillsView();
        case 'contact.txt':
          return contactView();
        case 'resume.pdf':
          return out(muted("resume.pdf is a binary file. Run 'resume' to open it."));
        case 'projects':
        case 'projects/':
          return out(error('cat: projects: Is a directory'), muted("Run 'ls projects'."));
        default:
          return PROJECT_BY_SLUG[name] ? projectDetail(PROJECT_BY_SLUG[name]) : projectNotFound(name);
      }
    },
  },

  open: {
    usage: 'open <project>',
    description: "Open a project's live site, demo or source",
    run: (args, ctx) => {
      if (args.length === 0) return out(error('usage: open <project>'));
      const project = PROJECT_BY_SLUG[args[0]];
      if (!project) return projectNotFound(args[0]);

      const target = OPEN_PRIORITY.map((type) => project.proof.find((p) => p.type === type && p.url)).find(Boolean);
      if (!target) return out(error(`${project.slug}: no public link yet.`), muted(`Run 'cat ${project.slug}' for details.`));

      ctx.openUrl(target.url);
      return out(accent(`Opening [${target.type}] `, link(target.url, target.url)));
    },
  },

  filter: {
    usage: 'filter <pillar|all>',
    description: 'Filter the projects section below',
    run: (args, ctx) => {
      const choice = args[0];
      if (!choice || (choice !== 'all' && !PILLAR_IDS.includes(choice))) {
        return out(error(`usage: filter <${['all', ...PILLAR_IDS].join('|')}>`));
      }
      ctx.setFilter(choice);
      ctx.scrollTo('projects');
      return out(accent(`Projects filtered to: ${choice}`));
    },
  },

  experience: {
    description: 'Work history, newest first',
    run: experienceView,
  },

  skills: {
    description: 'Skills by area',
    run: skillsView,
  },

  resume: {
    description: 'Open my resume (PDF)',
    run: (_args, ctx) => {
      ctx.openUrl(PROFILE.resume);
      return out(accent('Opening ', link('resume.pdf', PROFILE.resume)));
    },
  },

  contact: {
    description: 'How to reach me (also scrolls to the form)',
    run: (_args, ctx) => {
      ctx.scrollTo('contacts');
      return contactView();
    },
  },

  socials: {
    description: 'GitHub and LinkedIn',
    run: () => out(...PROFILE.socials.map((s) => text(pad(s.label.toLowerCase(), 10), link(s.handle, s.url)))),
  },

  neofetch: {
    description: 'System information',
    run: () =>
      out(
        accent('   ┌────────────┐'),
        accent('   │ ▓▓  ::::  ●│   ', `${PROFILE.handle}@portfolio`),
        accent('   ├────────────┤   ', '-----------------'),
        accent('   │ ▓▓  ::::  ●│   '),
        accent('   ├────────────┤'),
        accent('   │ ▓▓  ::::  ●│'),
        accent('   └────────────┘'),
        text('role      ', PROFILE.title),
        text('host      ', 'Proxmox homelab · Cloudflare Tunnel'),
        text('projects  ', `${PROJECTS.length} (${PILLAR_IDS.join(' · ')})`),
        text('shells    ', 'bash · rust · python'),
        text('location  ', PROFILE.location),
      ),
  },

  clear: {
    description: 'Clear the screen',
    run: () => ({ lines: [], clear: true }),
  },

  // ---- Easter eggs (not listed in help) ----
  sudo: {
    hidden: true,
    run: () => out(error(`${PROFILE.handle} is not in the sudoers file. This incident will be reported.`)),
  },
  rm: {
    hidden: true,
    run: () => out(error('Permission denied. Nice try.')),
  },
  exit: {
    hidden: true,
    run: () => out(muted("There is no escape. Try 'contact' instead.")),
  },
};

export const COMMAND_NAMES = Object.keys(COMMANDS).filter((name) => !COMMANDS[name].hidden);

const tokenize = (input) => input.trim().split(/\s+/).filter(Boolean);

/** Runs one line of input. Returns { lines, clear? }. */
export function runCommand(input, ctx) {
  const [name, ...args] = tokenize(input);
  if (!name) return { lines: [] };

  const command = Object.hasOwn(COMMANDS, name.toLowerCase()) ? COMMANDS[name.toLowerCase()] : null;
  if (!command) {
    return out(error(`command not found: ${name}`), muted("Type 'help' for a list of commands."));
  }
  return command.run(args, ctx);
}

// ---------- Tab completion ----------
function candidatesFor(tokens) {
  if (tokens.length === 1) return COMMAND_NAMES;
  const [cmd, ...rest] = tokens;

  switch (cmd) {
    case 'cat':
      return rest.length === 1 ? [...SLUGS, ...FILES.filter((f) => f !== 'projects/')] : [];
    case 'open':
      return rest.length === 1 ? SLUGS : [];
    case 'filter':
      return rest.length === 1 ? ['all', ...PILLAR_IDS] : [];
    case 'ls':
      if (rest.length === 1) return ['projects'];
      if (rest.length === 2) return PILLAR_IDS.map((p) => `--${p}`);
      return [];
    default:
      return [];
  }
}

const commonPrefix = (words) =>
  words.reduce((prefix, word) => {
    let i = 0;
    while (i < prefix.length && prefix[i] === word[i]) i += 1;
    return prefix.slice(0, i);
  });

/**
 * Completes the last word of the input.
 * Returns { value, options }: value is the new input, options are shown when
 * several matches remain.
 */
export function complete(input) {
  const endsWithSpace = /\s$/.test(input);
  const tokens = tokenize(input);
  if (endsWithSpace || tokens.length === 0) tokens.push('');

  const partial = tokens[tokens.length - 1];
  const matches = candidatesFor(tokens).filter((c) => c.startsWith(partial));
  if (matches.length === 0) return { value: input, options: [] };

  const head = tokens.slice(0, -1).join(' ');
  const join = (word) => (head ? `${head} ${word}` : word);

  if (matches.length === 1) return { value: `${join(matches[0])} `, options: [] };

  const prefix = commonPrefix(matches);
  return { value: prefix.length > partial.length ? join(prefix) : input, options: matches };
}
