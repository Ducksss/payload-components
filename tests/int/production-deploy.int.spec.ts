import { readFileSync } from 'node:fs'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { parse } from 'yaml'

import { checkRoutes, deploy, sandbox, verifyRelease } from '../../tools/ci/deploy-production.mjs'

const { exec, mkdir, write, remove } = vi.hoisted(() => ({
  exec: vi.fn(),
  mkdir: vi.fn(),
  write: vi.fn(),
  remove: vi.fn(),
}))
vi.mock('node:fs', async (original) => ({
  ...(await original<typeof import('node:fs')>()),
  mkdirSync: mkdir,
  writeFileSync: write,
  unlinkSync: remove,
}))
vi.mock('node:timers/promises', () => ({ setTimeout: vi.fn() }))
vi.mock('node:child_process', () => ({ execFileSync: exec }))

const sha = 'b'.repeat(40)
const env = {
  NODE_ENV: 'test' as const,
  ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'github-identity-request',
  ACTIONS_ID_TOKEN_REQUEST_URL: 'https://actions.example.org/id?job=1',
  GH_TOKEN: 'github-read',
  GITHUB_EVENT_NAME: 'push',
  GITHUB_REF: 'refs/heads/main',
  GITHUB_REPOSITORY: 'Ducksss/payload-components',
  GITHUB_SHA: sha,
  GITHUB_RUN_ID: '321',
  GITHUB_RUN_ATTEMPT: '2',
  VERCEL_ORG_ID: 'team_test',
  VERCEL_PROJECT_ID: 'prj_test',
}
const host = 'https://www.payload-components.xyz'

const release = `${sha}.321.2`
const staged = { id: 'dpl_ready1', target: 'production', readyState: 'READY' }
const mainRef = 'https://api.github.com/repos/Ducksss/payload-components/git/ref/heads/main'
const projectUrl = 'https://api.vercel.com/v9/projects/prj_test?teamId=team_test&rollbackInfo=true'
const marker = host + '/site-release.txt'
const sandboxHost = 'https://sandbox.payload-components.xyz'
const sandboxMarker = sandboxHost + '/sandbox-release.txt'
const project = vi.fn<() => Record<string, unknown>>()
const tip = vi.fn<() => string>()
const artifact = vi.fn<() => Response>()

function publicResponse(url: string) {
  if (url === marker || url === sandboxMarker) return artifact()
  if (url === sandboxHost + '/') return new Response('<form action="/session" method="post">')
  if (url === sandboxHost + '/posts') return new Response('<a href="/posts/intro">Intro</a>')
  if (url === sandboxHost + '/admin') return new Response('Explore Payload CMS')
  if (url === 'https://payload-components.xyz/docs') return Response.redirect(host + '/docs', 308)
  if (url === host + '/sitemap.xml') return new Response(`<loc>${host}/docs</loc>`)
  if (url === host + '/r/hero-basic.json')
    return Response.json({ name: 'hero-basic', files: [{ content: 'block source' }] })
  if (url === host + '/' || url === host + '/docs')
    return new Response(`<link rel="canonical" href="${url === host + '/' ? host : url}"/>`)
  throw new Error('Unexpected route')
}

const http = vi.fn(async (url: string | URL, options?: RequestInit) => {
  if (url === mainRef) {
    expect(options?.headers).toEqual({ Authorization: 'Bearer github-read' })
    return Response.json({ object: { sha: tip() } })
  }
  if (String(url) === projectUrl) {
    expect(options?.headers).toEqual({ Authorization: 'Bearer temporarydeploymentcredential' })
    return Response.json(project())
  }
  if (url instanceof URL && url.origin === 'https://actions.example.org') {
    expect(url.searchParams.get('audience')).toBe('https://github.com/Ducksss')
    return Response.json({ value: 'job-id-token' })
  }
  if (url === 'https://api.vercel.com/login/oauth/token') {
    const body = options?.body as URLSearchParams
    expect(body.get('team_id_or_slug')).toBe(env.VERCEL_ORG_ID)
    expect(body.get('subject_token')).toBe('job-id-token')
    return Response.json({ access_token: 'temporarydeploymentcredential' })
  }
  return publicResponse(String(url))
})

describe('production deployment', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', http)
    vi.spyOn(console, 'log').mockImplementation(() => {})
    exec.mockImplementation((command) => (command === 'git' ? sha : JSON.stringify(staged)))
    tip.mockReturnValue(sha)
    project.mockReturnValue({ id: env.VERCEL_PROJECT_ID, accountId: env.VERCEL_ORG_ID })
    artifact.mockImplementation(() => new Response(release + '\n'))
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.resetAllMocks()
  })

  it('reserves OIDC access for the gated push to main in the production environment', () => {
    const workflow = parse(readFileSync('.github/workflows/registry-verification.yml', 'utf8'))
    const job = workflow.jobs['deploy-production']
    expect(job.needs).toBe('pr-gate')
    expect(job.if).toBe(
      "github.event_name == 'push' && github.ref == 'refs/heads/main' && github.repository_id == '1210063984'",
    )
    expect(job.environment).toEqual({ name: 'payload-components-production', url: host })
    expect(job.permissions).toEqual({ contents: 'read', 'id-token': 'write' })
    expect(workflow.permissions).toEqual({ contents: 'read' })
    expect(workflow.concurrency.group).toContain('github.event_name')
    expect(workflow.concurrency['cancel-in-progress']).toBe(
      "${{ github.event_name == 'pull_request' }}",
    )
    expect(job.steps[0].with['fetch-depth']).toBe(0)
    expect(job.steps.map((step: { run?: string }) => step.run)).toContain(
      'node tools/ci/record-doc-dates.mjs',
    )
    expect(job.steps.at(-1).run).toBe('node tools/ci/deploy-production.mjs')
    expect(JSON.stringify(job)).not.toContain('secrets.')
  })

  it('tests every main push and isolates sandbox deployment from PRs, manual runs and docs', () => {
    const workflow = parse(readFileSync('.github/workflows/sandbox.yml', 'utf8'))
    expect(workflow.on.push).toEqual({ branches: ['main'] })
    expect(workflow.concurrency.group).toContain('github.event_name')
    expect(workflow.concurrency['cancel-in-progress']).toBe(
      "${{ github.event_name == 'pull_request' }}",
    )
    expect(workflow.permissions).toEqual({ contents: 'read' })
    expect(workflow.jobs.sandbox.permissions).toBeUndefined()
    expect(workflow.jobs.sandbox.steps.at(-1).run).toContain('pnpm verify')
    const job = workflow.jobs['deploy-sandbox']
    expect(job.needs).toBe('sandbox')
    expect(job.if).toBe(
      "github.event_name == 'push' && github.ref == 'refs/heads/main' && github.repository_id == '1210063984'",
    )
    expect(job.environment).toEqual({
      name: 'payload-components-sandbox-production',
      url: sandboxHost,
    })
    expect(job.permissions).toEqual({ contents: 'read', 'id-token': 'write' })
    expect(job.steps[0].with['persist-credentials']).toBe(false)
    expect(job.steps.at(-1).run).toBe('node tools/ci/deploy-production.mjs sandbox')
    expect(JSON.stringify(job)).not.toContain('secrets.')
  })

  it('stages the sandbox from the repo root and verifies its own release around public checks', async () => {
    project.mockReturnValue({
      id: env.VERCEL_PROJECT_ID,
      accountId: env.VERCEL_ORG_ID,
      name: 'payload-components-sandbox',
      rootDirectory: 'examples/sandbox',
    })
    await deploy(env, sandbox)
    const file = 'examples/sandbox/public/sandbox-release.txt'
    expect(mkdir).toHaveBeenCalledWith('examples/sandbox/public', { recursive: true })
    expect(write).toHaveBeenCalledWith(file, release + '\n', { flag: 'wx' })
    expect(remove).toHaveBeenCalledWith(file)
    expect(exec.mock.calls[1][1]).toContain('--skip-domain')
    expect(exec.mock.calls[2][1]).toEqual(['promote', staged.id, '--scope', env.VERCEL_ORG_ID])
    expect(http.mock.calls.slice(-5).map(([url]) => url)).toEqual([
      sandboxMarker,
      sandboxHost + '/',
      sandboxHost + '/posts',
      sandboxHost + '/admin',
      sandboxMarker,
    ])
  })

  it.each([
    { name: 'payload-components', rootDirectory: 'examples/sandbox' },
    { name: 'payload-components-sandbox', rootDirectory: null },
  ])('leaves the sandbox staged for a misconfigured project (%o)', async (settings) => {
    project.mockReturnValue({
      id: env.VERCEL_PROJECT_ID,
      accountId: env.VERCEL_ORG_ID,
      ...settings,
    })
    await expect(deploy(env, sandbox)).rejects.toThrow()
    expect(exec).toHaveBeenCalledTimes(2)
    expect(artifact).not.toHaveBeenCalled()
  })

  it.each(['/', '/posts', '/admin'])('rejects a 200 error page at sandbox %s', async (path) => {
    http.mockImplementation(async (url) =>
      url === sandboxHost + path ? new Response('Unavailable') : publicResponse(String(url)),
    )
    await expect(verifyRelease(release, sandbox)).rejects.toThrow('Missing sandbox')
  })

  it.each([
    { GITHUB_EVENT_NAME: 'pull_request' },
    { GITHUB_EVENT_NAME: 'schedule' },
    { GITHUB_EVENT_NAME: 'workflow_dispatch' },
    { GITHUB_REF: 'refs/heads/other' },
    { GITHUB_REPOSITORY: 'other/payload-components' },
    { GITHUB_SHA: 'a'.repeat(40) },
    { GITHUB_RUN_ID: '' },
    { GITHUB_RUN_ATTEMPT: '2/3' },
    { VERCEL_PROJECT_ID: '' },
    { VERCEL_ORG_ID: '' },
  ])('rejects an ineligible deployment before requesting a credential (%o)', async (override) => {
    await expect(deploy({ ...env, ...override })).rejects.toThrow()
    expect(http).not.toHaveBeenCalled()
  })

  it('skips an old main commit before exchanging tokens', async () => {
    http.mockResolvedValueOnce(Response.json({ object: { sha: 'a'.repeat(40) } }))
    await deploy(env)
    expect(http).toHaveBeenCalledTimes(1)
    expect(exec).toHaveBeenCalledTimes(1)
  })

  it('fails closed on a denied token exchange and keeps private responses out of errors', async () => {
    http.mockResolvedValueOnce(Response.json({ object: { sha } }))
    http.mockResolvedValueOnce(Response.json({ value: 'job-id-token' }))
    http.mockResolvedValueOnce(new Response('private details', { status: 403 }))
    await expect(deploy(env)).rejects.toThrow(/^api.vercel.com returned 403$/)
    expect(exec).toHaveBeenCalledTimes(1)
  })

  it('stages first, checks main again and promotes only the exact ready deployment', async () => {
    project.mockReturnValue({
      id: env.VERCEL_PROJECT_ID,
      accountId: env.VERCEL_ORG_ID,
      autoAssignCustomDomains: true,
      lastAliasRequest: { type: 'promote', jobStatus: 'succeeded' },
    })
    await deploy(env)
    expect(write).toHaveBeenCalledWith('public/site-release.txt', release + '\n', { flag: 'wx' })
    expect(remove).toHaveBeenCalledWith('public/site-release.txt')
    expect(exec).toHaveBeenCalledTimes(3)
    const [, build, promote] = exec.mock.calls
    expect(build[1]).toEqual([
      'deploy',
      '--prod',
      '--skip-domain',
      '--archive=tgz',
      '--json',
      '--meta',
      `sourceCommit=${sha}`,
    ])
    expect(promote[1]).toEqual(['promote', staged.id, '--scope', env.VERCEL_ORG_ID])
    for (const [command, , options] of [build, promote]) {
      expect(command).toBe('vercel')
      expect(options.env).toMatchObject({
        VERCEL_TOKEN: 'temporarydeploymentcredential',
        VERCEL_ORG_ID: env.VERCEL_ORG_ID,
        VERCEL_PROJECT_ID: env.VERCEL_PROJECT_ID,
      })
      expect(options.env).not.toHaveProperty('GH_TOKEN')
      expect(options.env).not.toHaveProperty('ACTIONS_ID_TOKEN_REQUEST_TOKEN')
    }
    expect(tip).toHaveBeenCalledTimes(2)
    expect(project).toHaveBeenCalledTimes(1)
    expect(write.mock.invocationCallOrder[0]).toBeLessThan(exec.mock.invocationCallOrder[1])
    expect(exec.mock.invocationCallOrder[1]).toBeLessThan(tip.mock.invocationCallOrder[1])
    expect(tip.mock.invocationCallOrder[1]).toBeLessThan(exec.mock.invocationCallOrder[2])
    expect(http).toHaveBeenLastCalledWith(marker, expect.objectContaining({ cache: 'no-store' }))
    expect(console.log).toHaveBeenCalledWith(`Verified ${host} for ${release} (${staged.id})`)
  })

  it('cannot publish a remote build that outlives its runner', async () => {
    exec.mockReturnValueOnce(sha).mockImplementationOnce(() => {
      throw new Error('runner interrupted')
    })
    await expect(deploy(env)).rejects.toThrow('runner interrupted')
    expect(exec.mock.calls[1][1]).toContain('--skip-domain')
    expect(exec).toHaveBeenCalledTimes(2)
    expect(remove).toHaveBeenCalledWith('public/site-release.txt')
    expect(project).not.toHaveBeenCalled()
  })

  it('leaves a finished build staged when main advanced during the build', async () => {
    tip.mockReturnValueOnce(sha).mockReturnValueOnce('a'.repeat(40))
    await deploy(env)
    expect(exec).toHaveBeenCalledTimes(2)
    expect(artifact).not.toHaveBeenCalled()
    expect(console.log).toHaveBeenLastCalledWith(expect.stringContaining('main advanced'))
  })

  it.each([{ readyState: 'BUILDING' }, { target: 'preview' }, { id: '--invalid-id' }])(
    'rejects an unsafe build result (%o)',
    async (override) => {
      exec.mockReturnValueOnce(sha).mockReturnValueOnce(JSON.stringify({ ...staged, ...override }))
      await expect(deploy(env)).rejects.toThrow()
      expect(exec).toHaveBeenCalledTimes(2)
      expect(project).not.toHaveBeenCalled()
    },
  )

  it.each([
    { autoAssignCustomDomains: false },
    { lastAliasRequest: { type: 'rollback', jobStatus: 'succeeded' } },
    { lastAliasRequest: { type: 'rollback', jobStatus: 'pending' } },
    { lastAliasRequest: { type: 'promote', jobStatus: 'in-progress' } },
    { id: 'prj_other' },
    { accountId: 'team_other' },
  ])('does not override a hold or promote to the wrong project (%o)', async (override) => {
    project.mockReturnValue({
      id: env.VERCEL_PROJECT_ID,
      accountId: env.VERCEL_ORG_ID,
      ...override,
    })
    await expect(deploy(env)).rejects.toThrow()
    expect(exec).toHaveBeenCalledTimes(2)
    expect(artifact).not.toHaveBeenCalled()
  })

  it('does not submit a second promotion after a timeout', async () => {
    exec
      .mockReturnValueOnce(sha)
      .mockReturnValueOnce(JSON.stringify(staged))
      .mockImplementationOnce(() => {
        throw new Error('promotion timed out')
      })
    await expect(deploy(env)).rejects.toThrow('promotion timed out')
    expect(exec).toHaveBeenCalledTimes(3)
    expect(artifact).not.toHaveBeenCalled()
  })

  it('cannot verify a healthy old release even if it was built from the same commit', async () => {
    artifact.mockImplementation(() => new Response(`${sha}.321.1`))
    await expect(deploy(env)).rejects.toThrow('production domain serves a different release')
    expect(artifact).toHaveBeenCalledTimes(4)
    expect(exec).toHaveBeenCalledTimes(3)
    expect(console.log).not.toHaveBeenCalledWith(expect.stringContaining('Verified'))
  })

  it('retries public verification during propagation without repeating promotion', async () => {
    artifact.mockReturnValueOnce(new Response(null, { status: 404 }))
    await deploy(env)
    expect(artifact).toHaveBeenCalledTimes(3)
    expect(exec).toHaveBeenCalledTimes(3)
    expect(console.log).toHaveBeenLastCalledWith(expect.stringContaining(`Verified ${host}`))
  })

  it('rejects a change of release while the public routes are being checked', async () => {
    artifact
      .mockReturnValueOnce(new Response(release))
      .mockReturnValueOnce(new Response(`${sha}.321.1`))
    await expect(verifyRelease(release)).rejects.toThrow(
      'production domain serves a different release',
    )
    expect(http.mock.calls.map(([url]) => url)).toEqual([
      marker,
      'https://payload-components.xyz/docs',
      host + '/',
      host + '/docs',
      host + '/sitemap.xml',
      host + '/r/hero-basic.json',
      marker,
    ])
  })

  it('requires the marker even on a site with working routes', async () => {
    artifact.mockReturnValueOnce(new Response(null, { status: 404 }))
    await expect(verifyRelease(release)).rejects.toThrow('www.payload-components.xyz returned 404')
  })

  it('rejects a redirect that loses the docs path and a registry without source', async () => {
    http.mockResolvedValueOnce(Response.redirect(host, 308))
    await expect(checkRoutes()).rejects.toThrow()
    http.mockImplementationOnce(async (url) => publicResponse(String(url)))
    for (const path of ['/', '/docs', '/sitemap.xml'])
      http.mockResolvedValueOnce(publicResponse(host + path))
    http.mockResolvedValueOnce(Response.json({ name: 'hero-basic', files: [] }))
    await expect(checkRoutes()).rejects.toThrow('Registry item has no source')
  })
})
