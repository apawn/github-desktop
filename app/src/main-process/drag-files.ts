import { realpath, stat } from 'fs/promises'
import * as Path from 'path'

function isInside(root: string, file: string) {
  const relative = Path.relative(root, file)
  return (
    relative !== '' &&
    relative !== '..' &&
    !relative.startsWith(`..${Path.sep}`) &&
    !Path.isAbsolute(relative)
  )
}

/** Only offer existing files inside the working tree to other apps. */
export async function getDragFiles(
  repositoryPath: string,
  paths: ReadonlyArray<string>
): Promise<string[]> {
  if (!Path.isAbsolute(repositoryPath)) {
    return []
  }

  const root = await realpath(repositoryPath)
  const candidates = await Promise.all(
    Array.from(new Set(paths), async path => {
      const file = Path.resolve(repositoryPath, path)
      if (Path.isAbsolute(path) || !isInside(repositoryPath, file)) {
        return null
      }

      try {
        const target = await realpath(file)
        if (isInside(root, target) && (await stat(target)).isFile()) {
          return file
        }
      } catch {
        // A historical path can be absent from the current checkout.
      }
      return null
    })
  )
  return candidates.filter((file): file is string => file !== null)
}
