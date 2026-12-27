import { mkdtemp, mkdir, writeFile, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { editorHosts } from '../../tools/payload-components/constants'

export const sources = {
  postsContent: `export const Posts: CollectionConfig<'posts'> = { fields: [
    { name: 'unrelated', type: 'richText', editor: lexicalEditor({ features: () => [BlocksFeature({ blocks: [] })] }) },
    { type: 'tabs', tabs: [{ fields: [{ name: 'content', type: 'richText', editor: lexicalEditor({
      features: ({rootFeatures}) => { return [...rootFeatures, BlocksFeature({ blocks: [Banner, Code, MediaBlock] })] }
    }) }] }] }
  ] }`,
  richText: `type NodeTypes = DefaultNodeTypes | SerializedBlockNode<BannerProps | CodeProps>
const jsxConverters: JSXConvertersFunction<NodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  blocks: { banner: ({ node }) => <BannerBlock {...node.fields} /> },
})`,
  collections: 'export default buildConfig({ collections: [Pages, Posts, Media] })',
}

export const createEditorFixture = async (richText = sources.richText, dir?: string) => {
  const cwd = dir ?? (await mkdtemp(path.join(tmpdir(), 'editor-install-')))
  for (const [key, host] of Object.entries(editorHosts)) {
    await mkdir(path.dirname(path.join(cwd, host)), { recursive: true })
    await writeFile(
      path.join(cwd, host),
      key === 'richText' ? richText : sources[key as keyof typeof sources],
    )
  }
  const read = (key: keyof typeof sources) => readFile(path.join(cwd, editorHosts[key]), 'utf8')
  return { cwd, read }
}
