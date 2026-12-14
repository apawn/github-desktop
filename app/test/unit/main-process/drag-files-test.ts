import assert from 'node:assert/strict'
import { it } from 'node:test'
import { mkdir, readFile, symlink, writeFile } from 'fs/promises'
import { join } from 'path'
import { createTempDirectory } from '../../helpers/temp'
import { getDragFiles } from '../../../src/main-process/drag-files'

it('offers only existing working files, without renaming or writing them', async t => {
  const root = await createTempDirectory(t)
  const repo = join(root, 'repo')
  await mkdir(repo)
  const names = ['代码 file.ts', 'second.txt']
  const files = names.map(name => join(repo, name))
  await Promise.all(files.map(file => writeFile(file, 'original')))
  await mkdir(join(repo, 'submodule'))
  await writeFile(join(root, 'outside.txt'), 'outside')
  const paths = [
    names[0],
    'deleted.ts',
    'submodule',
    '../outside.txt',
    ...names,
  ]
  assert.deepEqual(await getDragFiles(repo, paths), files)
  assert.deepEqual(
    await Promise.all(files.map(file => readFile(file, 'utf8'))),
    ['original', 'original']
  )
})

it(
  'skips paths escaping the checkout through a symlink',
  { skip: process.platform === 'win32' },
  async t => {
    const root = await createTempDirectory(t)
    const repo = join(root, 'repo')
    await mkdir(repo)
    await writeFile(join(root, 'outside.txt'), 'outside')
    await symlink(root, join(repo, 'linked'))
    assert.deepEqual(await getDragFiles(repo, ['linked/outside.txt']), [])
  }
)
