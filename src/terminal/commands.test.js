import { describe, it, expect, vi } from 'vitest';
import { runCommand, complete, COMMAND_NAMES } from './commands';
import { PROJECTS } from '../data/projects';
import { PILLARS } from '../data/pillars';

const PROOF_TYPES = ['src', 'live', 'demo', 'lab', 'cert', 'writeup', 'restricted'];

const makeCtx = () => ({ openUrl: vi.fn(), scrollTo: vi.fn(), setFilter: vi.fn() });

// Flattens output into plain text so assertions stay readable.
const textOf = (result) =>
  result.lines.map((l) => l.parts.map((p) => (typeof p === 'string' ? p : p.text)).join('')).join('\n');
const kinds = (result) => result.lines.map((l) => l.kind);

describe('project data', () => {
  it('has unique slugs', () => {
    const slugs = PROJECTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('uses only known pillars and proof types', () => {
    const pillarIds = PILLARS.map((p) => p.id);
    for (const p of PROJECTS) {
      for (const pillar of p.pillars) expect(pillarIds).toContain(pillar);
      for (const proof of p.proof) expect(PROOF_TYPES).toContain(proof.type);
    }
  });

  it('only links to http(s) or site-relative URLs', () => {
    for (const p of PROJECTS) {
      for (const proof of p.proof.filter((x) => x.url)) {
        expect(proof.url).toMatch(/^(https:\/\/|\/)/);
      }
    }
  });
});

describe('runCommand', () => {
  it('ignores empty input', () => {
    expect(runCommand('   ', makeCtx()).lines).toEqual([]);
  });

  it('reports unknown commands', () => {
    const result = runCommand('hack-the-planet', makeCtx());
    expect(kinds(result)[0]).toBe('error');
    expect(textOf(result)).toContain('command not found: hack-the-planet');
  });

  it('is case-insensitive for command names', () => {
    expect(textOf(runCommand('WHOAMI', makeCtx()))).toContain('Aditya Alok');
  });

  it('does not treat object built-ins as commands', () => {
    expect(textOf(runCommand('constructor', makeCtx()))).toContain('command not found');
  });

  it('help lists every visible command and hides easter eggs', () => {
    const output = textOf(runCommand('help', makeCtx()));
    for (const name of COMMAND_NAMES) expect(output).toContain(name);
    expect(output).not.toContain('sudo');
  });

  it('ls projects lists every project', () => {
    const output = textOf(runCommand('ls projects', makeCtx()));
    for (const p of PROJECTS) expect(output).toContain(p.slug);
  });

  it('ls projects --cloud lists only cloud projects', () => {
    const output = textOf(runCommand('ls projects --cloud', makeCtx()));
    for (const p of PROJECTS) {
      if (p.pillars.includes('cloud')) expect(output).toContain(p.slug);
      else expect(output).not.toContain(p.slug);
    }
  });

  it('ls rejects unknown filters and paths', () => {
    expect(kinds(runCommand('ls projects --gaming', makeCtx()))[0]).toBe('error');
    expect(kinds(runCommand('ls /etc', makeCtx()))[0]).toBe('error');
  });

  it('cat shows project details', () => {
    const output = textOf(runCommand('cat openstack-lab', makeCtx()));
    expect(output).toContain('Air-Gapped OpenStack Private Cloud');
    expect(output).toContain('kolla-ansible');
  });

  it('cat suggests a close match for unknown projects', () => {
    const result = runCommand('cat openstack', makeCtx());
    expect(kinds(result)[0]).toBe('error');
    expect(textOf(result)).toContain("Did you mean 'openstack-lab'");
  });

  it('cat without arguments prints usage', () => {
    expect(textOf(runCommand('cat', makeCtx()))).toContain('usage: cat');
  });

  it('open prefers the live link over source', () => {
    const ctx = makeCtx();
    runCommand('open bharatdocs', ctx);
    expect(ctx.openUrl).toHaveBeenCalledWith('https://bharatdocs.org');
  });

  it('open explains when a project has no public link', () => {
    const ctx = makeCtx();
    const result = runCommand('open ml-kem-arm', ctx);
    expect(ctx.openUrl).not.toHaveBeenCalled();
    expect(kinds(result)[0]).toBe('error');
  });

  it('filter updates the projects section and scrolls to it', () => {
    const ctx = makeCtx();
    runCommand('filter security', ctx);
    expect(ctx.setFilter).toHaveBeenCalledWith('security');
    expect(ctx.scrollTo).toHaveBeenCalledWith('projects');
  });

  it('filter rejects unknown pillars', () => {
    const ctx = makeCtx();
    expect(kinds(runCommand('filter gaming', ctx))[0]).toBe('error');
    expect(ctx.setFilter).not.toHaveBeenCalled();
  });

  it('clear asks the UI to clear the screen', () => {
    expect(runCommand('clear', makeCtx()).clear).toBe(true);
  });

  it('sudo is politely refused', () => {
    expect(textOf(runCommand('sudo rm -rf /', makeCtx()))).toContain('not in the sudoers file');
  });
});

describe('complete', () => {
  it('completes a unique command', () => {
    expect(complete('he')).toEqual({ value: 'help ', options: [] });
  });

  it('lists options when several commands match', () => {
    const { options } = complete('c');
    expect(options).toEqual(expect.arrayContaining(['cat', 'clear', 'contact']));
  });

  it('completes project slugs after cat', () => {
    expect(complete('cat open').value).toBe('cat openstack-lab ');
  });

  it('completes ls filters', () => {
    expect(complete('ls projects --c').value).toBe('ls projects --cloud ');
  });

  it('leaves input unchanged when nothing matches', () => {
    expect(complete('xyz')).toEqual({ value: 'xyz', options: [] });
  });
});
