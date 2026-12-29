import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { setTimeout as wait } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'

const host = 'https://www.payload-components.xyz'
const repository = 'Ducksss/payload-components'

async function request(url, options = {}) {
  const response = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(15_000),
    ...options,
  })
  // Authentication responses can contain credentials. Never print their bodies.
  if (response.status !== 200)
    throw new Error(`${new URL(url).hostname} returned ${response.status}`)
  return response
}

// Exchange only inside this job. The repository allows GitHub-owned Actions and
// a short list of pinned third-party Actions. No persistent Vercel token is needed.
async function deploymentToken(env) {
  const url = new URL(env.ACTIONS_ID_TOKEN_REQUEST_URL)
  url.searchParams.set('audience', 'https://github.com/Ducksss')
  const identity = await request(url, {
    headers: { Authorization: `Bearer ${env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` },
  })
  const { value } = await identity.json()
  if (!value) throw new Error('GitHub did not issue an identity token')
  const exchange = await request('https://api.vercel.com/login/oauth/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
      client_id: 'cl_HYyOPBNtFMfHhaUn9L4QPfTZz6TP47bp',
      subject_token_type: 'urn:ietf:params:oauth:token-type:id_token',
      requested_token_type: 'urn:ietf:params:oauth:token-type:access_token',
      team_id_or_slug: env.VERCEL_ORG_ID,
      subject_token: value,
    }),
  })
  const { access_token: token } = await exchange.json()
  if (!token) throw new Error('Vercel did not issue a deployment token')
  console.log(`::add-mask::${token}`)
  return token
}

export async function checkRoutes() {
  const redirect = await fetch('https://payload-components.xyz/docs', {
    redirect: 'manual',
    signal: AbortSignal.timeout(15_000),
  })
  assert.equal(redirect.status, 308)
  assert.equal(redirect.headers.get('location'), `${host}/docs`)
  for (const path of ['/', '/docs']) {
    const page = await request(host + path)
    assert.ok(
      (await page.text()).includes(`rel="canonical" href="${host}${path === '/' ? '' : path}"`),
      `Wrong canonical for ${path}`,
    )
  }
  const sitemap = await request(host + '/sitemap.xml')
  assert.ok((await sitemap.text()).includes(`<loc>${host}/docs</loc>`), 'Docs missing from sitemap')
  const item = await (await request(host + '/r/hero-basic.json')).json()
  assert.equal(item.name, 'hero-basic')
  assert.ok(
    item.files?.some((file) => file.content?.length),
    'Registry item has no source',
  )
}

export async function deploy(env = process.env) {
  assert.equal(env.GITHUB_EVENT_NAME, 'push')
  assert.equal(env.GITHUB_REPOSITORY, repository)
  assert.equal(env.GITHUB_REF, 'refs/heads/main')
  assert.equal(
    env.GITHUB_SHA,
    execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  )
  assert.match(env.VERCEL_ORG_ID, /^team_[a-zA-Z0-9]+$/)
  assert.match(env.VERCEL_PROJECT_ID, /^prj_[a-zA-Z0-9]+$/)

  // Rerunning an old green workflow must not roll production back.
  const ref = await request(`https://api.github.com/repos/${repository}/git/ref/heads/main`, {
    headers: { Authorization: `Bearer ${env.GH_TOKEN}` },
  })
  const { object } = await ref.json()
  assert.match(object.sha, /^[a-f0-9]{40}$/)
  if (object.sha !== env.GITHUB_SHA) {
    console.log('Skipping deployment because main has advanced.')
    return
  }

  const token = await deploymentToken(env)
  execFileSync(
    'vercel',
    ['deploy', '--prod', '--archive=tgz', '--meta', `sourceCommit=${env.GITHUB_SHA}`],
    {
      stdio: 'inherit',
      env: {
        PATH: env.PATH,
        HOME: env.HOME,
        CI: 'true',
        VERCEL_TELEMETRY_DISABLED: '1',
        VERCEL_ORG_ID: env.VERCEL_ORG_ID,
        VERCEL_PROJECT_ID: env.VERCEL_PROJECT_ID,
        VERCEL_TOKEN: token,
      },
    },
  )

  // Allow the production aliases to propagate without creating another deployment.
  for (let attempt = 1; ; attempt++) {
    try {
      await checkRoutes()
      console.log(`Verified ${host} for ${env.GITHUB_SHA}`)
      return
    } catch (error) {
      if (attempt === 4) throw error
      await wait(5000)
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await deploy()
