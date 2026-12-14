import { stat } from 'fs/promises'

/**
 * Helper method to stat a path and check both that it exists and that it's
 * a directory.
 */
export const directoryExists = async (path: string) => {
  try {
    const s = await stat(path)
    return s.isDirectory()
  } catch {
    return false
  }
}

/** Keep existing directories in the order they were supplied. */
export async function filterDirectories(paths: ReadonlyArray<string>) {
  const directories = await Promise.all(paths.map(directoryExists))
  return paths.filter((_, index) => directories[index])
}
