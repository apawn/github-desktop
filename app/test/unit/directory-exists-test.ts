import assert from 'node:assert/strict'
import { it } from 'node:test'
import { mkdir, writeFile } from 'fs/promises'
import { join } from 'path'
import { createTempDirectory } from '../helpers/temp'
import { filterDirectories } from '../../src/lib/directory-exists'

it('ignores files dropped back into the app individually or together', async t => {
  const root = await createTempDirectory(t)
  const files = ['first.cc', 'second.h'].map(name => join(root, name))
  await Promise.all(files.map(file => writeFile(file, 'contents')))

  assert.deepEqual(await filterDirectories([files[0]]), [])
  assert.deepEqual(await filterDirectories(files), [])
})

it('preserves dropped folders in order, skipping files and missing paths', async t => {
  const root = await createTempDirectory(t)
  const first = join(root, 'z')
  const second = join(root, 'a')
  const file = join(root, 'file.cc')
  await mkdir(first)
  await mkdir(second)
  await writeFile(file, 'contents')

  assert.deepEqual(await filterDirectories([file, first]), [first])
  assert.deepEqual(
    await filterDirectories([first, file, join(root, 'missing'), second]),
    [first, second]
  )
})
